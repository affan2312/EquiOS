import 'package:flutter/material.dart';

/// Exposes main-shell callbacks to child tabs (e.g. [ArchiveScreen] app bar).
class MainShellScope extends InheritedWidget {
  const MainShellScope({
    super.key,
    this.onOpenProfile,
    required super.child,
  });

  /// Non-null when the user is logged in and can open the Profile tab.
  final VoidCallback? onOpenProfile;

  static MainShellScope? maybeOf(BuildContext context) {
    return context.findAncestorWidgetOfExactType<MainShellScope>();
  }

  @override
  bool updateShouldNotify(MainShellScope oldWidget) {
    return onOpenProfile != oldWidget.onOpenProfile;
  }
}
