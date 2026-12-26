import 'package:flutter/material.dart';

abstract class ZColors {
  Color primaryColor();
  Color secondaryColor();
  Color backgroundColor();
  Color textColor();
  Color textGreyColor();
  Color textLightGreyColor();
  Color primaryTextColor();
  Color secondaryTextColor();
  Color buttonColor();
  Color buttonTextColor();
}

/// **************** Class Consist of all the colors used in Light Theme *************** ///
class LightThemeColors extends ZColors {
  @override
  Color backgroundColor() {
    return const Color(0xFF0C0E12);
  }

  @override
  Color buttonColor() {
    return const Color(0xFF980037);
  }

  @override
  Color buttonTextColor() {
    return Colors.white;
  }

  @override
  Color primaryColor() {
    return const Color(0xFF0C0E12);
  }

  @override
  Color primaryTextColor() {
    return const Color(0xFFFFFFFF);
  }

  @override
  Color secondaryTextColor() {
    return const Color(0xFF685B5B);
  }

  @override
  Color secondaryColor() {
    return const Color(0xFF7e7e7e);
  }

  @override
  Color textColor() {
    return Colors.white;
  }

  @override
  Color textGreyColor() {
    return const Color(0xFF737474);
  }

  @override
  Color textLightGreyColor() {
    // return const Color(0xFFA0A5BA);
    return const Color(0xFF9F9F9F);
  }
}
