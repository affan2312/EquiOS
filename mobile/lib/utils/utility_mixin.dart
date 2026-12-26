import 'package:flutter/material.dart';

mixin Utility {
  void dismissKeyboard() =>
      WidgetsBinding.instance.focusManager.primaryFocus?.unfocus();

  // Widget buildBackButton(BuildContext context, {Function? onTap}) {
  //   return Material(
  //     elevation: 2,
  //     borderRadius: BorderRadius.circular(10),
  //     child: SizedBox(
  //       width: 35,
  //       height: 35,
  //       child: InkWell(
  //         onTap: () {
  //           if (onTap != null) {
  //             onTap();
  //           } else {
  //             Navigator.pop(context);
  //           }
  //         },
  //         // child: const Icon(
  //         //   // Icons.arrow_back_ios_new_outlined,
  //         //   // color: Colors.white,
  //         //   // size: 18,
  //         // ),
  //       ),
  //     ),
  //   );
  // }

  Widget circularProgressIndicator({
    Color? color,
    double? height,
    double? width,
  }) {
    return Center(
      child: SizedBox(
        height: height ?? 25,
        width: width ?? 25,
        child: CircularProgressIndicator(color: color ?? Colors.white),
      ),
    );
  }
}
