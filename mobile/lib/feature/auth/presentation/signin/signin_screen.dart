import 'dart:convert';

import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/feature/auth/datasource/auth_datasource.dart';
import 'package:equios/feature/auth/presentation/forget_password/forgot_password.dart';
import 'package:equios/feature/auth/presentation/signup/signup_screen.dart';
import 'package:equios/feature/auth/repository/auth_repository.dart';
import 'package:equios/feature/profile/datasource/profile_datasouce.dart';
import 'package:equios/feature/profile/repository/profile_repository.dart';
import 'package:equios/main.dart';
import 'package:equios/main_screen.dart';
import 'package:equios/utils/analytics_helper.dart';
import 'package:equios/utils/notification_service.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

class LoginRequest {
  final String email;
  final String password;
  LoginRequest({required this.email, required this.password});
  Map<String, dynamic> toJson() => {'email': email, 'password': password};
}

class SignInScreen extends StatefulWidget {
  const SignInScreen({Key? key}) : super(key: key);

  @override
  State<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends State<SignInScreen> {
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  bool _loading = false;
  String? _error;

  final AuthRepository _authRepository = AuthRepositoryImpl(
    authRemoteDatasource: AuthRemoteDatasourceImpl(),
  );

  @override
  void initState() {
    super.initState();
    // Track signin screen view
    AnalyticsHelper.trackEvent('signin_screen_view');
  }

  Future<void> _showWelcomeDialog(String name) async {
    showGeneralDialog(
      context: context,
      barrierDismissible: false,
      barrierColor: Colors.black87,
      transitionDuration: const Duration(milliseconds: 200),
      pageBuilder: (context, animation, secondaryAnimation) {
        return Scaffold(
          backgroundColor: Colors.transparent,
          body: Container(
            width: double.infinity,
            height: double.infinity,
            color: Colors.black87,
            child: Center(
              child: Text(
                'Welcome $name',
                style: AppTextStyles.eventText,
              ),
            ),
          ),
        );
      },
    );

    // Wait for 3 seconds
    await Future.delayed(const Duration(seconds: 3));

    if (!context.mounted) return;
    // Dismiss the dialog only — navigation happens after prefs are saved.
    Navigator.of(context).pop();
  }

  /// Registers FCM token + device type on the backend right after login (requires saved access token).
  Future<void> _syncPushRegistration(String userIdStr) async {
    try {
      String? fcmToken = token;
      if (fcmToken == null || fcmToken.isEmpty) {
        fcmToken = await NotificationService.instance.getDeviceToken();
      }
      final deviceType =
          defaultTargetPlatform == TargetPlatform.iOS ? 'ios' : 'android';
      final payload = <String, dynamic>{
        'id': userIdStr,
        'fcm_token': fcmToken ?? '',
        'device_type': deviceType,
      };
      final result = await ProfileRepositoryImpl(
        profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
      ).updateUser(payload);
      result.fold(
        (failure) => debugPrint('update_user (push): $failure'),
        (_) {},
      );
    } catch (e, st) {
      debugPrint('update_user (push) error: $e\n$st');
    }
  }

  Future<void> _signIn() async {
    // Validate empty fields
    if (_emailController.text.trim().isEmpty ||
        _passwordController.text.trim().isEmpty) {
      setState(() {
        _error = 'Please fill in all fields';
      });

      // Track validation error
      AnalyticsHelper.trackError('validation_error', 'SignIn', data: {
        'missing_fields': [
          if (_emailController.text.trim().isEmpty) 'email',
          if (_passwordController.text.trim().isEmpty) 'password',
        ],
      });

      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    // Track signin attempt
    AnalyticsHelper.trackFormSubmission('signin', 'SignIn', data: {
      'email_provided': _emailController.text.trim().isNotEmpty,
      'password_provided': _passwordController.text.trim().isNotEmpty,
    });

    final request = LoginRequest(
      email: _emailController.text.trim().toLowerCase(),
      password: _passwordController.text.trim(),
    );
    final result = await _authRepository.login(request);
    result.fold(
      (failure) {
        String errorMsg = 'Invalid email or password.';
        if (failure is CustomException) {
          errorMsg = failure.message;
        }
        setState(() {
          _error = errorMsg;
        });

        // Track signin failure
        AnalyticsHelper.trackError('signin_failure', 'SignIn', data: {
          'error_message': errorMsg,
          'failure_type': failure.runtimeType.toString(),
        });
      },
      (response) async {
        if (response.success == true) {
          var user = response.data['user'];

          // Track successful signin
          AnalyticsHelper.trackEvent('signin_success', data: {
            'user_id': user['id']?.toString(),
            'user_name': user['name'],
          });

          userId = user['id']?.toString();
          final token = response.data['token'];
          final refreshToken = response.data['refresh_token'];
          await PreferenceUtils.saveUser(jsonEncode(user));
          await PreferenceUtils.saveUserId(user['id'].toString());
          await PreferenceUtils.saveImage(user['profile_picture'] ?? '');
          await PreferenceUtils.saveAccessToken(token);
          await PreferenceUtils.saveRefreshToken(refreshToken);

          await _syncPushRegistration(user['id'].toString());

          await _showWelcomeDialog(user['name'] ?? '');

          if (!mounted) return;
          Navigator.pushAndRemoveUntil(
            context,
            MaterialPageRoute(builder: (context) => const MainScreen()),
            (route) => false,
          );
          if (!context.mounted) return;
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Login successful!')),
          );
        } else {
          setState(() {
            _error = response.errorMessage ?? 'Invalid email or password.';
          });

          // Track signin failure
          AnalyticsHelper.trackError('signin_failure', 'SignIn', data: {
            'error_message':
                response.errorMessage ?? 'Invalid email or password.',
            'response_success': response.success,
          });
        }
      },
    );
    setState(() {
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF18181A),
      body: Center(
        child: SingleChildScrollView(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 40),
                Text(
                  'Log in',
                  style: AppTextStyles.eventText.copyWith(
                    fontSize: 36,
                  ),
                ),
                const SizedBox(height: 5),
                Text(
                  'Welcome back! Please enter your details.',
                  style: AppTextStyles.thinTextStyle.copyWith(
                    wordSpacing: 1,
                    letterSpacing: 1,
                    fontWeight: FontWeight.normal,
                    fontSize: 16,
                    color: Color.fromRGBO(148, 151, 156, 1),
                  ),
                ),
                const SizedBox(height: 32),
                Text(
                  'Email',
                  style: AppTextStyles.thinTextStyle.copyWith(
                    color: AppColors.whiteColor,
                    fontSize: 15,
                  ),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  style: const TextStyle(color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Enter your email',
                    hintStyle: AppTextStyles.thinTextStyle,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide:
                          BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  'Password',
                  style: AppTextStyles.thinTextStyle.copyWith(
                    color: AppColors.whiteColor,
                    fontSize: 15,
                  ),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: _passwordController,
                  obscureText: true,
                  style: const TextStyle(color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Password',
                    hintStyle: AppTextStyles.thinTextStyle,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide:
                          BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                    ),
                  ),
                ),
                const SizedBox(height: 8),
                if (_error != null) ...[
                  const SizedBox(height: 8),
                  Text(
                    _error!,
                    style: const TextStyle(color: Colors.redAccent),
                  ),
                ],
                const SizedBox(height: 16),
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
                    onPressed: _loading ? null : _signIn,
                    child: _loading
                        ? const SizedBox(
                            width: 24,
                            height: 24,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : Text(
                            'Sign in',
                            style: AppTextStyles.secondaryText.copyWith(
                                color: AppColors.whiteColor, fontSize: 18),
                          ),
                  ),
                ),
                const SizedBox(height: 16),
                Center(
                  child: GestureDetector(
                    onTap: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const ForgotPasswordScreen(),
                        ),
                      );
                    },
                    child: Text(
                      'Forgot Password?',
                      style: AppTextStyles.thinTextStyle.copyWith(
                        color: AppColors.whiteColor,
                        decoration: TextDecoration.underline,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 24),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      "Don't have an account? ",
                      style: AppTextStyles.thinTextStyle,
                    ),
                    GestureDetector(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const SignUpScreen(),
                          ),
                        );
                      },
                      child: Text(
                        'Sign up',
                        style: AppTextStyles.thinTextStyle.copyWith(
                          color: AppColors.whiteColor,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 32),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
