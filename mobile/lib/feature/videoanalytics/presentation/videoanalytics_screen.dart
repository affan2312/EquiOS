import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/utils/analytics_mixin.dart';
import 'package:equios/feature/videoanalytics/repository/videoanalytics_repository.dart';
import 'package:equios/feature/videoanalytics/datasource/videoanalytics_datasource.dart';
import 'package:equios/feature/videoanalytics/presentation/my_analytics_screen.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/constants/api_constants.dart';
import 'package:image_picker/image_picker.dart';

class VideoAnalyticsScreen extends StatefulWidget {
  const VideoAnalyticsScreen({super.key});

  @override
  State<VideoAnalyticsScreen> createState() => _VideoAnalyticsScreenState();
}

class _VideoAnalyticsScreenState extends State<VideoAnalyticsScreen>
    with AnalyticsMixin {
  // For video upload functionality
  String? selectedVideoPath;
  bool isUploading = false;
  bool isHowToFilmExpanded = false;
  bool isLearnMoreExpanded = false;
  String? uploadType; // 'rider' or 'horse'

  final ImagePicker _picker = ImagePicker();

  @override
  void initState() {
    super.initState();
    initializeAnalytics('VideoAnalytics');
  }

  @override
  void dispose() {
    super.dispose();
  }

  void _showUploadVideoPopup(String type) {
    if (type == 'rider') {
      _showRiderAnalyticsModal();
    } else {
      _showHorseUploadModal();
    }
  }

  void _showRiderAnalyticsModal() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          backgroundColor: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          child: Container(
            constraints: BoxConstraints(
                maxHeight: MediaQuery.of(context).size.height * 0.6,
                maxWidth: MediaQuery.of(context).size.width * 0.9),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Content with close button inside
                Expanded(
                  child: SingleChildScrollView(
                    child: Padding(
                      padding: EdgeInsets.fromLTRB(20, 0, 20, 16),
                      child: Column(
                        children: [
                          // Close button at top
                          Row(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              IconButton(
                                onPressed: () => Navigator.pop(context),
                                icon:
                                    Icon(Icons.close, color: Colors.grey[600]),
                                iconSize: 20,
                              ),
                            ],
                          ),

                          // Main title - reduced font size
                          Text(
                            'Upload video for analysis',
                            style: TextStyle(
                              color: Colors.black87,
                              fontSize: 18,
                              fontWeight: FontWeight.w600,
                            ),
                            textAlign: TextAlign.center,
                          ),

                          SizedBox(height: 12),

                          // Description
                          Text(
                            'Upload a video from your library to analyze your riding technique.',
                            style: TextStyle(
                              color: Colors.grey[700],
                              fontSize: 14,
                              height: 1.5,
                            ),
                            textAlign: TextAlign.center,
                          ),

                          SizedBox(height: 24),

                          // How to film link
                          InkWell(
                            onTap: () {
                              Navigator.pop(context);
                              _showHowToFilmGuide();
                            },
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Icon(Icons.help_outline,
                                        color: Colors.grey[600], size: 16),
                                    SizedBox(width: 4),
                                    Text(
                                      'How to film?',
                                      style: TextStyle(
                                        color: Colors.grey[600],
                                        fontSize: 13,
                                      ),
                                    ),
                                  ],
                                ),
                                SizedBox(height: 4),
                                Text(
                                  'A guide for accurate results!',
                                  style: TextStyle(
                                    color: Colors.grey[500],
                                    fontSize: 12,
                                    decoration: TextDecoration.underline,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),

                // Upload video button at bottom - fixed position
                Container(
                  width: double.infinity,
                  padding: EdgeInsets.fromLTRB(20, 12, 20, 20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    border: Border(
                      top: BorderSide(
                        color: Colors.grey[200]!,
                        width: 1,
                      ),
                    ),
                  ),
                  child: Container(
                    width: double.infinity,
                    height: 52,
                    child: ElevatedButton.icon(
                      onPressed: () async {
                        Navigator.pop(context);
                        await _pickAndUploadVideo('rider');
                      },
                      icon: Icon(Icons.upload, color: Colors.white, size: 20),
                      label: Text(
                        'Upload video',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.purpleColor,
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        elevation: 2,
                        shadowColor: AppColors.purpleColor.withOpacity(0.3),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  void _showHorseUploadModal() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          backgroundColor: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          child: Container(
            constraints: BoxConstraints(
                maxHeight: MediaQuery.of(context).size.height * 0.75),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Close button
                Padding(
                  padding: EdgeInsets.only(top: 4, right: 4),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      IconButton(
                        onPressed: () => Navigator.pop(context),
                        icon: Icon(Icons.close, color: Colors.grey[600]),
                        iconSize: 20,
                      ),
                    ],
                  ),
                ),

                // Content
                Expanded(
                  child: SingleChildScrollView(
                    child: Padding(
                      padding: EdgeInsets.fromLTRB(20, 0, 20, 16),
                      child: Column(
                        children: [
                          // Important text
                          Text(
                            'Important!',
                            style: TextStyle(
                              color: Colors.black,
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                            textAlign: TextAlign.center,
                          ),

                          SizedBox(height: 8),

                          // Instructions
                          Text(
                            'To get a correct result, please place the camera in the center of a circle and ride around it.',
                            style: TextStyle(
                              color: Colors.black87,
                              fontSize: 14,
                              height: 1.4,
                            ),
                            textAlign: TextAlign.center,
                          ),

                          SizedBox(height: 12),

                          // Diagram image
                          ClipRRect(
                            borderRadius: BorderRadius.circular(12),
                            child: Image.network(
                              'https://storage.googleapis.com/zipzap_food/get_more_info.png',
                              width: double.infinity,
                              height: 250,
                              fit: BoxFit.cover,
                              alignment: Alignment.center,
                              errorBuilder: (context, error, stackTrace) {
                                return Container(
                                  height: 250,
                                  color: Colors.grey[200],
                                  child: Center(
                                    child: Column(
                                      mainAxisAlignment:
                                          MainAxisAlignment.center,
                                      children: [
                                        Icon(Icons.image_not_supported,
                                            size: 50, color: Colors.grey),
                                        SizedBox(height: 8),
                                        Text('Image not available',
                                            style:
                                                TextStyle(color: Colors.grey)),
                                      ],
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),

                          SizedBox(height: 12),

                          // Upload video button
                          Container(
                            width: double.infinity,
                            height: 56,
                            child: ElevatedButton.icon(
                              onPressed: () async {
                                Navigator.pop(context);
                                await _pickAndUploadVideo('horse');
                              },
                              icon:
                                  Icon(Icons.upload_file, color: Colors.white),
                              label: Text(
                                'Upload video',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: AppColors.purpleColor,
                                foregroundColor: Colors.white,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                elevation: 2,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Future<void> _pickAndUploadVideo(String type) async {
    try {
      final XFile? video = await _picker.pickVideo(source: ImageSource.gallery);
      if (video != null) {
        setState(() {
          selectedVideoPath = video.path;
          isUploading = true;
          uploadType = type;
        });

        trackEvent('video_selected', additionalData: {
          'source': 'popup_upload',
          'type': type,
        });

        // Directly upload the video
        await _uploadAndAnalyze();
      }
    } catch (e) {
      setState(() {
        isUploading = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error picking video: $e')),
      );
    }
  }

  void _showHowToFilmGuide() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return Dialog(
          backgroundColor: Colors.transparent,
          child: Container(
            constraints: BoxConstraints(
                maxHeight: MediaQuery.of(context).size.height * 0.8),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Close button
                Align(
                  alignment: Alignment.topRight,
                  child: Container(
                    margin: EdgeInsets.only(bottom: 8),
                    decoration: BoxDecoration(
                      color: Colors.grey[800],
                      shape: BoxShape.circle,
                    ),
                    child: IconButton(
                      onPressed: () => Navigator.pop(context),
                      icon: Icon(Icons.close, color: Colors.white),
                      iconSize: 20,
                    ),
                  ),
                ),

                // Content card
                Container(
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Column(
                    children: [
                      // Instructions list
                      Padding(
                        padding: EdgeInsets.all(20),
                        child: Column(
                          children: [
                            _buildInstructionItem(
                              Icons.person,
                              'Film ONE rider',
                              'Only have 1 horse and rider visible in the video and make sure the horse doesn\'t disappear behind obstacles!',
                            ),
                            SizedBox(height: 16),
                            _buildInstructionItem(
                              Icons.timer,
                              'Film for 10-20s',
                              '',
                            ),
                            SizedBox(height: 16),
                            _buildInstructionItem(
                              Icons.crop_square,
                              'Keep rider & horse in frame',
                              '',
                            ),
                            SizedBox(height: 16),
                            _buildInstructionItem(
                              Icons.phone_android,
                              'Stick to portrait OR landscape... Don\'t swap while filming.',
                              '',
                            ),
                            SizedBox(height: 16),
                            _buildInstructionItem(
                              Icons.directions,
                              'Record the rider from the side or from the back',
                              'Ride a 20m circle around the person with the camera. Or film directly from behind or in front while riding in a straight line.',
                            ),
                            SizedBox(height: 16),
                            _buildInstructionItem(
                              Icons.block,
                              'Not for jumping!',
                              'This system looks at your flatwork position (jumping is coming soon!)',
                            ),
                          ],
                        ),
                      ),

                      // Action buttons
                      Padding(
                        padding: EdgeInsets.fromLTRB(20, 0, 20, 20),
                        child: Column(
                          children: [
                            // Got it button
                            Container(
                              width: double.infinity,
                              height: 48,
                              child: ElevatedButton.icon(
                                onPressed: () => Navigator.pop(context),
                                icon: Icon(Icons.check, color: Colors.white),
                                label: Text(
                                  'Got it!',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: Colors.green,
                                  foregroundColor: Colors.white,
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  elevation: 0,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildInstructionItem(IconData icon, String title, String subtitle) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: Colors.grey[100],
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, color: Colors.grey[600], size: 20),
        ),
        SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: TextStyle(
                  color: Colors.black87,
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
              if (subtitle.isNotEmpty) ...[
                SizedBox(height: 4),
                Text(
                  subtitle,
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 14,
                    height: 1.3,
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Future<void> _uploadAndAnalyze() async {
    if (selectedVideoPath == null || uploadType == null) return;

    // Get user ID
    final userId = PreferenceUtils.getUserId();
    if (userId == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Please login to upload videos')),
      );
      return;
    }

    setState(() {
      isUploading = true;
    });

    trackEvent('video_upload_started', additionalData: {
      'analysis_type': uploadType,
      'user_id': userId,
    });

    final repo = VideoAnalyticsRepositoryImpl(
      videoAnalyticsRemoteDatasource: VideoAnalyticsRemoteDatasourceImpl(),
    );

    // Start upload in background - don't await it
    _uploadInBackground(selectedVideoPath!, uploadType!, userId, repo);
  }

  Future<void> _uploadInBackground(String videoPath, String type, String userId,
      VideoAnalyticsRepositoryImpl repo) async {
    try {
      // Use appropriate upload method based on type
      final result = type == 'rider'
          ? await repo.uploadAndAnalyzeRiderVideo(videoPath, userId)
          : await repo.uploadAndAnalyzeHorseVideo(videoPath, userId);

      // Check if widget is still mounted before updating UI
      if (!mounted) return;

      setState(() {
        isUploading = false;
      });

      result.fold(
        (failure) {
          final errorMessage =
              failure is CustomException ? failure.message : 'Upload failed';

          // Show user-friendly error message
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Row(
                  children: [
                    Icon(Icons.error_outline, color: Colors.white, size: 24),
                    SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'Too much traffic with application. Please try again later.',
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                  ],
                ),
                backgroundColor: Colors.red,
                behavior: SnackBarBehavior.floating,
                margin: EdgeInsets.all(16),
                duration: Duration(seconds: 4),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            );
          }
          trackEvent('video_upload_failed', additionalData: {
            'analysis_type': type,
            'error': errorMessage,
            'user_id': userId,
          });
        },
        (response) {
          if (mounted) {
            setState(() {
              selectedVideoPath = null;
              uploadType = null;
            });

            trackEvent('video_upload_success', additionalData: {
              'analysis_type': type,
              'processing_time': response['processing_time'],
              'user_id': userId,
            });

            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                  content: Text('Analysis complete! Check your analytics.')),
            );
          }
        },
      );
    } catch (e) {
      if (mounted) {
        setState(() {
          isUploading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      child: Scaffold(
        resizeToAvoidBottomInset: true,
        backgroundColor: Color(0xFFF8F9FA),
        body: SafeArea(
          child: Stack(
            children: [
              Column(
                children: [
                  // Header with title
                  Padding(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    child: Text(
                      'Video Analytics',
                      style: AppTextStyles.eventText.copyWith(
                        fontSize: 20,
                        color: Colors.black87,
                        fontWeight: FontWeight.bold,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ),

                  // Main content with hero image and two sections
                  Expanded(
                    child: SingleChildScrollView(
                      child: Column(
                        children: [
                          // Hero image section
                          Container(
                            width: double.infinity,
                            margin: EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(16),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withOpacity(0.1),
                                  blurRadius: 10,
                                  offset: Offset(0, 4),
                                ),
                              ],
                            ),
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(16),
                              child: Stack(
                                children: [
                                  // Background image
                                  Image.network(
                                    'https://storage.googleapis.com/zipzap_food/Generated%20Image%20October%2014%2C%202025%20-%204_12AM.png',
                                    width: double.infinity,
                                    height: 400,
                                    fit: BoxFit.cover,
                                    alignment: Alignment.center,
                                    filterQuality: FilterQuality.high,
                                    errorBuilder: (context, error, stackTrace) {
                                      return Container(
                                        height: 300,
                                        color: Colors.grey[300],
                                        child: Center(
                                          child: Column(
                                            mainAxisAlignment:
                                                MainAxisAlignment.center,
                                            children: [
                                              Icon(Icons.image_not_supported,
                                                  size: 50, color: Colors.grey),
                                              SizedBox(height: 8),
                                              Text('Image not available',
                                                  style: TextStyle(
                                                      color: Colors.grey)),
                                            ],
                                          ),
                                        ),
                                      );
                                    },
                                  ),

                                  // Overlay content
                                  Positioned.fill(
                                    child: Container(
                                      decoration: BoxDecoration(
                                        gradient: LinearGradient(
                                          begin: Alignment.topCenter,
                                          end: Alignment.bottomCenter,
                                          colors: [
                                            Colors.transparent,
                                            Colors.black.withOpacity(0.7),
                                          ],
                                        ),
                                      ),
                                      child: Padding(
                                        padding: const EdgeInsets.all(20),
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          mainAxisAlignment:
                                              MainAxisAlignment.end,
                                          children: [
                                            // Top badges
                                            Row(
                                              mainAxisAlignment:
                                                  MainAxisAlignment
                                                      .spaceBetween,
                                              children: [
                                                Container(
                                                  padding: EdgeInsets.symmetric(
                                                      horizontal: 12,
                                                      vertical: 6),
                                                  decoration: BoxDecoration(
                                                    color: Colors.white
                                                        .withOpacity(0.9),
                                                    borderRadius:
                                                        BorderRadius.circular(
                                                            20),
                                                  ),
                                                  child: Row(
                                                    mainAxisSize:
                                                        MainAxisSize.min,
                                                    children: [
                                                      Icon(Icons.analytics,
                                                          size: 16,
                                                          color:
                                                              Colors.black87),
                                                      SizedBox(width: 4),
                                                      Text(
                                                        'Analytics',
                                                        style: TextStyle(
                                                          color: Colors.black87,
                                                          fontSize: 12,
                                                          fontWeight:
                                                              FontWeight.w500,
                                                        ),
                                                      ),
                                                    ],
                                                  ),
                                                ),
                                                Container(
                                                  padding: EdgeInsets.symmetric(
                                                      horizontal: 12,
                                                      vertical: 6),
                                                  decoration: BoxDecoration(
                                                    color: Colors.white
                                                        .withOpacity(0.9),
                                                    borderRadius:
                                                        BorderRadius.circular(
                                                            20),
                                                  ),
                                                  child: Row(
                                                    mainAxisSize:
                                                        MainAxisSize.min,
                                                    children: [
                                                      Icon(Icons.psychology,
                                                          size: 16,
                                                          color:
                                                              Colors.black87),
                                                      SizedBox(width: 4),
                                                      Text(
                                                        'AI Powered',
                                                        style: TextStyle(
                                                          color: Colors.black87,
                                                          fontSize: 12,
                                                          fontWeight:
                                                              FontWeight.w500,
                                                        ),
                                                      ),
                                                    ],
                                                  ),
                                                ),
                                              ],
                                            ),

                                            SizedBox(height: 20),

                                            // Main title and subtitle
                                            Container(
                                              padding: EdgeInsets.symmetric(
                                                  horizontal: 8, vertical: 4),
                                              decoration: BoxDecoration(
                                                color: Colors.green,
                                                borderRadius:
                                                    BorderRadius.circular(4),
                                              ),
                                              child: Text(
                                                'NEW!',
                                                style: TextStyle(
                                                  color: Colors.white,
                                                  fontSize: 12,
                                                  fontWeight: FontWeight.bold,
                                                ),
                                              ),
                                            ),

                                            SizedBox(height: 8),

                                            Text(
                                              'Ridesum\nAI Horse\nAnalytics',
                                              style: TextStyle(
                                                color: Colors.white,
                                                fontSize: 28,
                                                fontWeight: FontWeight.bold,
                                                height: 1.1,
                                              ),
                                            ),

                                            SizedBox(height: 8),

                                            Text(
                                              'From ₹ 1,499/Month',
                                              style: TextStyle(
                                                color: Colors.white,
                                                fontSize: 16,
                                              ),
                                            ),

                                            Text(
                                              'Options',
                                              style: TextStyle(
                                                color: Colors.white,
                                                fontSize: 14,
                                                decoration:
                                                    TextDecoration.underline,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),

                          // Rider Analytics Card
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 16),
                            child: _buildAnalyticsCard(
                              title: 'Rider Analytics',
                              subtitle: 'Analyze your riding technique',
                              icon: Icons.person,
                              gradientColors: [
                                Colors.blue,
                                Colors.blue.shade600
                              ],
                              onAnalyze: () {
                                _showUploadVideoPopup('rider');
                                trackEvent('navigate_to_rider_analytics');
                              },
                            ),
                          ),
                          // // Horse Analytics Card (commented out)
                          // Padding(
                          //   padding: const EdgeInsets.symmetric(horizontal: 16),
                          //   child: _buildAnalyticsCard(
                          //     title: 'Horse Analytics',
                          //     subtitle: 'Analyze your horse\'s performance',
                          //     icon: Icons.pets,
                          //     gradientColors: [
                          //       Colors.green,
                          //       Colors.green.shade600
                          //     ],
                          //     onAnalyze: () {
                          //       _showUploadVideoPopup('horse');
                          //       trackEvent('navigate_to_horse_analytics');
                          //     },
                          //   ),
                          // ),

                          SizedBox(height: 16),

                          // My Analytics Button (Common for both)
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 16),
                            child: Container(
                              width: double.infinity,
                              height: 50,
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: Colors.grey.shade200),
                                boxShadow: [
                                  BoxShadow(
                                    color: Colors.black.withOpacity(0.05),
                                    blurRadius: 10,
                                    offset: Offset(0, 4),
                                  ),
                                ],
                              ),
                              child: TextButton.icon(
                                onPressed: () {
                                  Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                      builder: (context) => MyAnalyticsScreen(),
                                    ),
                                  );
                                  trackEvent('navigate_to_my_analytics');
                                },
                                icon: Icon(Icons.arrow_forward,
                                    color: Colors.black87),
                                label: Text(
                                  'My Analytics',
                                  style: TextStyle(
                                    color: Colors.black87,
                                    fontSize: 16,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                            ),
                          ),

                          SizedBox(height: 24),

                          // Additional options
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 16),
                            child: Column(
                              children: [
                                _buildLearnMoreAccordion(
                                    'Learn more', Icons.info_outline),
                                SizedBox(height: 12),
                                _buildHowToFilmAccordion(
                                    'How to film?', Icons.help_outline),
                              ],
                            ),
                          ),

                          SizedBox(height: 24),
                        ],
                      ),
                    ),
                  ),
                ],
              ),

              // Loading overlay
              if (isUploading)
                Container(
                  color: Colors.white.withOpacity(0.9),
                  child: Center(
                    child: Container(
                      padding: EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: Colors.grey.shade200),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.1),
                            blurRadius: 20,
                            offset: Offset(0, 8),
                          ),
                        ],
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            width: 60,
                            height: 60,
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: [
                                  AppColors.purpleColor,
                                  AppColors.purpleColor.withOpacity(0.7),
                                ],
                              ),
                              borderRadius: BorderRadius.circular(30),
                            ),
                            child: Center(
                              child: CircularProgressIndicator(
                                valueColor:
                                    AlwaysStoppedAnimation<Color>(Colors.white),
                                strokeWidth: 3,
                              ),
                            ),
                          ),
                          SizedBox(height: 16),
                          Text(
                            'Analyzing Video...',
                            style: TextStyle(
                              color: Colors.black87,
                              fontSize: 18,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          SizedBox(height: 8),
                          Text(
                            'Please wait while we process your video',
                            style: TextStyle(
                              color: Colors.grey.shade600,
                              fontSize: 14,
                            ),
                            textAlign: TextAlign.center,
                          ),
                          SizedBox(height: 20),
                          // Skip button to check analytics
                          TextButton.icon(
                            onPressed: () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (context) => MyAnalyticsScreen(),
                                ),
                              );
                              trackEvent('skip_upload_wait');
                            },
                            icon: Icon(Icons.analytics_outlined,
                                color: AppColors.purpleColor),
                            label: Text(
                              "Don't wait! Skip and check analytics",
                              style: TextStyle(
                                color: AppColors.purpleColor,
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            style: TextButton.styleFrom(
                              padding: EdgeInsets.symmetric(
                                  horizontal: 20, vertical: 12),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                                side: BorderSide(
                                  color: AppColors.purpleColor,
                                  width: 1.5,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildAnalyticsCard({
    required String title,
    required String subtitle,
    required IconData icon,
    required List<Color> gradientColors,
    required VoidCallback onAnalyze,
  }) {
    return Container(
      height: 200,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: Stack(
          children: [
            // Background image (same as hero)
            Image.network(
              'https://storage.googleapis.com/zipzap_food/Generated%20Image%20October%2014%2C%202025%20-%204_12AM.png',
              width: double.infinity,
              height: double.infinity,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) {
                return Container(
                  color: Colors.grey[300],
                  child: Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.image_not_supported,
                            size: 30, color: Colors.grey),
                        SizedBox(height: 4),
                        Text('Image not available',
                            style: TextStyle(color: Colors.grey, fontSize: 12)),
                      ],
                    ),
                  ),
                );
              },
            ),

            // Overlay gradient
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.transparent,
                    Colors.black.withOpacity(0.7),
                  ],
                ),
              ),
            ),

            // Content overlay
            Positioned.fill(
              child: InkWell(
                onTap: isUploading ? null : onAnalyze,
                borderRadius: BorderRadius.circular(16),
                child: Padding(
                  padding: EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      // Title
                      Text(
                        title,
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      SizedBox(height: 4),

                      // Subtitle
                      Text(
                        subtitle,
                        style: TextStyle(
                          color: Colors.white.withOpacity(0.9),
                          fontSize: 12,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      SizedBox(height: 8),

                      // Analyze button
                      Container(
                        width: double.infinity,
                        height: 32,
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            colors: gradientColors,
                          ),
                          borderRadius: BorderRadius.circular(8),
                          boxShadow: [
                            BoxShadow(
                              color: gradientColors[0].withOpacity(0.3),
                              blurRadius: 4,
                              offset: Offset(0, 2),
                            ),
                          ],
                        ),
                        child: TextButton(
                          onPressed: isUploading ? null : onAnalyze,
                          style: TextButton.styleFrom(
                            padding: EdgeInsets.zero,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(8),
                            ),
                          ),
                          child: Text(
                            'Analyze Now!',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLearnMoreAccordion(String title, IconData icon) {
    return Column(
      children: [
        InkWell(
          onTap: () {
            setState(() {
              isLearnMoreExpanded = !isLearnMoreExpanded;
            });
            trackEvent('learn_more_clicked', additionalData: {
              'expanded': isLearnMoreExpanded,
            });
          },
          borderRadius: BorderRadius.circular(8),
          child: Container(
            padding: EdgeInsets.symmetric(vertical: 12, horizontal: 16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.grey.shade200),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.05),
                  blurRadius: 10,
                  offset: Offset(0, 4),
                ),
              ],
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(icon, size: 20, color: AppColors.purpleColor),
                    SizedBox(width: 12),
                    Text(
                      title,
                      style: TextStyle(
                        color: Colors.black87,
                        fontSize: 16,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
                Icon(
                  isLearnMoreExpanded
                      ? Icons.keyboard_arrow_up
                      : Icons.keyboard_arrow_down,
                  size: 20,
                  color: Colors.grey.shade600,
                ),
              ],
            ),
          ),
        ),
        AnimatedCrossFade(
          duration: Duration(milliseconds: 300),
          crossFadeState: isLearnMoreExpanded
              ? CrossFadeState.showSecond
              : CrossFadeState.showFirst,
          firstChild: SizedBox.shrink(),
          secondChild: Container(
            margin: EdgeInsets.only(top: 12),
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.grey.shade200),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.05),
                  blurRadius: 10,
                  offset: Offset(0, 4),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // What is AI Horse Analytics
                Text(
                  'What is AI Horse Analytics?',
                  style: TextStyle(
                    color: Colors.black87,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 8),
                Text(
                  'Our AI-powered video analytics system analyzes your riding sessions to provide detailed insights into your horse\'s performance, gait patterns, and training progress.',
                  style: TextStyle(
                    color: Colors.grey.shade700,
                    fontSize: 14,
                    height: 1.5,
                  ),
                ),
                SizedBox(height: 16),

                // Key Features
                Text(
                  'Key Features:',
                  style: TextStyle(
                    color: Colors.black87,
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 8),
                _buildFeatureItem('🎯 Gait Analysis',
                    'Detailed breakdown of walk, trot, canter, and gallop'),
                _buildFeatureItem('📊 Performance Metrics',
                    'Speed, stride length, and movement patterns'),
                _buildFeatureItem('🔍 Form Detection',
                    'Rider posture and horse body alignment'),
                _buildFeatureItem(
                    '📈 Progress Tracking', 'Compare sessions over time'),
                _buildFeatureItem('🎥 Video Highlights',
                    'Automatically generated key moments'),

                SizedBox(height: 16),

                // Pricing
                Text(
                  'Subscription Plans:',
                  style: TextStyle(
                    color: Colors.black87,
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 8),
                _buildPricingItem('Monthly', '₹ 500', 'Best for trying out'),
                _buildPricingItem('Quarterly', '₹ 1,350', 'Save 10%'),
                _buildPricingItem('Annual', '₹ 5,000', 'Save 17%'),

                SizedBox(height: 16),

                // Benefits
                Container(
                  padding: EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.purpleColor.withOpacity(0.08),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: AppColors.purpleColor.withOpacity(0.2),
                    ),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.star, color: AppColors.purpleColor, size: 20),
                      SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Get professional insights without expensive trainers',
                          style: TextStyle(
                            color: Colors.black87,
                            fontSize: 13,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildFeatureItem(String title, String description) {
    return Padding(
      padding: EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: TextStyle(color: Colors.black87, fontSize: 14)),
          SizedBox(width: 8),
          Expanded(
            child: Text(
              description,
              style: TextStyle(color: Colors.grey.shade700, fontSize: 13),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPricingItem(String plan, String price, String badge) {
    return Padding(
      padding: EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Text(
                plan,
                style: TextStyle(
                  color: Colors.black87,
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
              ),
              SizedBox(width: 8),
              Container(
                padding: EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: Colors.green.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  badge,
                  style: TextStyle(
                    color: Colors.green,
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          Text(
            price,
            style: TextStyle(
              color: AppColors.purpleColor,
              fontSize: 15,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHowToFilmAccordion(String title, IconData icon) {
    return Column(
      children: [
        InkWell(
          onTap: () {
            setState(() {
              isHowToFilmExpanded = !isHowToFilmExpanded;
            });
            trackEvent('how_to_film_clicked', additionalData: {
              'expanded': isHowToFilmExpanded,
            });
          },
          borderRadius: BorderRadius.circular(8),
          child: Container(
            padding: EdgeInsets.symmetric(vertical: 12, horizontal: 16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.grey.shade200),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.05),
                  blurRadius: 10,
                  offset: Offset(0, 4),
                ),
              ],
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(icon, size: 20, color: AppColors.purpleColor),
                    SizedBox(width: 12),
                    Text(
                      title,
                      style: TextStyle(
                        color: Colors.black87,
                        fontSize: 16,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
                Icon(
                  isHowToFilmExpanded
                      ? Icons.keyboard_arrow_up
                      : Icons.keyboard_arrow_down,
                  size: 20,
                  color: Colors.grey.shade600,
                ),
              ],
            ),
          ),
        ),
        AnimatedCrossFade(
          duration: Duration(milliseconds: 300),
          crossFadeState: isHowToFilmExpanded
              ? CrossFadeState.showSecond
              : CrossFadeState.showFirst,
          firstChild: SizedBox.shrink(),
          secondChild: Container(
            margin: EdgeInsets.only(top: 12),
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.grey.shade200),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.05),
                  blurRadius: 10,
                  offset: Offset(0, 4),
                ),
              ],
            ),
            child: Column(
              children: [
                // Important text header
                Text(
                  'Important',
                  style: TextStyle(
                    color: Colors.black87,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                  textAlign: TextAlign.center,
                ),
                SizedBox(height: 8),
                // Instructions text
                Text(
                  'To get the correct result, please place the camera in the center of the circle and rider around it',
                  style: TextStyle(
                    color: Colors.grey.shade700,
                    fontSize: 14,
                  ),
                  textAlign: TextAlign.center,
                ),
                SizedBox(height: 16),
                // Image
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Image.network(
                    'https://storage.googleapis.com/zipzap_food/get_more_info.png',
                    width: double.infinity,
                    height: 250,
                    fit: BoxFit.cover,
                    filterQuality: FilterQuality.high,
                    errorBuilder: (context, error, stackTrace) {
                      return Container(
                        height: 250,
                        color: Colors.grey.shade200,
                        child: Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.image_not_supported,
                                  size: 50, color: Colors.grey),
                              SizedBox(height: 8),
                              Text('Image not available',
                                  style: TextStyle(color: Colors.grey)),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
