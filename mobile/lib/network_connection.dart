import 'dart:async';

import 'package:internet_connection_checker_plus/internet_connection_checker_plus.dart';

class InternetConnectionService {
  static final InternetConnectionService _instance =
      InternetConnectionService._internal();
  factory InternetConnectionService() => _instance;

  final StreamController<bool> _connectionChangeController =
      StreamController<bool>.broadcast();
  Stream<bool> get connectionChange => _connectionChangeController.stream;
  StreamSubscription? _internetConnectionSubscription;
  bool _isDisposed = false;

  bool hasConnection = true;

  InternetConnectionService._internal() {
    _initializeConnectionCheck();
  }

  void _initializeConnectionCheck() {
    _internetConnectionSubscription = InternetConnection().onStatusChange
        .listen((status) {
          if (_isDisposed) return;

          final bool isConnected = status == InternetStatus.connected;
          if (hasConnection != isConnected) {
            hasConnection = isConnected;
            _connectionChangeController.add(isConnected);
          }
        });
  }

  void dispose() {
    if (_isDisposed) return;
    _isDisposed = true;
    _internetConnectionSubscription?.cancel();
    _connectionChangeController.close();
  }
}
