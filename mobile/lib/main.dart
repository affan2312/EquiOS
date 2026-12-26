import 'package:equios/config/init.dart';
import 'package:equios/constants/theme.dart';
import 'package:equios/feature/splashscreen/presentation/splash_screen.dart';
import 'package:equios/firebase_options.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/utils/analytics_service.dart';

String? userId;
String? token;

void main() async {
  
  // Set up global error handlers
  FlutterError.onError = (FlutterErrorDetails details) {
    FlutterError.presentError(details);
    if (kReleaseMode) {
      debugPrint('Flutter Error: ${details.exception}');
      debugPrint('Stack trace: ${details.stack}');
    }
  };

  // Set up error widget builder for widget build errors
  ErrorWidget.builder = (FlutterErrorDetails details) {
    if (kDebugMode) {
      return ErrorWidget(details.exception);
    }
    // In release mode, show a user-friendly error screen
    return Material(
      child: Container(
        color: Colors.white,
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: Colors.grey),
              const SizedBox(height: 16),
              const Text(
                'Something went wrong',
                style: TextStyle(fontSize: 18, color: Colors.grey),
              ),
              const SizedBox(height: 8),
              const Text(
                'Please restart the app',
                style: TextStyle(fontSize: 14, color: Colors.grey),
              ),
            ],
          ),
        ),
      ),
    );
  };

  // Handle errors from async operations
  PlatformDispatcher.instance.onError = (error, stack) {
    debugPrint('Unhandled error: $error');
    debugPrint('Stack trace: $stack');
    return true; // Return true to prevent app from crashing
  };

  WidgetsFlutterBinding.ensureInitialized();

  try {
    await PreferenceUtils.init();
    await Initializer().init();
    userId = PreferenceUtils.getUserId();
  } catch (e) {
    debugPrint('Critical initialization error: $e');
    userId = null;
  }

  // Initialize analytics session with error handling
  try {
    AnalyticsService.initializeSession();
  } catch (e) {
    debugPrint('Error initializing analytics: $e');
    // Continue with app launch even if analytics fail
  }

  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: AppTheme.theme,
      debugShowCheckedModeBanner: false,
      home: const SplashScreen(),
    );
  }
}
