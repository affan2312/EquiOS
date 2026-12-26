import 'dart:async';
import 'package:flutter/material.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/feature/auth/presentation/initial_screen/initial_screen.dart';
import 'package:equios/main_screen.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();

    // Add 2-second delay and navigate
    Future.delayed(const Duration(seconds: 2), () {
      if (!mounted) return;

      try {
        // Read from prefs so we stay in sync after process restart / hot restart.
        final storedUserId = PreferenceUtils.getUserId();
        if (storedUserId != null && storedUserId.isNotEmpty) {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(builder: (_) => const MainScreen()),
          );
        } else {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(builder: (_) => const InitialScreen()),
          );
        }
      } catch (e) {
        // If navigation fails, try to go to initial screen
        if (mounted) {
          try {
            Navigator.pushReplacement(
              context,
              MaterialPageRoute(builder: (_) => const InitialScreen()),
            );
          } catch (e2) {
            debugPrint('Navigation error: $e2');
          }
        }
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF090C15),
      body: Center(
        child: Builder(
          builder: (context) {
            try {
              return Image.asset("assets/images/logo.png");
            } catch (e) {
              // If asset loading fails, show a placeholder
              return const Icon(
                Icons.image,
                size: 100,
                color: Colors.white,
              );
            }
          },
        ),
      ),
    );
  }
}
