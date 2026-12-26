import 'package:cached_network_image/cached_network_image.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/constants/app_colors.dart';
import 'package:flutter/material.dart';

/// Small circular avatar for the main shell app bar: profile photo or app logo.
class ProfileNavAvatar extends StatelessWidget {
  const ProfileNavAvatar({super.key, required this.onTap});

  final VoidCallback onTap;

  static const double _size = 36;

  @override
  Widget build(BuildContext context) {
    final imageUrl = PreferenceUtils.getImage();
    final hasPhoto =
        imageUrl != null && imageUrl.isNotEmpty && imageUrl != 'null';

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        customBorder: const CircleBorder(),
        child: Container(
          width: _size,
          height: _size,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(
              color: AppColors.accentGold.withValues(alpha: 0.5),
              width: 1,
            ),
            color: AppColors.cardBackground,
          ),
          clipBehavior: Clip.antiAlias,
          child: hasPhoto
              ? CachedNetworkImage(
                  imageUrl: imageUrl,
                  fit: BoxFit.cover,
                  fadeInDuration: Duration.zero,
                  errorWidget: (_, __, ___) => _defaultLogo(),
                  placeholder: (_, __) => _defaultLogo(),
                )
              : _defaultLogo(),
        ),
      ),
    );
  }

  Widget _defaultLogo() {
    return Padding(
      padding: const EdgeInsets.all(4),
      child: Image.asset(
        'assets/images/logo.png',
        fit: BoxFit.contain,
      ),
    );
  }
}
