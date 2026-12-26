import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:equios/feature/auth/presentation/signin/signin_screen.dart';
import 'package:equios/feature/auth/presentation/signup/signup_screen.dart';
import 'package:equios/main_screen.dart';
import 'package:video_player/video_player.dart';

const String _videoUrl =
    'https://storage.googleapis.com/zipzap_food/equios_video_splash.mp4';

class InitialScreen extends StatefulWidget {
  const InitialScreen({super.key});

  @override
  State<InitialScreen> createState() => _InitialScreenState();
}

class _InitialScreenState extends State<InitialScreen> {
  VideoPlayerController? _videoController;

  @override
  void initState() {
    super.initState();
    _videoController = VideoPlayerController.networkUrl(Uri.parse(_videoUrl));
    _videoController!.initialize().then((_) {
      if (mounted) {
        setState(() {});
        _videoController?.play();
        _videoController?.setLooping(true);
      }
    }).catchError((_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _videoController?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isInitialized =
        _videoController != null && _videoController!.value.isInitialized;

    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Video background
          if (isInitialized && _videoController != null)
            Positioned.fill(
              child: FittedBox(
                fit: BoxFit.cover,
                child: SizedBox(
                  width: _videoController!.value.size.width > 0
                      ? _videoController!.value.size.width
                      : 16,
                  height: _videoController!.value.size.height > 0
                      ? _videoController!.value.size.height
                      : 9,
                  child: VideoPlayer(_videoController!),
                ),
              ),
            )
          else
            Container(
              color: AppColors.primaryBackground,
              child: Center(
                child: CircularProgressIndicator(color: AppColors.accentGold),
              ),
            ),
          // Gradient overlay at bottom for button visibility
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Container(
              height: 280,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.transparent,
                    AppColors.primaryBackground.withValues(alpha: 0.3),
                    AppColors.primaryBackground,
                  ],
                ),
              ),
            ),
          ),
          // Logo overlay: ~10% from top, horizontally centered on the video
          Positioned(
            top: MediaQuery.sizeOf(context).height * 0.10,
            left: 0,
            right: 0,
            child: IgnorePointer(
              child: Center(
                child: SvgPicture.asset(
                  'assets/svg/logo.svg',
                  height: 88,
                  fit: BoxFit.contain,
                ),
              ),
            ),
          ),
          // Buttons
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.accentGold,
                        foregroundColor: Colors.black,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      onPressed: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const SignUpScreen(),
                          ),
                        );
                      },
                      child: Text(
                        'Sign Up',
                        style: AppTextStyles.secondaryText.copyWith(
                          color: Colors.black,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton(
                      style: OutlinedButton.styleFrom(
                        backgroundColor: AppColors.primaryText,
                        foregroundColor: AppColors.primaryBackground,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        side: const BorderSide(color: AppColors.primaryText),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      onPressed: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const SignInScreen(),
                          ),
                        );
                      },
                      child: Text(
                        'Log In',
                        style: AppTextStyles.secondaryText.copyWith(
                          color: AppColors.primaryBackground,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: TextButton(
                      style: TextButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                          side: const BorderSide(color: AppColors.divider),
                        ),
                      ),
                      onPressed: () {
                        Navigator.pushAndRemoveUntil(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const MainScreen(),
                          ),
                          (route) => false,
                        );
                      },
                      child: Text(
                        'Login as Guest',
                        style: AppTextStyles.thinTextStyle.copyWith(
                          color: AppColors.primaryText,
                          fontSize: 16,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
