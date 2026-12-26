import 'package:equios/config/preference_utils.dart';
import 'package:equios/feature/auth/presentation/signin/signin_screen.dart';
import 'package:flutter/material.dart';

class AuthUtils {
  static Future<void> logout(BuildContext context) async {
    try {
      // First clear all stored user data
      await PreferenceUtils.saveUser('');
      await PreferenceUtils.saveUserId('');

      // Then clear all preferences
      await PreferenceUtils.instance.clear();

      if (context.mounted) {
        // Navigate to sign in and remove all previous routes
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (context) => SignInScreen()),
          (route) => false,
        );
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error during logout: $e')),
        );
      }
    }
  }
}
