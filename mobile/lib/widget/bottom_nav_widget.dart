import 'package:flutter/material.dart';
import 'package:equios/utils/utility_mixin.dart';
import 'package:flutter_svg/svg.dart';
import 'package:equios/constants/app_colors.dart';

class BottomNavWidget extends StatelessWidget with Utility {
  final int selectedIndex;
  final Function(int) onItemTapped;

  const BottomNavWidget({
    super.key,
    required this.selectedIndex,
    required this.onItemTapped,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      height: 70,
      decoration: BoxDecoration(
        color: AppColors.primaryBackground,
        border: Border(top: BorderSide(color: AppColors.divider)),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: [
          _buildNavIcon(index: 0, svgPath: "assets/navbar/home.svg"),
          _buildNavIcon(index: 1, svgPath: "assets/navbar/analystic.svg"),
          _buildNavIcon(index: 2, svgPath: "assets/navbar/calender.svg"),
          _buildNavIcon(index: 3, icon: Icons.sports),
        ],
      ),
    );
  }

  Widget _buildNavIcon({required int index, String? svgPath, IconData? icon}) {
    // Map bottom-nav index to screen index for selection highlighting.
    // (Profile/Clubs now live in the hamburger menu.)
    int screenIndex;
    switch (index) {
      case 0: // Home
        screenIndex = 0; // ArchiveScreen
        break;
      case 1: // Analytics
        screenIndex = 1; // StatsScreen
        break;
      case 2: // Calendar
        screenIndex = 2; // CalendarScreen
        break;
      case 3: // Clubs
        screenIndex = 3; // ClubScreen
        break;
      default:
        screenIndex = -1;
    }

    final isSelected = selectedIndex == screenIndex;
    final color = isSelected ? AppColors.accentGold : AppColors.mutedText;
    return Expanded(
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: () => onItemTapped(index),
        child: Center(
          child: Padding(
            padding: const EdgeInsets.only(bottom: 14.0),
            child: svgPath != null
                ? SvgPicture.asset(
                    svgPath,
                    height: 26,
                    width: 26,
                    colorFilter: ColorFilter.mode(color, BlendMode.srcIn),
                  )
                : Icon(icon, size: 26, color: color),
          ),
        ),
      ),
    );
  }
}
