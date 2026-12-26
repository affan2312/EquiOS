import 'dart:async';
import 'package:equios/utils/color.dart';
import 'package:flutter/material.dart';
import 'network_connection.dart';

ZColors currentThemeColors = LightThemeColors();
// ZColors currentThemeColors = DarkThemeColors();

class MyApp extends StatefulWidget {
  const MyApp({super.key});

  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  bool isConnectedToInternet = true;
  late StreamSubscription<bool> _internetSubscription;

  @override
  void initState() {
    super.initState();
    _startInternetCheck();
  }

  void _startInternetCheck() {
    _internetSubscription = InternetConnectionService().connectionChange.listen(
      (hasConnection) {
        setState(() {
          isConnectedToInternet = hasConnection;
        });
      },
    );
  }

  @override
  void dispose() {
    _internetSubscription.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Directionality(
        textDirection: TextDirection.ltr,
        child: Stack(
          children: [
            MaterialApp(
              debugShowCheckedModeBanner: false,
              theme: ThemeData.dark().copyWith(
                scaffoldBackgroundColor: const Color(0xFF232323),
                appBarTheme: const AppBarTheme(
                  backgroundColor: Color(0xFF232323),
                  foregroundColor: Color(0xFF0C0E12),
                ),
                cardColor: const Color(0xFF18181A),
              ),
              // home: const HomeScreen(),
            ),
            if (!isConnectedToInternet) _buildNoInternetOverlay(),
          ],
        ),
      ),
    );
  }

  Widget _buildNoInternetOverlay() {
    return Positioned.fill(
      child: Scaffold(
        backgroundColor: Colors.white.withOpacity(0.9),
        body: const Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.wifi_off, size: 80, color: Colors.grey),
              SizedBox(height: 16),
              Text(
                'No Internet Connection',
                style: TextStyle(fontSize: 18, color: Colors.grey),
              ),
              SizedBox(height: 8),
              Text(
                'Please connect to the internet',
                style: TextStyle(fontSize: 16, color: Colors.grey),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
