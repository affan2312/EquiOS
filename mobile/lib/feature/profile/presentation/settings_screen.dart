import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:equios/feature/profile/repository/profile_repository.dart';
import 'package:equios/feature/profile/datasource/profile_datasouce.dart';
import 'package:flutter/material.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/utils/auth_utils.dart';
import 'package:equios/utils/analytics_mixin.dart';
import 'dart:convert';

import 'package:package_info_plus/package_info_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:image_picker/image_picker.dart';
import 'package:dio/dio.dart';

class SettingsScreen extends StatefulWidget {
  final Map<String, dynamic>? userInfo;
  final VoidCallback? onProfileUpdated;

  const SettingsScreen({
    super.key,
    this.userInfo,
    this.onProfileUpdated,
  });

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> with AnalyticsMixin {
  Map<String, dynamic>? _userInfo;
  final ImagePicker _picker = ImagePicker();
  bool _isUploading = false;
  String? _currentVersion;
  String? _requiredVersion;
  String? _minVersion;
  String? _updateUrl;
  bool _forceUpdate = false;
  bool _optionalUpdate = false;

  @override
  void initState() {
    super.initState();
    initializeAnalytics('Settings');
    _userInfo = widget.userInfo;
    _loadVersion();
  }

  Future<void> _loadVersion() async {
    try {
      final packageInfo = await PackageInfo.fromPlatform();
      _currentVersion = packageInfo.version;

      final response = await ProfileRepositoryImpl(
        profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
      ).getVersion();

      response.fold(
        (failure) {},
        (success) {
          final platform = Theme.of(context).platform == TargetPlatform.iOS
              ? 'ios'
              : 'android';
          final versionData = success.data[platform];

          _requiredVersion = versionData['required_version'];
          _minVersion = versionData['min_version'];
          _updateUrl = versionData['url'];

          if (_isVersionLower(_currentVersion!, _requiredVersion!)) {
            _forceUpdate = true;
          } else if (_isVersionLower(_currentVersion!, _minVersion!)) {
            _optionalUpdate = true;
          }

          if (mounted) setState(() {});
        },
      );
    } catch (e) {}
  }

  bool _isVersionLower(String current, String target) {
    try {
      List<int> c = current.split('.').map(int.parse).toList();
      List<int> t = target.split('.').map(int.parse).toList();

      for (int i = 0; i < t.length; i++) {
        if (c.length <= i || c[i] < t[i]) return true;
        if (c[i] > t[i]) return false;
      }
    } catch (e) {}
    return false;
  }

  Future<void> _showDeleteConfirmationDialog() async {
    trackEvent('delete_account_dialog_opened');

    return showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          backgroundColor: AppColors.cardBackground,
          title: Text(
            'Delete Account',
            style: TextStyle(color: AppColors.primaryText),
          ),
          content: Text(
            'Are you sure you want to delete your account? This action cannot be undone.',
            style: TextStyle(color: AppColors.secondaryText),
          ),
          actions: [
            TextButton(
              child:
                  Text('Cancel', style: TextStyle(color: AppColors.accentGold)),
              onPressed: () {
                Navigator.of(context).pop();
                trackEvent('delete_account_cancelled');
              },
            ),
            TextButton(
              child: Text('Delete', style: TextStyle(color: Colors.red)),
              onPressed: () async {
                Navigator.of(context).pop();
                trackEvent('delete_account_confirmed');

                try {
                  await ProfileRepositoryImpl(
                    profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
                  ).deleteUser(int.parse(_userInfo?['id'].toString() ?? '0'));

                  await AuthUtils.logout(context);
                } catch (e) {
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text('Error deleting account: $e')),
                    );
                  }
                }
              },
            ),
          ],
        );
      },
    );
  }

  Future<void> _showEditProfileDialog() async {
    final TextEditingController nameController =
        TextEditingController(text: _userInfo?['name']);
    final TextEditingController dobController =
        TextEditingController(text: _userInfo?['dob']);

    return showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          backgroundColor: AppColors.cardBackground,
          title: Text(
            'Edit Profile',
            style: TextStyle(color: AppColors.primaryText),
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameController,
                style: TextStyle(color: AppColors.primaryText),
                decoration: InputDecoration(
                  labelText: 'Name',
                  labelStyle: TextStyle(color: AppColors.secondaryText),
                  border: OutlineInputBorder(
                    borderSide: BorderSide(color: AppColors.divider),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: dobController,
                readOnly: true,
                style: TextStyle(color: AppColors.primaryText),
                decoration: InputDecoration(
                  labelText: 'Date of Birth (YYYY-MM-DD)',
                  labelStyle: TextStyle(color: AppColors.secondaryText),
                  border: OutlineInputBorder(
                    borderSide: BorderSide(color: AppColors.divider),
                  ),
                ),
                onTap: () async {
                  DateTime? picked = await showDatePicker(
                    context: context,
                    initialDate: dobController.text.isNotEmpty
                        ? DateTime.tryParse(dobController.text) ??
                            DateTime(2000, 1, 1)
                        : DateTime(2000, 1, 1),
                    firstDate: DateTime(1900),
                    lastDate: DateTime.now(),
                  );
                  if (picked != null) {
                    dobController.text = picked.toIso8601String().split('T')[0];
                  }
                },
              ),
            ],
          ),
          actions: [
            TextButton(
              child:
                  Text('Cancel', style: TextStyle(color: AppColors.accentGold)),
              onPressed: () => Navigator.of(context).pop(),
            ),
            TextButton(
              child:
                  Text('Save', style: TextStyle(color: AppColors.accentGold)),
              onPressed: () async {
                try {
                  final updatedUserInfo = {
                    'id': PreferenceUtils.getUserId(),
                    'name': nameController.text,
                    'dob': dobController.text,
                  };

                  final response = await ProfileRepositoryImpl(
                    profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
                  ).updateUser(updatedUserInfo);

                  response.fold(
                    (failure) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                            content: Text(
                                'Error updating profile: ${failure.toString()}')),
                      );
                    },
                    (success) {
                      setState(() {
                        _userInfo = {...?_userInfo, ...updatedUserInfo};
                      });
                      PreferenceUtils.saveUser(jsonEncode(_userInfo!));
                      Navigator.of(context).pop();
                      widget.onProfileUpdated?.call();
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                            content: Text('Profile updated successfully')),
                      );
                    },
                  );
                } catch (e) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Error updating profile: $e')),
                  );
                }
              },
            ),
          ],
        );
      },
    );
  }

  Future<void> _pickAndUploadImage() async {
    try {
      final XFile? image = await _picker.pickImage(source: ImageSource.gallery);
      if (image != null) {
        final userId = PreferenceUtils.getUserId();
        if (userId == null || userId.isEmpty) {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text(
                    'Unable to upload: sign in to set your profile picture.'),
              ),
            );
          }
          return;
        }

        setState(() => _isUploading = true);

        final formData = FormData.fromMap({
          'file': await MultipartFile.fromFile(image.path),
          'id': userId,
        });

        final response = await ProfileRepositoryImpl(
          profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
        ).UploadImage(formData);

        response.fold(
          (failure) {
            setState(() => _isUploading = false);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Error uploading image: $failure')),
            );
          },
          (success) async {
            if (success['file'] != null && success['file'].isNotEmpty) {
              final updatedUserInfo = {
                'id': PreferenceUtils.getUserId(),
                'profile_picture': success['file'][0],
              };

              final updateResponse = await ProfileRepositoryImpl(
                profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
              ).updateUser(updatedUserInfo);

              PreferenceUtils.saveImage(success['file'][0]);

              updateResponse.fold(
                (failure) {
                  setState(() => _isUploading = false);
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Error updating profile: $failure')),
                  );
                },
                (success) {
                  setState(() => _isUploading = false);
                  widget.onProfileUpdated?.call();
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                        content: Text('Profile picture updated successfully')),
                  );
                },
              );
            } else {
              setState(() => _isUploading = false);
            }
          },
        );
      }
    } catch (e) {
      setState(() => _isUploading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error picking image: $e')),
      );
    }
  }

  Future<void> _deleteProfilePicture() async {
    try {
      setState(() => _isUploading = true);

      final updatedUserInfo = {
        'id': PreferenceUtils.getUserId(),
        'profile_picture': null,
      };

      final response = await ProfileRepositoryImpl(
        profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
      ).updateUser(updatedUserInfo);

      response.fold(
        (failure) {
          setState(() => _isUploading = false);
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Error removing profile picture: $failure')),
          );
        },
        (success) {
          PreferenceUtils.saveImage('');
          setState(() => _isUploading = false);
          widget.onProfileUpdated?.call();
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
                content: Text('Profile picture removed successfully')),
          );
        },
      );
    } catch (e) {
      setState(() => _isUploading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error removing profile picture: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryBackground,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          color: AppColors.accentGold,
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Text(
          'Settings',
          style: AppTextStyles.headingText.copyWith(
            fontSize: 22,
            color: AppColors.accentGold,
          ),
        ),
        centerTitle: true,
      ),
      body: Stack(
        children: [
          ListView(
            padding: const EdgeInsets.all(24),
            children: [
              _buildSettingsTile(
                icon: Icons.person_outline,
                title: 'Edit Profile',
                subtitle: 'Update your name and date of birth',
                onTap: _showEditProfileDialog,
              ),
              const SizedBox(height: 12),
              _buildSettingsTile(
                icon: Icons.camera_alt_outlined,
                title: 'Change Profile Picture',
                subtitle: 'Upload a new profile photo',
                onTap: _pickAndUploadImage,
              ),
              const SizedBox(height: 12),
              _buildSettingsTile(
                icon: Icons.delete_outline,
                title: 'Remove Profile Picture',
                subtitle: 'Remove your current profile photo',
                onTap: _deleteProfilePicture,
              ),
              const SizedBox(height: 24),
              if (_forceUpdate || _optionalUpdate)
                _buildSettingsTile(
                  icon: Icons.update,
                  title: _forceUpdate
                      ? 'Update Required ($_requiredVersion)'
                      : 'Update Available ($_minVersion)',
                  subtitle: _forceUpdate ? 'Please update to continue' : null,
                  onTap: () async {
                    if (_updateUrl != null &&
                        await canLaunchUrl(Uri.parse(_updateUrl!))) {
                      await launchUrl(Uri.parse(_updateUrl!),
                          mode: LaunchMode.externalApplication);
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                            content: Text('Could not launch update URL')),
                      );
                    }
                  },
                  accent: _forceUpdate,
                ),
              if (!_forceUpdate && !_optionalUpdate)
                _buildSettingsTile(
                  icon: Icons.check_circle_outline,
                  title: 'App Up To Date ($_currentVersion)',
                  subtitle: null,
                  onTap: null,
                  enabled: false,
                ),
              const SizedBox(height: 24),
              _buildSettingsTile(
                icon: Icons.logout,
                title: 'Logout',
                subtitle: 'Sign out of your account',
                onTap: () async => await AuthUtils.logout(context),
              ),
              const SizedBox(height: 12),
              _buildSettingsTile(
                icon: Icons.delete_forever,
                title: 'Delete Account',
                subtitle: 'Permanently delete your account',
                onTap: _showDeleteConfirmationDialog,
                destructive: true,
              ),
            ],
          ),
          if (_isUploading)
            Positioned.fill(
              child: Container(
                color: Colors.black.withOpacity(0.5),
                child: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      CircularProgressIndicator(color: AppColors.accentGold),
                      const SizedBox(height: 16),
                      Text(
                        'Uploading image...',
                        style: TextStyle(
                            color: AppColors.primaryText, fontSize: 16),
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildSettingsTile({
    required IconData icon,
    required String title,
    String? subtitle,
    VoidCallback? onTap,
    bool enabled = true,
    bool destructive = false,
    bool accent = false,
  }) {
    final color = destructive
        ? Colors.red
        : accent
            ? AppColors.accentGold
            : AppColors.accentGold;

    return Material(
      color: AppColors.cardBackground,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        onTap: enabled ? onTap : null,
        borderRadius: BorderRadius.circular(14),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Icon(
                icon,
                color: enabled ? color : AppColors.mutedText,
                size: 24,
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: AppTextStyles.headingText.copyWith(
                        fontSize: 16,
                        color: enabled
                            ? AppColors.primaryText
                            : AppColors.mutedText,
                      ),
                    ),
                    if (subtitle != null) ...[
                      const SizedBox(height: 4),
                      Text(
                        subtitle,
                        style: AppTextStyles.thinTextStyle.copyWith(
                          fontSize: 13,
                          color: AppColors.mutedText,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (enabled && onTap != null)
                Icon(
                  Icons.chevron_right,
                  color: AppColors.mutedText,
                ),
            ],
          ),
        ),
      ),
    );
  }
}
