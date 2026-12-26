import 'dart:developer';
import 'dart:io';
import 'package:awesome_notifications/awesome_notifications.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';

/// Top-level background message handler for Firebase Messaging.
/// Must be a top-level function (not a class method).
@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  // Ensure Firebase is initialized for background processing
  await Firebase.initializeApp();
  log("Handling background message ID: ${message.messageId}");

  // AVOID DUPLICATES:
  // If the message has a 'notification' object, FCM automatically shows a system notification.
  // We ONLY show a manual local notification if it's a 'data-only' message.
  if (message.notification == null && message.data.isNotEmpty) {
    log("Processing custom data-only background message");
    await NotificationService.instance.showLocalNotification(
      title: message.data['title'] ?? "New Update",
      body: message.data['body'] ?? "",
      payload: message.data.map((key, value) => MapEntry(key, value.toString())),
    );
  } else {
    log("Background notification handled automatically by FCM system.");
  }
}

class NotificationService {
  NotificationService._internal();
  static final NotificationService instance = NotificationService._internal();

  final FirebaseMessaging _fcm = FirebaseMessaging.instance;
  final AwesomeNotifications _awesome = AwesomeNotifications();

  bool _isInitialized = false;

  Future<void> initialize() async {
    if (_isInitialized) return;
    await _awesome.initialize(
      'resource://drawable/res_notification_icon',
      [
        NotificationChannel(
          channelKey: 'high_importance_channel',
          channelName: 'High Importance Notifications',
          channelDescription: 'This channel is used for important app updates.',
          defaultColor: const Color(0xFF9D50BB),
          ledColor: Colors.white,
          importance: NotificationImportance.High,
          channelShowBadge: true,
          playSound: true,
          enableVibration: true,
          onlyAlertOnce: true,
        )
      ],
      debug: false,
    );

    FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      log('Got a message whilst in the foreground!');
      log('Message data: ${message.data}');

      if (message.notification != null) {
        log('Message also contained a notification: ${message.notification}');
        showLocalNotification(
          title: message.notification?.title ?? "",
          body: message.notification?.body ?? "",
          payload: message.data.map((key, value) => MapEntry(key, value.toString())),
        );
      }
    });

    FirebaseMessaging.onMessageOpenedApp.listen((RemoteMessage message) {
      log('Notification tapped (Background state)');
      _handleNotificationClick(message.data);
    });

    RemoteMessage? initialMessage = await _fcm.getInitialMessage();
    if (initialMessage != null) {
      log('Notification tapped (Terminated state)');
      _handleNotificationClick(initialMessage.data);
    }

    _awesome.setListeners(
      onActionReceivedMethod: onActionReceivedMethod,
    );

    try {
      await _fcm.subscribeToTopic('all');
    } catch (e) {
      log("Error subscribing to topic: $e");
    }

    // Print refreshed tokens too (e.g. reinstall / APNs changes).
    _fcm.onTokenRefresh.listen((token) {
      log('FCM Token refreshed: $token');
      // Easier to spot in Flutter run console.
      // ignore: avoid_print
      print('FCM_TOKEN_REFRESHED=$token');
    });
    _isInitialized = true;
  }

  Future<void> requestPermissions() async {
    NotificationSettings settings = await _fcm.requestPermission(
      alert: true,
      badge: true,
      sound: true,
      provisional: false,
    );

    if (settings.authorizationStatus == AuthorizationStatus.authorized) {
      log('User granted permission');
    } else if (settings.authorizationStatus == AuthorizationStatus.provisional) {
      log('User granted provisional permission');
    } else {
      log('User declined or has not accepted permission');
    }

    bool isAllowed = await _awesome.isNotificationAllowed();
    if (!isAllowed) {
      await _awesome.requestPermissionToSendNotifications();
    }
  }

  Future<void> showLocalNotification({
    required String title,
    required String body,
    Map<String, String>? payload,
  }) async {
    await _awesome.createNotification(
      content: NotificationContent(
        id: DateTime.now().millisecondsSinceEpoch ~/ 1000,
        channelKey: 'high_importance_channel',
        title: title,
        body: body,
        payload: payload,
        notificationLayout: NotificationLayout.Default,
        wakeUpScreen: true,
      ),
    );
  }

  Future<String?> getDeviceToken() async {
    try {
      // iOS: APNs token arrives asynchronously after permission + registration.
      // getAPNSToken() can throw or be null if called too early — do not abort FCM retrieval.
      if (Platform.isIOS) {
        for (int a = 0; a < 20; a++) {
          try {
            final apns = await _fcm.getAPNSToken();
            if (apns != null && apns.isNotEmpty) {
              log('APNS Token: $apns');
              // ignore: avoid_print
              print('APNS_TOKEN=$apns');
              break;
            }
          } catch (e) {
            log('APNS token not ready (attempt ${a + 1}): $e');
          }
          await Future.delayed(const Duration(milliseconds: 500));
        }
      }

      String? token;
      for (int i = 0; i < 12; i++) {
        try {
          token = await _fcm.getToken();
        } catch (e) {
          log('getToken attempt ${i + 1}: $e');
          token = null;
        }
        if (token != null && token.isNotEmpty) break;
        await Future.delayed(const Duration(seconds: 2));
      }

      log("Device Token: $token");
      // Easier to copy from terminal output.
      // ignore: avoid_print
      print('FCM_TOKEN=$token');
      if (token == null || token.isEmpty) {
        // ignore: avoid_print
        print(
          'FCM_TOKEN_WARNING=Token is null/empty. On iOS simulator this is expected; use a real device.',
        );
      }
      return token;
    } catch (e) {
      log("Error getting token: $e");
      // ignore: avoid_print
      print('FCM_TOKEN_ERROR=$e');
      return null;
    }
  }

  void _handleNotificationClick(Map<String, dynamic> data) {
    log("Handling notification payload: $data");
  }

  /// Required by Awesome Notifications to handle background/foreground actions
  @pragma("vm:entry-point")
  static Future<void> onActionReceivedMethod(ReceivedAction receivedAction) async {
    log("Awesome Notification Action Received: ${receivedAction.payload}");
  }
}
