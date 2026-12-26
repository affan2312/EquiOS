// import 'dart:io';

// import 'package:flutter/material.dart';
// import 'package:package_info_plus/package_info_plus.dart';
// import 'package:url_launcher/url_launcher.dart';
// import 'package:version/version.dart';
// import 'package:zipzap_enduser/utils/app_update/update_alert.dart';

// class AppUpdate {
//   AppUpdate._internal();

//   static final AppUpdate _singleton = AppUpdate._internal();

//   factory AppUpdate() {
//     return _singleton;
//   }

//   Future<void> showUpdateDialogue(
//     BuildContext context, {
//     bool? barrierDismissible,
//     required bool forceUpdate,
//     Function? onDismiss,
//     Function? onUpdate,
//   }) async {
//     await showDialog(
//       context: context,
//       barrierLabel: "Barrier",
//       barrierDismissible: forceUpdate ? false : barrierDismissible ?? true,
//       builder: (context) {
//         return UpdateDialogueUi(
//           forceUpdate: forceUpdate,
//           onDismiss: onDismiss,
//           onUpdate: onUpdate,
//         );
//       },
//     );
//   }

//   Future<void> checkForUpdate(
//     BuildContext context, {
//     required bool mounted,
//     required AppVersionModel appVersionModel,
//   }) async {
//     try {
//       PackageInfo packageInfo = await PackageInfo.fromPlatform();

//       String appName = packageInfo.appName;
//       String packageName = packageInfo.packageName;
//       Version appVersion = Version.parse(packageInfo.version);
//       String buildNumber = packageInfo.buildNumber;
//       debugPrint(
//         "appName $appName, version $appVersion, buildNumber $buildNumber and packageName $packageName",
//       );

//       if (context.mounted) {
//         debugPrint("AppCast Version ---> \n${appVersionModel.toString()}");
//         final params = ParamsForAppUpdate(
//           context: context,
//           appVersionModel: appVersionModel,
//           mounted: mounted,
//           appVersion: appVersion,
//         );
//         await getUpdateDialogueLogicAsPerPlatform(params);
//       }
//     } catch (err) {
//       debugPrint("--->>> unable to check app update file <<<--- \n$err");
//     }
//   }

//   Future<void> getUpdateDialogueLogicAsPerPlatform(
//     ParamsForAppUpdate params,
//   ) async {
//     if (Platform.isAndroid) {
//       if (params.mounted) {
//         await updateLogic(
//           params.context,
//           mounted: params.mounted,
//           appVersion: params.appVersion,
//           minVersion: Version.parse(
//             params.appVersionModel.android?.minVersion ?? "",
//           ),
//           currentVersion: Version.parse(
//             params.appVersionModel.android?.currentVersion ?? "",
//           ),
//           url: params.appVersionModel.android?.playStoreUrl ?? "",
//         );
//       }
//       debugPrint("it is android");
//     } else if (Platform.isIOS) {
//       if (params.mounted) {
//         await updateLogic(
//           params.context,
//           mounted: params.mounted,
//           appVersion: params.appVersion,
//           minVersion: Version.parse(
//             params.appVersionModel.ios?.minVersion ?? "",
//           ),
//           currentVersion: Version.parse(
//             params.appVersionModel.ios?.currentVersion ?? "",
//           ),
//           url: params.appVersionModel.ios?.appStoreUrl ?? "",
//         );
//       }
//       debugPrint("it is ios");
//     }
//   }

//   Future<void> updateLogic(
//     BuildContext context, {
//     required bool mounted,
//     required Version appVersion,
//     required Version minVersion,
//     required Version currentVersion,
//     required String url,
//   }) async {
//     if (appVersion < minVersion) {
//       //App Force Update Required
//       if (mounted) {
//         await showUpdateDialogue(
//           context,
//           forceUpdate: true,
//           onUpdate: () {
//             onUpdate(url);
//           },
//         );
//       }
//     } else if (appVersion < currentVersion) {
//       //App Update Required
//       if (mounted) {
//         await showUpdateDialogue(
//           context,
//           forceUpdate: false,
//           onUpdate: () {
//             onUpdate(url);
//           },
//         );
//       }
//     } else {
//       debugPrint("App Is Up To Date");
//     }
//   }

//   onUpdate(String uri) async {
//     try {
//       if (Platform.isAndroid) {
//         //PlayStore url
//         await launchUrl(
//           Uri.parse(uri),
//           mode: LaunchMode.externalNonBrowserApplication,
//         );
//       } else if (Platform.isIOS) {
//         //AppStore url
//         await launchUrl(
//           Uri.parse(uri),
//           mode: LaunchMode.externalNonBrowserApplication,
//         );
//       }
//     } catch (err) {
//       debugPrint("unable to launch update url $err");
//     }
//   }
// }

// class ParamsForAppUpdate {
//   final BuildContext context;
//   final AppVersionModel appVersionModel;
//   final bool mounted;
//   final Version appVersion;

//   ParamsForAppUpdate({
//     required this.context,
//     required this.appVersionModel,
//     required this.mounted,
//     required this.appVersion,
//   });
// }

// class AppVersionModel {
//   final String? title;
//   final String? description;
//   final String? updateOn;
//   final Ios? ios;
//   final Android? android;

//   AppVersionModel({
//     this.title,
//     this.description,
//     this.updateOn,
//     this.ios,
//     this.android,
//   });

//   AppVersionModel.fromJson(Map<String, dynamic> json)
//     : title = json['title'] as String?,
//       description = json['description'] as String?,
//       updateOn = json['update_on'] as String?,
//       ios =
//           (json['ios'] as Map<String, dynamic>?) != null
//               ? Ios.fromJson(json['ios'] as Map<String, dynamic>)
//               : null,
//       android =
//           (json['android'] as Map<String, dynamic>?) != null
//               ? Android.fromJson(json['android'] as Map<String, dynamic>)
//               : null;

//   Map<String, dynamic> toJson() => {
//     'title': title,
//     'description': description,
//     'update_on': updateOn,
//     'ios': ios?.toJson(),
//     'android': android?.toJson(),
//   };

//   @override
//   String toString() {
//     return 'AppVersionModel{title: $title, description: $description, update_on: $updateOn, ios: ${ios.toString()}, android: ${android.toString()}}';
//   }
// }

// class Ios {
//   final String? minVersion;
//   final String? currentVersion;
//   final String? appStoreUrl;

//   Ios({this.minVersion, this.currentVersion, this.appStoreUrl});

//   Ios.fromJson(Map<String, dynamic> json)
//     : minVersion = json['minVersion'] as String?,
//       currentVersion = json['currentVersion'] as String?,
//       appStoreUrl = json['appStoreUrl'] as String?;

//   Map<String, dynamic> toJson() => {
//     'minVersion': minVersion,
//     'currentVersion': currentVersion,
//     'appStoreUrl': appStoreUrl,
//   };

//   @override
//   String toString() {
//     return '{minVersion: $minVersion, currentVersion: $currentVersion, appStoreUrl: $appStoreUrl},';
//   }
// }

// class Android {
//   final String? minVersion;
//   final String? currentVersion;
//   final String? playStoreUrl;

//   Android({this.minVersion, this.currentVersion, this.playStoreUrl});

//   Android.fromJson(Map<String, dynamic> json)
//     : minVersion = json['minVersion'] as String?,
//       currentVersion = json['currentVersion'] as String?,
//       playStoreUrl = json['playStoreUrl'] as String?;

//   Map<String, dynamic> toJson() => {
//     'minVersion': minVersion,
//     'currentVersion': currentVersion,
//     'playStoreUrl': playStoreUrl,
//   };

//   @override
//   String toString() {
//     return '{minVersion: $minVersion, currentVersion: $currentVersion, playStoreUrl: $playStoreUrl}';
//   }
// }
