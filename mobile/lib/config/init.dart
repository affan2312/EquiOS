import 'dart:developer';
import 'package:firebase_core/firebase_core.dart';

import '../firebase_options.dart';
import '../main.dart';
import '../utils/notification_service.dart';

class Initializer {
  Future<void> init() async {
    try {
      await Firebase.initializeApp(
        options: DefaultFirebaseOptions.currentPlatform,
      );
      log("Firebase Connected successfully");

      final ns = NotificationService.instance;
      await ns.initialize();
      await ns.requestPermissions();
      token = await ns.getDeviceToken();
    } catch (e) {
      log("Error during Initialization: $e");
    }
  }
}
