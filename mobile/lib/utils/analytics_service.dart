import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:package_info_plus/package_info_plus.dart';
import '../constants/api_constants.dart';
import '../network/api_service.dart';
import '../config/preference_utils.dart';

class AnalyticsService {
  static final ApiProvider _apiProvider = ApiProvider();
  static String? _sessionId;

  /// Initialize session ID for tracking
  static void initializeSession() {
    _sessionId =
        'session_${DateTime.now().millisecondsSinceEpoch}_${DateTime.now().microsecond}';
  }

  /// Get current session ID
  static String get sessionId =>
      _sessionId ?? 'session_${DateTime.now().millisecondsSinceEpoch}';

  /// Track user activity on a page
  static Future<void> trackPageView({
    required String pageName,
    required int durationSeconds,
  }) async {
    try {
      final deviceInfo = await _getDeviceInfo();
      final userId = PreferenceUtils.getUserId() ?? 'guest_user';

      final payload = {
        'user_id': userId,
        'page_name': pageName,
        'duration_seconds': durationSeconds,
        'device_info': deviceInfo,
        'session_id': sessionId,
      };

      await _apiProvider.postRequest(
        ApiConstants.trackAnalytics,
        payload,
        headers: {
          'Content-Type': 'application/json',
        },
      );

      debugPrint('Analytics tracked: $pageName for $durationSeconds seconds');
    } catch (e) {
      debugPrint('Failed to track analytics: $e');
      // Don't throw error to avoid breaking app functionality
    }
  }

  /// Track specific user actions
  static Future<void> trackEvent({
    required String eventName,
    required String pageName,
    Map<String, dynamic>? additionalData,
  }) async {
    try {
      final deviceInfo = await _getDeviceInfo();
      final userId = PreferenceUtils.getUserId() ?? 'guest_user';

      final payload = {
        'user_id': userId,
        'page_name': pageName,
        'event_name': eventName,
        'duration_seconds': 0, // For events, duration is typically 0
        'device_info': deviceInfo,
        'session_id': sessionId,
        'additional_data': additionalData ?? {},
      };

      await _apiProvider.postRequest(
        ApiConstants.trackAnalytics,
        payload,
        headers: {
          'Content-Type': 'application/json',
        },
      );

      debugPrint('Event tracked: $eventName on $pageName');
    } catch (e) {
      debugPrint('Failed to track event: $e');
      // Don't throw error to avoid breaking app functionality
    }
  }

  /// Get device information
  static Future<Map<String, dynamic>> _getDeviceInfo() async {
    try {
      PackageInfo packageInfo = await PackageInfo.fromPlatform();

      return {
        'platform': Platform.isIOS
            ? 'iOS'
            : Platform.isAndroid
                ? 'Android'
                : 'Web',
        'model': await _getDeviceModel(),
        'systemVersion': await _getSystemVersion(),
        'appVersion': packageInfo.version,
        'buildNumber': packageInfo.buildNumber,
        'packageName': packageInfo.packageName,
      };
    } catch (e) {
      debugPrint('Failed to get device info: $e');
      return {
        'platform': 'Unknown',
        'model': 'Unknown',
        'systemVersion': 'Unknown',
        'appVersion': '1.0.0',
      };
    }
  }

  /// Get device model
  static Future<String> _getDeviceModel() async {
    try {
      if (Platform.isIOS) {
        // For iOS, you might want to use device_info_plus package for more accurate info
        return 'iPhone'; // Placeholder
      } else if (Platform.isAndroid) {
        // For Android, you might want to use device_info_plus package for more accurate info
        return 'Android Device'; // Placeholder
      }
      return 'Web Browser';
    } catch (e) {
      return 'Unknown Device';
    }
  }

  /// Get system version
  static Future<String> _getSystemVersion() async {
    try {
      if (Platform.isIOS) {
        return 'iOS'; // Placeholder - use device_info_plus for actual version
      } else if (Platform.isAndroid) {
        return 'Android'; // Placeholder - use device_info_plus for actual version
      }
      return 'Web';
    } catch (e) {
      return 'Unknown';
    }
  }
}
