import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:equios/constants/app_colors.dart';

class AppTextStyles {
  static TextStyle headingText = GoogleFonts.inter(
    fontWeight: FontWeight.w600,
    fontSize: 20,
    height: 1.4,
    letterSpacing: 0.0,
    color: AppColors.primaryText,
  );

  static TextStyle secondaryText = GoogleFonts.inter(
    fontWeight: FontWeight.w600,
    fontSize: 14,
    height: 1.5,
    letterSpacing: 0.0,
    color: AppColors.secondaryText,
  );

  static TextStyle eventText = GoogleFonts.inter(
    fontWeight: FontWeight.w400,
    fontStyle: FontStyle.italic,
    fontSize: 26,
    height: 32 / 24,
    color: AppColors.primaryText,
    letterSpacing: 1,
    wordSpacing: 1,
  );

  static TextStyle smallUrbanistTextStyle = GoogleFonts.inter(
    fontWeight: FontWeight.w600,
    fontSize: 12,
    height: 1.5,
    letterSpacing: 0.0,
    color: AppColors.secondaryText,
  );

  static TextStyle subtitleTextStyle = GoogleFonts.inter(
    fontWeight: FontWeight.w600,
    fontSize: 14,
    height: 1.5,
    letterSpacing: 0.0,
    color: AppColors.secondaryText,
  );

  static TextStyle thinTextStyle = GoogleFonts.inter(
    fontWeight: FontWeight.w400,
    fontSize: 16,
    height: 1.5,
    letterSpacing: 0.0,
    color: AppColors.mutedText,
  );
}
