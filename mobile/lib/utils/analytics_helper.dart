import 'package:equios/utils/analytics_service.dart';

/// Simple helper class for quick analytics tracking
/// Use this when you need to track events from anywhere in your app
/// without needing to use the AnalyticsMixin
class AnalyticsHelper {
  /// Track a simple event
  static Future<void> trackEvent(String eventName,
      {Map<String, dynamic>? data}) async {
    await AnalyticsService.trackEvent(
      eventName: eventName,
      pageName: 'App', // Generic page name for helper usage
      additionalData: data,
    );
  }

  /// Track user action with context
  static Future<void> trackUserAction(String action, String context,
      {Map<String, dynamic>? data}) async {
    await AnalyticsService.trackEvent(
      eventName: action,
      pageName: context,
      additionalData: data,
    );
  }

  /// Track button click
  static Future<void> trackButtonClick(String buttonName, String pageName,
      {Map<String, dynamic>? data}) async {
    await AnalyticsService.trackEvent(
      eventName: 'button_click',
      pageName: pageName,
      additionalData: {
        'button_name': buttonName,
        ...?data,
      },
    );
  }

  /// Track form submission
  static Future<void> trackFormSubmission(String formName, String pageName,
      {Map<String, dynamic>? data}) async {
    await AnalyticsService.trackEvent(
      eventName: 'form_submission',
      pageName: pageName,
      additionalData: {
        'form_name': formName,
        ...?data,
      },
    );
  }

  /// Track navigation
  static Future<void> trackNavigation(String fromPage, String toPage,
      {Map<String, dynamic>? data}) async {
    await AnalyticsService.trackEvent(
      eventName: 'navigation',
      pageName: fromPage,
      additionalData: {
        'from_page': fromPage,
        'to_page': toPage,
        ...?data,
      },
    );
  }

  /// Track error
  static Future<void> trackError(String errorType, String pageName,
      {Map<String, dynamic>? data}) async {
    await AnalyticsService.trackEvent(
      eventName: 'error',
      pageName: pageName,
      additionalData: {
        'error_type': errorType,
        ...?data,
      },
    );
  }

  /// Track feature usage
  static Future<void> trackFeatureUsage(String featureName, String pageName,
      {Map<String, dynamic>? data}) async {
    await AnalyticsService.trackEvent(
      eventName: 'feature_usage',
      pageName: pageName,
      additionalData: {
        'feature_name': featureName,
        ...?data,
      },
    );
  }
}
