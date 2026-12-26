import 'dart:async' show Future;

import 'package:shared_preferences/shared_preferences.dart';

class SharedPrefsConstants {
  static const String accessToken = 'accessToken';
  static const String userIds = 'userId';
  static const String refreshToken = 'refreshToken';
  static const String user = 'user';
  static const String image = 'image';
}

class PreferenceUtils {
  static SharedPreferences? _prefs;
  static bool _initialized = false;

  static Future<void> init() async {
    try {
      _prefs = await SharedPreferences.getInstance();
      _initialized = true;
    } catch (e) {
      _initialized = false;
      rethrow;
    }
  }

  static SharedPreferences get instance {
    if (!_initialized || _prefs == null) {
      throw StateError('PreferenceUtils not initialized. Call init() first.');
    }
    return _prefs!;
  }

  static Future<bool> saveAccessToken(String token) async {
    if (!_initialized || _prefs == null) return false;
    try {
      return await _prefs!.setString(SharedPrefsConstants.accessToken, token);
    } catch (e) {
      return false;
    }
  }

  static bool isGuest() {
    if (!_initialized || _prefs == null) return true;
    try {
      return _prefs!.getString(SharedPrefsConstants.accessToken) == null;
    } catch (e) {
      return true;
    }
  }

  static String? getAccessToken() {
    if (!_initialized || _prefs == null) return null;
    try {
      return _prefs!.getString(SharedPrefsConstants.accessToken);
    } catch (e) {
      return null;
    }
  }

  static Future<bool> saveUserId(String id) async {
    if (!_initialized || _prefs == null) return false;
    try {
      return await _prefs!.setString(SharedPrefsConstants.userIds, id);
    } catch (e) {
      return false;
    }
  }

  // Get user ID
  static String? getUserId() {
    if (!_initialized || _prefs == null) return null;
    try {
      return _prefs!.getString(SharedPrefsConstants.userIds);
    } catch (e) {
      return null;
    }
  }

  static Future<bool> saveRefreshToken(String token) async {
    if (!_initialized || _prefs == null) return false;
    try {
      return await _prefs!.setString(SharedPrefsConstants.refreshToken, token);
    } catch (e) {
      return false;
    }
  }

  static String? getRefreshToken() {
    if (!_initialized || _prefs == null) return null;
    try {
      return _prefs!.getString(SharedPrefsConstants.refreshToken);
    } catch (e) {
      return null;
    }
  }

  static Future<dynamic> getUser() async {
    if (!_initialized || _prefs == null) return null;
    try {
      return _prefs!.getString(SharedPrefsConstants.user);
    } catch (e) {
      return null;
    }
  }

  static Future<bool> saveUser(dynamic user) async {
    if (!_initialized || _prefs == null) return false;
    try {
      return await _prefs!.setString(SharedPrefsConstants.user, user);
    } catch (e) {
      return false;
    }
  }

  static Future<bool> saveImage(String image) async {
    if (!_initialized || _prefs == null) return false;
    try {
      return await _prefs!.setString(SharedPrefsConstants.image, image);
    } catch (e) {
      return false;
    }
  }

  static String? getImage() {
    if (!_initialized || _prefs == null) return null;
    try {
      return _prefs!.getString(SharedPrefsConstants.image);
    } catch (e) {
      return null;
    }
  }
}
