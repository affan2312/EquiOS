import 'dart:async';

import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/auth/repository/auth_repository.dart';
import 'package:equios/feature/auth/presentation/signin/signin_screen.dart';
import 'package:equios/feature/auth/datasource/auth_datasource.dart';
import 'package:equios/feature/profile/datasource/profile_datasouce.dart';
import 'package:equios/feature/profile/repository/profile_repository.dart';

class SignUpScreen extends StatefulWidget {
  const SignUpScreen({super.key});

  @override
  State<SignUpScreen> createState() => _SignUpScreenState();
}

class _SignUpScreenState extends State<SignUpScreen> {
  final TextEditingController emailController = TextEditingController();
  final TextEditingController passwordController = TextEditingController();
  final TextEditingController nameController = TextEditingController();
  final TextEditingController userIdController = TextEditingController();
  final TextEditingController dobController = TextEditingController();
  final TextEditingController riderIdController = TextEditingController();

  bool isLoading = false;
  bool isRider = false;
  bool isInternationalRider = false;
  String? riderIdError;

  Timer? _unlinkedSearchDebounce;
  Map<String, dynamic>? _unlinkedSuggestion;
  bool _unlinkedSearchLoading = false;
  String? _claimUserId;
  String? _claimedNameSnapshot;

  bool validateRiderId(String id) {
    if (isInternationalRider) {
      // 8 digits only
      final regex = RegExp(r'^\d{8}$');
      return regex.hasMatch(id);
    } else {
      // Format: One letter + 6 digits (e.g., P102691) OR Two letters + 5 digits (e.g., PR00394)
      final regex = RegExp(r'^([A-Za-z]\d{6}|[A-Za-z]{2}\d{5})$');
      return regex.hasMatch(id);
    }
  }

  bool get _isClaimMode => _claimUserId != null;

  @override
  void initState() {
    super.initState();
    nameController.addListener(_onNameChanged);
  }

  @override
  void dispose() {
    _unlinkedSearchDebounce?.cancel();
    nameController.removeListener(_onNameChanged);
    emailController.dispose();
    passwordController.dispose();
    nameController.dispose();
    userIdController.dispose();
    dobController.dispose();
    riderIdController.dispose();
    super.dispose();
  }

  void _onNameChanged() {
    if (_claimedNameSnapshot != null &&
        nameController.text != _claimedNameSnapshot) {
      setState(() {
        _claimUserId = null;
        _claimedNameSnapshot = null;
      });
    }

    _unlinkedSearchDebounce?.cancel();
    final query = nameController.text.trim();
    if (query.isEmpty) {
      setState(() {
        _unlinkedSuggestion = null;
        _unlinkedSearchLoading = false;
      });
      return;
    }

    _unlinkedSearchDebounce = Timer(const Duration(milliseconds: 300), () {
      _fetchUnlinkedUser(query);
    });
  }

  Future<void> _fetchUnlinkedUser(String query) async {
    if (!mounted) return;
    setState(() => _unlinkedSearchLoading = true);

    final result = await AuthRepositoryImpl(
      authRemoteDatasource: AuthRemoteDatasourceImpl(),
    ).findUnlinkedUserByName(query);

    if (!mounted) return;
    if (nameController.text.trim() != query) {
      setState(() => _unlinkedSearchLoading = false);
      return;
    }

    result.fold(
      (_) {
        setState(() {
          _unlinkedSuggestion = null;
          _unlinkedSearchLoading = false;
        });
      },
      (response) {
        final data = response.data;
        final map = data is Map<String, dynamic> ? data : null;
        setState(() {
          _unlinkedSuggestion = map;
          _unlinkedSearchLoading = false;
        });
      },
    );
  }

  void _selectUnlinkedSuggestion(Map<String, dynamic> data) {
    FocusScope.of(context).unfocus();
    setState(() {
      _claimUserId = data['id']?.toString();
      _claimedNameSnapshot = data['name']?.toString() ?? '';
      nameController.text = _claimedNameSnapshot!;
      final email = data['email']?.toString();
      if (email != null && email.isNotEmpty) {
        emailController.text = email;
      }
      final dob = data['dob']?.toString();
      if (dob != null && dob.isNotEmpty) {
        dobController.text = dob;
      }
      _unlinkedSuggestion = null;
    });
  }

  Future<void> _claimUser() async {
    if (nameController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your name')),
      );
      return;
    }

    if (emailController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your email')),
      );
      return;
    }

    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!emailRegex.hasMatch(emailController.text.trim())) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid email address')),
      );
      return;
    }

    if (passwordController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your password')),
      );
      return;
    }

    if (passwordController.text.length < 6) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Password must be at least 6 characters long')),
      );
      return;
    }

    if (dobController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your date of birth')),
      );
      return;
    }
    if (DateTime.tryParse(dobController.text.trim()) == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Please use date format YYYY-MM-DD (e.g. 1991-05-09)')),
      );
      return;
    }

    if (isRider) {
      if (!validateRiderId(riderIdController.text)) {
        setState(() {
          riderIdError = isInternationalRider
              ? 'Invalid format. Must be 8 digits (e.g., 12345678)'
              : 'Rider ID must be one letter + 6 digits (e.g., P102691) or two letters + 5 digits (e.g., PR00394)';
        });
        return;
      }
    }

    setState(() {
      isLoading = true;
      riderIdError = null;
    });

    final payload = <String, dynamic>{
      'id': _claimUserId,
      'email': emailController.text.toLowerCase().trim(),
      'password': passwordController.text,
      'name': nameController.text.trim(),
      'dob': dobController.text.trim(),
      if (isRider) ...{
        'user_type': 'Rider',
        'user_id': riderIdController.text,
        'riderId': riderIdController.text,
      },
    };

    final result = await ProfileRepositoryImpl(
      profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
    ).updateUser(payload);

    setState(() => isLoading = false);

    result.fold(
      (failure) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not claim account: ${failure.toString()}')),
        );
      },
      (success) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Account claimed. Please sign in.')),
          );
          Navigator.pushAndRemoveUntil(
            context,
            MaterialPageRoute(builder: (_) => const SignInScreen()),
            (route) => false,
          );
        }
      },
    );
  }

  Future<void> _register() async {
    // Validate mandatory fields
    if (nameController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your name')),
      );
      return;
    }

    if (emailController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your email')),
      );
      return;
    }

    // Basic email validation
    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!emailRegex.hasMatch(emailController.text.trim())) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid email address')),
      );
      return;
    }

    if (passwordController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your password')),
      );
      return;
    }

    // Validate password length (minimum 6 characters)
    if (passwordController.text.length < 6) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Password must be at least 6 characters long')),
      );
      return;
    }

    if (dobController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your date of birth')),
      );
      return;
    }
    if (DateTime.tryParse(dobController.text.trim()) == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Please use date format YYYY-MM-DD (e.g. 1991-05-09)')),
      );
      return;
    }

    if (isRider) {
      if (!validateRiderId(riderIdController.text)) {
        setState(() {
          riderIdError = isInternationalRider
              ? 'Invalid format. Must be 8 digits (e.g., 12345678)'
              : 'Rider ID must be one letter + 6 digits (e.g., P102691) or two letters + 5 digits (e.g., PR00394)';
        });
        return;
      }
    }

    setState(() {
      isLoading = true;
      riderIdError = null;
    });

    final payload = {
      "email": emailController.text.toLowerCase(),
      "password": passwordController.text,
      "name": nameController.text,
      "user_id": riderIdController.text,
      "dob": dobController.text.trim(),
      if (isRider) ...{
        "user_type": "Rider",
        "riderId": riderIdController.text,
      }
    };

    final result = await AuthRepositoryImpl(
      authRemoteDatasource: AuthRemoteDatasourceImpl(),
    ).register(payload);

    setState(() => isLoading = false);

    result.fold(
      (failure) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Registration failed: ${failure.toString()}')),
        );
      },
      (success) {
        if (mounted) {
          Navigator.pushAndRemoveUntil(
            context,
            MaterialPageRoute(builder: (_) => const SignInScreen()),
            (route) => false,
          );
        }
      },
    );
  }

  Future<void> _submit() async {
    if (_isClaimMode) {
      await _claimUser();
    } else {
      await _register();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      resizeToAvoidBottomInset: true,
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 40),
              Text(
                'Sign Up',
                style: AppTextStyles.eventText.copyWith(
                  fontSize: 36,
                ),
              ),
              SizedBox(height: 5),
              Text(
                "Enter your details to get started",
                style: AppTextStyles.thinTextStyle.copyWith(
                  wordSpacing: 1,
                  letterSpacing: 1,
                  fontWeight: FontWeight.normal,
                  fontSize: 17,
                  color: Color.fromRGBO(148, 151, 156, 1),
                ),
              ),
              SizedBox(height: 24),
              Text(
                "Name",
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: AppColors.whiteColor,
                  fontSize: 15,
                ),
              ),
              SizedBox(height: 6),
              TextField(
                controller: nameController,
                decoration: InputDecoration(
                  hintText: "Enter your name",
                  hintStyle: AppTextStyles.thinTextStyle,
                  suffixIcon: _unlinkedSearchLoading
                      ? const Padding(
                          padding: EdgeInsets.all(12),
                          child: SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          ),
                        )
                      : null,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                    borderSide:
                        BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                  ),
                ),
              ),
              if (_unlinkedSuggestion != null && !_isClaimMode) ...[
                SizedBox(height: 8),
                Material(
                  color: AppColors.cardBackground,
                  borderRadius: BorderRadius.circular(8),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(8),
                    onTap: () => _selectUnlinkedSuggestion(_unlinkedSuggestion!),
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: AppColors.accentGold),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Is this you? Tap to claim your account',
                            style: AppTextStyles.thinTextStyle.copyWith(
                              color: AppColors.secondaryText,
                              fontSize: 13,
                            ),
                          ),
                          SizedBox(height: 4),
                          Text(
                            _unlinkedSuggestion!['name']?.toString() ?? '',
                            style: AppTextStyles.thinTextStyle.copyWith(
                              color: AppColors.whiteColor,
                              fontSize: 16,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
              SizedBox(height: 16),
              Text(
                "Email",
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: AppColors.whiteColor,
                  fontSize: 15,
                ),
              ),
              SizedBox(height: 6),
              TextField(
                  controller: emailController,
                  decoration: InputDecoration(
                    hintStyle: AppTextStyles.thinTextStyle,
                    hintText: "Enter your email",
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide:
                          BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                    ),
                  )),
              SizedBox(height: 16),
              Text(
                "Password",
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: AppColors.whiteColor,
                  fontSize: 15,
                ),
              ),
              SizedBox(height: 6),
              TextField(
                controller: passwordController,
                decoration: InputDecoration(
                  hintText: "Enter your password",
                  hintStyle: AppTextStyles.thinTextStyle,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                    borderSide:
                        BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                  ),
                ),
                obscureText: true,
              ),
              SizedBox(height: 16),
              Text(
                "Date of Birth *",
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: AppColors.whiteColor,
                  fontSize: 15,
                ),
              ),
              SizedBox(height: 6),
              TextField(
                controller: dobController,
                decoration: InputDecoration(
                  hintStyle: AppTextStyles.thinTextStyle,
                  hintText: "YYYY-MM-DD",
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                    borderSide:
                        BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                  ),
                ),
              ),
              SizedBox(height: 16),
              Row(
                children: [
                  Checkbox(
                    value: isRider,
                    onChanged: (val) => setState(() => isRider = val ?? false),
                  ),
                  Text("I am registering as a rider"),
                ],
              ),
              if (isRider) ...[
                Row(
                  children: [
                    Checkbox(
                      value: isInternationalRider,
                      onChanged: (val) =>
                          setState(() => isInternationalRider = val ?? false),
                    ),
                    Text("I am an international rider"),
                  ],
                ),
                Padding(
                  padding: const EdgeInsets.only(left: 8.0, bottom: 8.0),
                  child: Text(
                    "Please fill in your rider details.",
                    style: TextStyle(color: Colors.grey),
                  ),
                ),
                Text(
                    isInternationalRider
                        ? "Rider ID (International)*"
                        : "Rider ID*",
                    style: TextStyle(fontWeight: FontWeight.w500)),
                SizedBox(height: 6),
                TextField(
                  controller: riderIdController,
                  decoration: InputDecoration(
                    hintText: isInternationalRider
                        ? "Enter your Rider ID (e.g., 12345678)"
                        : "Enter your Rider ID (e.g., P102691 or PR00394)",
                    errorText: riderIdError,
                    hintStyle: AppTextStyles.thinTextStyle,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide:
                          BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                    ),
                  ),
                  keyboardType: isInternationalRider
                      ? TextInputType.number
                      : TextInputType.text,
                ),
                SizedBox(height: 16),
              ],
              SizedBox(height: 24),
              SizedBox(
                height: 45,
                width: double.infinity,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.purpleColor,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                  onPressed: isLoading ? null : _submit,
                  child: isLoading
                      ? const SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : Text(
                          _isClaimMode ? 'Claim your ID' : 'Get Started',
                          style: AppTextStyles.secondaryText.copyWith(
                              color: AppColors.whiteColor, fontSize: 18),
                        ),
                ),
              ),
              SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    "Already have an account? ",
                    style: AppTextStyles.thinTextStyle.copyWith(
                      color: AppColors.whiteColor,
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      Navigator.pushReplacement(
                        context,
                        MaterialPageRoute(builder: (_) => const SignInScreen()),
                      );
                    },
                    child: Text(
                      "Sign In",
                      style: AppTextStyles.thinTextStyle.copyWith(
                        color: AppColors.purpleColor,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
