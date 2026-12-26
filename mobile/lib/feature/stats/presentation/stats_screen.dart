import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/utils/analytics_mixin.dart';
import 'rider_stats_screen.dart';
import 'horse_stats_screen.dart';

class StatsScreen extends StatefulWidget {
  const StatsScreen({super.key});

  @override
  State<StatsScreen> createState() => _StatsScreenState();
}

class _StatsScreenState extends State<StatsScreen> with AnalyticsMixin {
  bool showRiderStats = true;

  @override
  void initState() {
    super.initState();
    // Initialize analytics tracking for this page
    initializeAnalytics('Stats');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      resizeToAvoidBottomInset: true,
      backgroundColor: AppColors.primaryBackground,
      body: Padding(
        padding:
            const EdgeInsets.only(top: 24, left: 24, right: 24, bottom: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const SizedBox(height: 40),
            Text(
              'Statistics',
              style: AppTextStyles.eventText.copyWith(
                fontSize: 28,
                color: AppColors.accentGold,
              ),
            ),
            const SizedBox(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _buildToggleButton(
                  'Rider Stats',
                  showRiderStats,
                  () {
                    setState(() => showRiderStats = true);
                    // Track the toggle event
                    trackEvent('toggle_stats', additionalData: {
                      'stats_type': 'rider_stats',
                      'previous_state': !showRiderStats,
                    });
                  },
                  BorderRadius.only(
                    topLeft: Radius.circular(6),
                    bottomLeft: Radius.circular(6),
                  ),
                ),
                _buildToggleButton(
                  'Horse Stats',
                  !showRiderStats,
                  () {
                    setState(() => showRiderStats = false);
                    // Track the toggle event
                    trackEvent('toggle_stats', additionalData: {
                      'stats_type': 'horse_stats',
                      'previous_state': showRiderStats,
                    });
                  },
                  BorderRadius.only(
                    bottomRight: Radius.circular(6),
                    topRight: Radius.circular(6),
                  ),
                ),
              ],
            ),
            Expanded(
              child: showRiderStats
                  ? const RiderStatsScreen()
                  : const HorseStatsScreen(),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildToggleButton(String text, bool selected, VoidCallback onTap,
      BorderRadiusGeometry? borderRadius) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        height: 40,
        decoration: BoxDecoration(
          color: selected ? AppColors.cardBackground : Colors.transparent,
          borderRadius: borderRadius,
          border: Border.all(
            color: selected ? AppColors.accentGold : AppColors.divider,
            width: 1.5,
          ),
        ),
        child: Center(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 6),
            child: Text(
              text,
              style: AppTextStyles.smallUrbanistTextStyle.copyWith(
                fontSize: 15,
                color: selected ? AppColors.accentGold : AppColors.secondaryText,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
