// import 'package:flutter/material.dart';
// import 'package:flutter/services.dart';
// import 'package:flutter/widgets.dart';
// import 'package:zipzap_enduser/constants/constants.dart';
// import '../../app.dart';
// import '../utility_mixin.dart';

// class UpdateDialogueUi extends StatelessWidget with Utility {
//   const UpdateDialogueUi({
//     super.key,
//     required this.forceUpdate,
//     this.onUpdate,
//     this.onDismiss,
//   });
//   final bool forceUpdate;
//   final Function? onDismiss;
//   final Function? onUpdate;

//   Widget _updateActions(BuildContext context) {
//     return Row(
//       children: [
//         widthBox10(),
//         if (!forceUpdate)
//           Expanded(
//             child: GestureDetector(
//               onTap: () {
//                 onDismiss != null ? onDismiss!() : () {};
//                 if (!forceUpdate) Navigator.pop(context);
//               },
//               child: const Center(
//                 child: Text("later", style: TextStyle(fontSize: 14, height: 0)),
//               ),
//             ),
//           ),
//         if (!forceUpdate) widthBox10(),
//         Expanded(
//           flex: 2,
//           child: Container(
//             decoration: BoxDecoration(
//               borderRadius: BorderRadius.circular(15),
//               color: currentThemeColors.primaryColor(),
//             ),
//             padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 6),
//             child: GestureDetector(
//               onTap: () {
//                 onUpdate != null ? onUpdate!() : () {};
//               },
//               child: const Row(
//                 children: [
//                   SizedBox(width: 12),
//                   Expanded(
//                     child: Center(
//                       child: Text(
//                         "update now",
//                         style: TextStyle(
//                           fontSize: 14,
//                           height: 0,
//                           color: Colors.white,
//                         ),
//                       ),
//                     ),
//                   ),
//                   SizedBox(width: 12),
//                   SizedBox(width: 12),
//                 ],
//               ),
//             ),
//           ),
//         ),
//         widthBox10(),
//       ],
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return AlertDialog(
//       backgroundColor: Colors.white,
//       surfaceTintColor: Colors.white,
//       title: Text(
//         "New Update",
//         textAlign: TextAlign.center,
//         style: TextStyle(
//           fontSize: 18,
//           height: 1.5,
//           color: currentThemeColors.primaryColor(),
//         ),
//       ),
//       content: WillPopScope(
//         onWillPop: () async {
//           if (forceUpdate) SystemNavigator.pop();
//           return true;
//         },
//         child: Column(
//           mainAxisSize: MainAxisSize.min,
//           children: [
//             heightBox5(),
//             ClipRRect(
//               borderRadius: BorderRadius.circular(12),
//               child: Image.asset(Constants.zipZapPng, height: 180, width: 180),
//             ),
//             heightBox20(),
//             const Text(
//               "a new app update is now available",
//               textAlign: TextAlign.center,
//               maxLines: 4,
//               style: TextStyle(fontSize: 12, height: 1.5),
//             ),
//             heightBox10(),
//             _updateActions(context),
//             heightBox10(),
//           ],
//         ),
//       ),
//     );
//   }
// }
