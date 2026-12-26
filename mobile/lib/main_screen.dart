import 'package:equios/utils/utility_mixin.dart';
import 'package:equios/utils/analytics_service.dart';
import 'package:equios/widget/bottom_nav_widget.dart';
import 'package:equios/widget/main_shell_scope.dart';
import 'package:equios/widget/profile_nav_avatar.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/constants/app_colors.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/clubs/presentation/club_screen.dart';
import 'package:equios/feature/calendar/presentation/calendar_screen.dart';
import 'package:equios/feature/profile/presentation/profile_screen.dart';
import 'package:equios/feature/stats/presentation/stats_screen.dart';
import 'package:equios/feature/archive/presentation/archive_screen.dart';
// import 'package:equios/feature/marketplace/presentation/marketplace_home.dart';
// import 'package:equios/feature/videoanalytics/presentation/videoanalytics_screen.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> with Utility {
  int selectedIndex = 0;

  bool get _isGuest => PreferenceUtils.isGuest();

  /// Tab index of [ProfileScreen] when logged in; `null` for guests.
  int? get _profileTabIndex => _isGuest ? null : 4;

  List<Widget> get _screens {
    return [
      const ArchiveScreen(),
      const StatsScreen(),
      // if (!_isGuest) const VideoAnalyticsScreen(),
      const CalendarScreen(),
      const ClubScreen(),
      if (!_isGuest) const ProfileScreen(),
      // if (!_isGuest) const MarketplaceHome(),
    ];
  }

  // Screen names for analytics
  List<String> get _screenNames {
    return _isGuest
        ? [
            'Archive',
            'Stats',
            'Calendar',
            'Clubs',
          ]
        : [
            'Archive',
            'Stats',
            'Calendar',
            'Clubs',
            'Profile',
          ];
  }

  // Map bottom-nav index to screen index.
  // Bottom nav shows: 0=Home, 1=Analytics, 2=Calendar, 3=Clubs.
  int _getScreenIndexFromNavIndex(int navIndex) {
    switch (navIndex) {
      case 0:
        return 0; // ArchiveScreen
      case 1:
        return 1; // StatsScreen
      case 2:
        return 2; // CalendarScreen
      case 3:
        return 3; // ClubScreen
      default:
        return -1;
    }
  }

  DateTime? _lastBackPressed;

  void _onNavItemTapped(int navIndex) {
    final screenIndex = _getScreenIndexFromNavIndex(navIndex);

    if (screenIndex == -1 || screenIndex >= _screens.length) {
      return; // Invalid index
    }

    _selectScreen(
      screenIndex,
      eventName: 'bottom_nav_click',
      navIndex: navIndex,
    );
  }

  void _selectScreen(
    int newSelectedIndex, {
    required String eventName,
    int? navIndex,
  }) {
    if (newSelectedIndex < 0 ||
        newSelectedIndex >= _screens.length ||
        newSelectedIndex == selectedIndex) {
      return;
    }

    AnalyticsService.trackEvent(
      eventName: eventName,
      pageName: _screenNames[selectedIndex],
      additionalData: {
        'from_screen': _screenNames[selectedIndex],
        'to_screen': _screenNames[newSelectedIndex],
        if (navIndex != null) 'nav_index': navIndex,
      },
    );

    setState(() {
      selectedIndex = newSelectedIndex;
    });
  }

  Future<bool> _onWillPop() async {
    final now = DateTime.now();
    if (_lastBackPressed == null ||
        now.difference(_lastBackPressed!) > Duration(seconds: 2)) {
      _lastBackPressed = now;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Press back again to exit'),
          duration: Duration(seconds: 2),
        ),
      );
      return false;
    }
    return true;
  }

  @override
  Widget build(BuildContext context) {
    return WillPopScope(
      onWillPop: _onWillPop,
      child: Scaffold(
        backgroundColor: AppColors.primaryBackground,
        body: MainShellScope(
          onOpenProfile: _isGuest
              ? null
              : () {
                  _selectScreen(
                    _profileTabIndex!,
                    eventName: 'profile_avatar_tap',
                  );
                },
          child: Stack(
            children: [
              _screens[selectedIndex],
              // Events (Archive) puts profile + search inside its own AppBar.
              if (_profileTabIndex != null &&
                  selectedIndex != _profileTabIndex &&
                  selectedIndex != 0)
                SafeArea(
                  child: Align(
                    alignment: Alignment.topRight,
                    child: Padding(
                      padding: const EdgeInsets.only(top: 4, right: 8),
                      child: ProfileNavAvatar(
                        onTap: () {
                          _selectScreen(
                            _profileTabIndex!,
                            eventName: 'profile_avatar_tap',
                          );
                        },
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
        bottomNavigationBar: BottomNavWidget(
          selectedIndex: selectedIndex,
          onItemTapped: _onNavItemTapped,
        ),
      ),
    );
  }
}
