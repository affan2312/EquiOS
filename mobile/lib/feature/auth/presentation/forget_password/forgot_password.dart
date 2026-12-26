import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:equios/feature/auth/presentation/signup/signup_screen.dart';
import 'package:equios/main.dart';
import 'package:flutter/material.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/feature/auth/repository/auth_repository.dart';
import 'package:equios/feature/auth/datasource/auth_datasource.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/auth/presentation/signin/signin_screen.dart';
import 'package:equios/main_screen.dart';
import 'dart:convert';

class ForgotPasswordRequest {
  final String email;
  ForgotPasswordRequest({required this.email});
  Map<String, dynamic> toJson() => {'email': email};
}

class ResetPasswordRequest {
  final String email;
  final int otp;
  final String password;
  ResetPasswordRequest({
    required this.email,
    required this.otp,
    required this.password,
  });
  Map<String, dynamic> toJson() => {
        'email': email,
        'otp': otp,
        'password': password,
      };
}

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({Key? key}) : super(key: key);

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _otpController = TextEditingController();
  final TextEditingController _newPasswordController = TextEditingController();
  bool _loading = false;
  String? _error;
  bool _otpSent = false;

  final AuthRepository _authRepository = AuthRepositoryImpl(
    authRemoteDatasource: AuthRemoteDatasourceImpl(),
  );

  Future<void> _sendOtp() async {
    if (_emailController.text.trim().isEmpty) {
      setState(() {
        _error = 'Please enter your email';
      });
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    final request = {'email': _emailController.text.trim().toLowerCase()};

    final result = await _authRepository.forgotPassword(request);
    result.fold(
      (failure) {
        String errorMsg = 'Failed to send OTP';
        if (failure is CustomException) {
          errorMsg = failure.message;
        }
        setState(() {
          _error = errorMsg;
        });
      },
      (response) {
        if (response.success == true) {
          setState(() {
            _otpSent = true;
            _error = null;
          });
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('OTP sent to your email: ${response.data}')),
          );
        } else {
          setState(() {
            _error = response.errorMessage ?? 'Failed to send OTP';
          });
        }
      },
    );

    setState(() {
      _loading = false;
    });
  }

  Future<void> _resetPassword() async {
    if (_otpController.text.trim().isEmpty ||
        _newPasswordController.text.trim().isEmpty) {
      setState(() {
        _error = 'Please fill in all fields';
      });
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    final request = {
      'email': _emailController.text.trim().toLowerCase(),
      'otp': int.parse(_otpController.text.trim()),
      'password': _newPasswordController.text.trim(),
    };

    final result = await _authRepository.resetPassword(request);
    result.fold(
      (failure) {
        String errorMsg = 'Failed to reset password';
        if (failure is CustomException) {
          errorMsg = failure.message;
        }
        setState(() {
          _error = errorMsg;
        });
      },
      (response) {
        if (response.success == true) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Password updated successfully')),
          );
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (context) => const SignInScreen(),
            ),
          );
        } else {
          setState(() {
            _error = response.errorMessage ?? 'Failed to reset password';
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
                  'Forgot Password',
                  style: AppTextStyles.eventText.copyWith(
                    fontSize: 36,
                  ),
                ),
                const SizedBox(height: 5),
                Text(
                  _otpSent
                      ? 'Enter the OTP sent to your email and set a new password'
                      : 'Enter your email to receive a password reset OTP',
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
                if (_otpSent) ...[
                  const SizedBox(height: 20),
                  Text(
                    'OTP',
                    style: AppTextStyles.thinTextStyle.copyWith(
                      color: AppColors.whiteColor,
                      fontSize: 15,
                    ),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _otpController,
                    keyboardType: TextInputType.number,
                    style: const TextStyle(color: Colors.white),
                    decoration: InputDecoration(
                      hintText: 'Enter OTP',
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
                    'New Password',
                    style: AppTextStyles.thinTextStyle.copyWith(
                      color: AppColors.whiteColor,
                      fontSize: 15,
                    ),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _newPasswordController,
                    obscureText: true,
                    style: const TextStyle(color: Colors.white),
                    decoration: InputDecoration(
                      hintText: 'Enter new password',
                      hintStyle: AppTextStyles.thinTextStyle,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(8),
                        borderSide:
                            BorderSide(color: Color.fromRGBO(12, 14, 18, 1)),
                      ),
                    ),
                  ),
                ],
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
                    onPressed: _loading
                        ? null
                        : (_otpSent ? _resetPassword : _sendOtp),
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
                            _otpSent ? 'Reset Password' : 'Send OTP',
                            style: AppTextStyles.secondaryText.copyWith(
                                color: AppColors.whiteColor, fontSize: 18),
                          ),
                  ),
                ),
                const SizedBox(height: 24),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      "Remember your password? ",
                      style: AppTextStyles.thinTextStyle,
                    ),
                    GestureDetector(
                      onTap: () {
                        Navigator.pop(context);
                      },
                      child: Text(
                        'Login',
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
