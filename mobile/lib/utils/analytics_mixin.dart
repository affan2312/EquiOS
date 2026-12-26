import 'package:flutter/material.dart';
import 'analytics_service.dart';

mixin AnalyticsMixin<T extends StatefulWidget> on State<T> {
  DateTime? _pageEnterTime;
  String? _pageName;

  /// Initialize analytics tracking for the page
  /// Call this in initState() with your page name
  void initializeAnalytics(String pageName) {
    _pageName = pageName;
    _pageEnterTime = DateTime.now();

    // Track page view start
    AnalyticsService.trackEvent(
      eventName: 'page_view_start',
      pageName: pageName,
    );
  }

  /// Track page view with duration
  /// Call this when leaving the page (e.g., in dispose())
  Future<void> trackPageView() async {
    if (_pageEnterTime != null && _pageName != null) {
      final duration = DateTime.now().difference(_pageEnterTime!).inSeconds;

      await AnalyticsService.trackPageView(
        pageName: _pageName!,
        durationSeconds: duration,
      );
    }
  }

  /// Track a specific event on this page
  Future<void> trackEvent(String eventName,
      {Map<String, dynamic>? additionalData}) async {
    if (_pageName != null) {
      await AnalyticsService.trackEvent(
        eventName: eventName,
        pageName: _pageName!,
        additionalData: additionalData,
      );
    }
  }

  @override
  void dispose() {
    trackPageView(); // Track page view when disposing
    super.dispose();
  }
}
