import 'package:flutter/material.dart';

/// Luxury equestrian dark theme colors
class AppColors {
  // Primary
  static const Color primaryBackground = Color(0xFF0B0B0B);
  static const Color secondarySurface = Color(0xFF141414);
  static const Color cardBackground = Color(0xFF121212);
  static const Color divider = Color(0xFF1F1F1F);

  // Accent
  static const Color accentGold = Color(0xFFD4AF37);
  static const Color secondaryGold = Color(0xFFC6A55C);

  // Text
  static const Color primaryText = Color(0xFFFFFFFF);
  static const Color secondaryText = Color(0xFFB3B3B3);
  static const Color mutedText = Color(0xFF7A7A7A);

  // Legacy (for gradual migration)
  static const Color whiteColor = primaryText;
  static const Color blackColor = Colors.black;
  static const Color purpleColor = accentGold;
  static const Color faintPurpleColor = secondaryGold;
}
