import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/utils/analytics_mixin.dart';
import 'package:equios/feature/videoanalytics/repository/videoanalytics_repository.dart';
import 'package:equios/feature/videoanalytics/datasource/videoanalytics_datasource.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:video_player/video_player.dart';
import 'dart:convert';
import 'package:flutter_svg/svg.dart';

class MyAnalyticsScreen extends StatefulWidget {
  const MyAnalyticsScreen({super.key});

  @override
  State<MyAnalyticsScreen> createState() => _MyAnalyticsScreenState();
}

class _MyAnalyticsScreenState extends State<MyAnalyticsScreen>
    with AnalyticsMixin {
  List<dynamic> myAnalyticsList = [];
  bool isLoadingMyAnalytics = false;
  int? expandedAnalyticsIndex;
  VideoPlayerController? _videoController;
  bool isVideoFullScreen = false;
  int selectedViewTab = 0; // 0: Left, 1: Back, 2: Right

  @override
  void initState() {
    super.initState();
    initializeAnalytics('MyAnalytics');
    _loadMyAnalytics();
  }

  @override
  void dispose() {
    _videoController?.dispose();
    super.dispose();
  }

  Future<void> _loadMyAnalytics() async {
    setState(() {
      isLoadingMyAnalytics = true;
    });

    // Get user ID from preferences
    final userId = PreferenceUtils.getUserId();
    if (userId == null) {
      setState(() {
        isLoadingMyAnalytics = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Please login to view analytics')),
      );
      return;
    }

    final repo = VideoAnalyticsRepositoryImpl(
      videoAnalyticsRemoteDatasource: VideoAnalyticsRemoteDatasourceImpl(),
    );

    final result = await repo.getUserAnalytics(userId);

    setState(() {
      isLoadingMyAnalytics = false;
    });

    result.fold(
      (failure) {
        final errorMessage = failure is CustomException
            ? failure.message
            : 'Failed to load analytics';
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to load analytics: $errorMessage')),
        );
      },
      (data) {
        setState(() {
          myAnalyticsList = data;
        });
      },
    );
  }

  void _initializeVideoPlayer(String videoUrl) {
    _videoController?.dispose();
    _videoController = VideoPlayerController.networkUrl(Uri.parse(videoUrl))
      ..initialize().then((_) {
        setState(() {});
      });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF8F9FA),
      body: Stack(
        children: [
          CustomScrollView(
            slivers: [
              SliverAppBar(
                expandedHeight: 100,
                floating: false,
                pinned: true,
                backgroundColor: Colors.white,
                elevation: 0,
                leading: Container(
                  margin: EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.grey.shade200),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.05),
                        blurRadius: 10,
                        offset: Offset(0, 2),
                      ),
                    ],
                  ),
                  child: IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: Icon(Icons.arrow_back_ios_new,
                        color: Colors.black87, size: 18),
                    padding: EdgeInsets.zero,
                  ),
                ),
                flexibleSpace: FlexibleSpaceBar(
                  title: Text(
                    'My Analytics',
                    style: AppTextStyles.eventText.copyWith(
                      fontSize: 18,
                      color: Colors.black87,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  centerTitle: true,
                  background: Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                        colors: [
                          Colors.white,
                          Colors.grey.shade50,
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              SliverFillRemaining(
                child: isLoadingMyAnalytics
                    ? _buildLoadingState()
                    : myAnalyticsList.isEmpty
                        ? _buildEmptyState()
                        : _buildAnalyticsList(),
              ),
            ],
          ),
          // Fullscreen Video Overlay
          if (isVideoFullScreen && _videoController != null)
            _buildFullScreenVideo(),
        ],
      ),
    );
  }

  Widget _buildFullScreenVideo() {
    return Container(
      color: Colors.black,
      child: Stack(
        children: [
          // Video Player in fullscreen
          Center(
            child: _videoController!.value.isInitialized
                ? AspectRatio(
                    aspectRatio: _videoController!.value.aspectRatio,
                    child: VideoPlayer(_videoController!),
                  )
                : CircularProgressIndicator(
                    color: Colors.white,
                  ),
          ),
          // Close button
          Positioned(
            top: 50,
            right: 20,
            child: Container(
              decoration: BoxDecoration(
                color: Colors.black.withOpacity(0.7),
                borderRadius: BorderRadius.circular(12),
              ),
              child: IconButton(
                icon: Icon(
                  Icons.close,
                  color: Colors.white,
                  size: 30,
                ),
                onPressed: () {
                  setState(() {
                    isVideoFullScreen = false;
                  });
                },
              ),
            ),
          ),
          // Play/Pause button overlay
          Center(
            child: GestureDetector(
              onTap: () {
                setState(() {
                  _videoController!.value.isPlaying
                      ? _videoController!.pause()
                      : _videoController!.play();
                });
              },
              child: Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  color: Colors.black.withOpacity(0.5),
                  borderRadius: BorderRadius.circular(40),
                ),
                child: Icon(
                  _videoController!.value.isPlaying
                      ? Icons.pause
                      : Icons.play_arrow,
                  color: Colors.white,
                  size: 50,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLoadingState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  AppColors.purpleColor,
                  AppColors.purpleColor.withOpacity(0.6),
                ],
              ),
              borderRadius: BorderRadius.circular(40),
              boxShadow: [
                BoxShadow(
                  color: AppColors.purpleColor.withOpacity(0.2),
                  blurRadius: 20,
                  offset: Offset(0, 8),
                ),
              ],
            ),
            child: Center(
              child: SizedBox(
                width: 40,
                height: 40,
                child: CircularProgressIndicator(
                  valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                  strokeWidth: 3,
                ),
              ),
            ),
          ),
          SizedBox(height: 32),
          Text(
            'Loading your analytics...',
            style: AppTextStyles.secondaryText.copyWith(
              fontSize: 18,
              color: Colors.black87,
              fontWeight: FontWeight.w500,
            ),
          ),
          SizedBox(height: 12),
          Text(
            'Analyzing your performance data',
            style: AppTextStyles.secondaryText.copyWith(
              fontSize: 14,
              color: Colors.grey.shade600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 140,
              height: 140,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    AppColors.purpleColor.withOpacity(0.1),
                    AppColors.purpleColor.withOpacity(0.05),
                  ],
                ),
                borderRadius: BorderRadius.circular(70),
                border: Border.all(
                  color: AppColors.purpleColor.withOpacity(0.2),
                  width: 2,
                ),
              ),
              child: Icon(
                Icons.analytics_outlined,
                size: 70,
                color: AppColors.purpleColor,
              ),
            ),
            SizedBox(height: 40),
            Text(
              'No Analytics Found',
              style: AppTextStyles.eventText.copyWith(
                fontSize: 28,
                color: Colors.black87,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 16),
            Text(
              'You haven\'t analyzed any videos yet.\nUpload a video to get started with AI-powered analytics.',
              style: AppTextStyles.secondaryText.copyWith(
                fontSize: 16,
                color: Colors.grey.shade600,
                height: 1.5,
              ),
              textAlign: TextAlign.center,
            ),
            SizedBox(height: 40),
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    AppColors.purpleColor,
                    AppColors.purpleColor.withOpacity(0.8),
                  ],
                ),
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.purpleColor.withOpacity(0.3),
                    blurRadius: 20,
                    offset: Offset(0, 8),
                  ),
                ],
              ),
              child: ElevatedButton.icon(
                onPressed: () => Navigator.pop(context),
                icon: Icon(Icons.video_call, size: 24),
                label: Text(
                  'Start Analysis',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.transparent,
                  shadowColor: Colors.transparent,
                  padding: EdgeInsets.symmetric(horizontal: 40, vertical: 20),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAnalyticsList() {
    return Column(
      children: [
        Container(
          width: double.infinity,
          margin: EdgeInsets.all(12),
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Colors.white,
                Colors.grey.shade50,
              ],
            ),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: AppColors.purpleColor.withOpacity(0.15),
              width: 1,
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.05),
                blurRadius: 15,
                offset: Offset(0, 4),
              ),
            ],
          ),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      AppColors.purpleColor,
                      AppColors.purpleColor.withOpacity(0.7),
                    ],
                  ),
                  borderRadius: BorderRadius.circular(10),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.purpleColor.withOpacity(0.3),
                      blurRadius: 8,
                      offset: Offset(0, 3),
                    ),
                  ],
                ),
                child: Icon(
                  Icons.analytics,
                  color: Colors.white,
                  size: 22,
                ),
              ),
              SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Your Analytics History',
                      style: AppTextStyles.eventText.copyWith(
                        fontSize: 16,
                        color: Colors.black87,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    SizedBox(height: 4),
                    Container(
                      padding:
                          EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.purpleColor.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: AppColors.purpleColor.withOpacity(0.2),
                        ),
                      ),
                      child: Text(
                        '${myAnalyticsList.length} analysis${myAnalyticsList.length == 1 ? '' : 'es'} completed',
                        style: AppTextStyles.secondaryText.copyWith(
                          fontSize: 12,
                          color: AppColors.purpleColor,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),

        // Analytics list
        Expanded(
          child: RefreshIndicator(
            onRefresh: _loadMyAnalytics,
            color: AppColors.purpleColor,
            backgroundColor: Colors.white,
            child: ListView.builder(
              padding: EdgeInsets.symmetric(horizontal: 12),
              itemCount: myAnalyticsList.length,
              itemBuilder: (context, index) {
                final analytics = myAnalyticsList[index];
                return _buildAnalyticsCard(analytics, index);
              },
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildAnalyticsCard(Map<String, dynamic> analytics, int index) {
    final bool isExpanded = expandedAnalyticsIndex == index;
    final String videoUrl = analytics['video_url'] ?? '';
    final String createdAt = analytics['created_at'] ?? '';

    // Parse the AI response
    Map<String, dynamic>? aiResponse;
    try {
      // Try to parse as single-encoded JSON first
      if (analytics['ai_response'] is String) {
        try {
          // First attempt: parse as single JSON
          String sanitizedJson = _sanitizeJsonString(analytics['ai_response']);
          aiResponse = jsonDecode(sanitizedJson);
        } catch (e) {
          // Second attempt: parse as double-encoded JSON
          try {
            String sanitizedJson =
                _sanitizeJsonString(analytics['ai_response']);
            final decodedString = jsonDecode(sanitizedJson);
            aiResponse = jsonDecode(decodedString);
          } catch (e2) {
            // Failed to parse, aiResponse remains null
          }
        }
      } else {
        // If it's already a Map, use it directly
        aiResponse = analytics['ai_response'] as Map<String, dynamic>?;
      }
    } catch (e) {
      // Error parsing, aiResponse remains null
    }

    return AnimatedContainer(
      duration: Duration(milliseconds: 300),
      margin: EdgeInsets.only(bottom: 14),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: isExpanded
              ? [
                  Color(0xFFF6F6F6),
                  Color(0xFFF6F6F6),
                ]
              : [
                  Colors.white,
                  Colors.grey.shade50,
                ],
        ),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isExpanded
              ? AppColors.purpleColor.withOpacity(0.3)
              : Colors.grey.shade200,
          width: isExpanded ? 2 : 1,
        ),
        boxShadow: [
          BoxShadow(
            color: isExpanded
                ? AppColors.purpleColor.withOpacity(0.1)
                : Colors.black.withOpacity(0.05),
            blurRadius: isExpanded ? 15 : 10,
            offset: Offset(0, isExpanded ? 6 : 3),
          ),
        ],
      ),
      child: Column(
        children: [
          // Header
          Container(
            padding: EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Type tag and expand button on same line
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    // Type tag
                    Container(
                      padding:
                          EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          colors: [
                            analytics['type'] == 'horse'
                                ? Colors.green
                                : AppColors.purpleColor,
                            analytics['type'] == 'horse'
                                ? Colors.green.withOpacity(0.8)
                                : AppColors.purpleColor.withOpacity(0.8),
                          ],
                        ),
                        borderRadius: BorderRadius.circular(12),
                        boxShadow: [
                          BoxShadow(
                            color: (analytics['type'] == 'horse'
                                    ? Colors.green
                                    : AppColors.purpleColor)
                                .withOpacity(0.3),
                            blurRadius: 4,
                            offset: Offset(0, 2),
                          ),
                        ],
                      ),
                      child: Text(
                        analytics['type'] == 'horse' ? 'Horse' : 'Rider',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    // Expand/Collapse button inline
                    GestureDetector(
                      onTap: () {
                        setState(() {
                          if (isExpanded) {
                            expandedAnalyticsIndex = null;
                            _videoController?.dispose();
                            _videoController = null;
                          } else {
                            expandedAnalyticsIndex = index;
                            _initializeVideoPlayer(videoUrl);
                          }
                        });
                      },
                      child: Container(
                        padding:
                            EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            colors: isExpanded
                                ? [
                                    AppColors.purpleColor.withOpacity(0.15),
                                    AppColors.purpleColor.withOpacity(0.08),
                                  ]
                                : [
                                    AppColors.purpleColor.withOpacity(0.1),
                                    AppColors.purpleColor.withOpacity(0.05),
                                  ],
                          ),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: isExpanded
                                ? AppColors.purpleColor.withOpacity(0.5)
                                : AppColors.purpleColor.withOpacity(0.3),
                            width: 1.5,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: AppColors.purpleColor.withOpacity(0.15),
                              blurRadius: 4,
                              offset: Offset(0, 2),
                            ),
                          ],
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              isExpanded ? 'Collapse' : 'View Details',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: AppColors.purpleColor,
                              ),
                            ),
                            SizedBox(width: 6),
                            AnimatedRotation(
                              turns: isExpanded ? 0.5 : 0,
                              duration: Duration(milliseconds: 300),
                              curve: Curves.easeInOut,
                              child: Icon(
                                Icons.keyboard_arrow_down,
                                color: AppColors.purpleColor,
                                size: 22,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                SizedBox(height: 12),
                // Content
                Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Analysis #${analytics['id']}',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              color: Colors.black87,
                            ),
                          ),
                          SizedBox(height: 4),
                          Row(
                            children: [
                              Icon(
                                Icons.access_time,
                                size: 14,
                                color: Colors.grey.shade600,
                              ),
                              SizedBox(width: 4),
                              Flexible(
                                child: Text(
                                  _formatDate(createdAt),
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: Colors.grey.shade700,
                                  ),
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                            ],
                          ),
                          SizedBox(height: 8),
                          Container(
                            padding: EdgeInsets.symmetric(
                                horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: [
                                  Colors.green,
                                  Colors.green.withOpacity(0.8),
                                ],
                              ),
                              borderRadius: BorderRadius.circular(16),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.green.withOpacity(0.3),
                                  blurRadius: 6,
                                  offset: Offset(0, 2),
                                ),
                              ],
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  Icons.check_circle,
                                  size: 14,
                                  color: Colors.white,
                                ),
                                SizedBox(width: 4),
                                Text(
                                  'Completed',
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: Colors.white,
                                    fontWeight: FontWeight.w600,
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
              ],
            ),
          ),
          // Expanded content
          if (isExpanded) ...[
            Divider(
              height: 1,
              thickness: 1,
              color: Colors.grey.shade300,
              indent: 16,
              endIndent: 16,
            ),
            AnimatedPadding(
              duration: Duration(milliseconds: 300),
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Video Player
                  if (_videoController != null &&
                      _videoController!.value.isInitialized) ...[
                    Container(
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(16),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.1),
                            blurRadius: 20,
                            offset: Offset(0, 8),
                          ),
                        ],
                      ),
                      clipBehavior: Clip.hardEdge,
                      child: AspectRatio(
                        aspectRatio: _videoController!.value.aspectRatio,
                        child: Stack(
                          alignment: Alignment.center,
                          children: [
                            VideoPlayer(_videoController!),
                            Container(
                              decoration: BoxDecoration(
                                gradient: RadialGradient(
                                  colors: [
                                    Colors.black.withOpacity(0.2),
                                    Colors.transparent,
                                  ],
                                ),
                              ),
                            ),
                            // Play/Pause button
                            Container(
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(0.2),
                                borderRadius: BorderRadius.circular(50),
                              ),
                              child: IconButton(
                                icon: Icon(
                                  _videoController!.value.isPlaying
                                      ? Icons.pause_circle_filled
                                      : Icons.play_circle_filled,
                                  size: 80,
                                  color: Colors.white.withOpacity(0.95),
                                ),
                                onPressed: () {
                                  setState(() {
                                    _videoController!.value.isPlaying
                                        ? _videoController!.pause()
                                        : _videoController!.play();
                                  });
                                },
                              ),
                            ),
                            // Fullscreen toggle button
                            Positioned(
                              top: 12,
                              right: 12,
                              child: Container(
                                decoration: BoxDecoration(
                                  color: Colors.black.withOpacity(0.6),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: IconButton(
                                  icon: Icon(
                                    isVideoFullScreen
                                        ? Icons.fullscreen_exit
                                        : Icons.fullscreen,
                                    color: Colors.white,
                                    size: 24,
                                  ),
                                  onPressed: () {
                                    setState(() {
                                      isVideoFullScreen = !isVideoFullScreen;
                                    });
                                  },
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    SizedBox(height: 24),
                  ] else ...[
                    Container(
                      height: 220,
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          colors: [
                            Colors.grey.shade50,
                            Colors.white,
                          ],
                        ),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: AppColors.purpleColor.withOpacity(0.15),
                        ),
                      ),
                      child: Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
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
                                child: SizedBox(
                                  width: 30,
                                  height: 30,
                                  child: CircularProgressIndicator(
                                    valueColor: AlwaysStoppedAnimation<Color>(
                                        Colors.white),
                                    strokeWidth: 3,
                                  ),
                                ),
                              ),
                            ),
                            SizedBox(height: 16),
                            Text(
                              'Loading video...',
                              style: TextStyle(
                                color: Colors.black87,
                                fontSize: 16,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                            SizedBox(height: 8),
                            Text(
                              'Preparing your analysis video',
                              style: TextStyle(
                                color: Colors.grey.shade600,
                                fontSize: 14,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    SizedBox(height: 24),
                  ],

                  // Analysis Results
                  if (aiResponse != null) ...[
                    Container(
                      padding:
                          EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          colors: [
                            AppColors.purpleColor.withOpacity(0.05),
                            AppColors.purpleColor.withOpacity(0.02),
                          ],
                        ),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: AppColors.purpleColor.withOpacity(0.15),
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 32,
                            height: 32,
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: [
                                  AppColors.purpleColor,
                                  AppColors.purpleColor.withOpacity(0.7),
                                ],
                              ),
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: Icon(
                              Icons.analytics,
                              color: Colors.white,
                              size: 18,
                            ),
                          ),
                          SizedBox(width: 12),
                          Text(
                            'Analysis Results',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              color: Colors.black87,
                            ),
                          ),
                        ],
                      ),
                    ),
                    SizedBox(height: 14),
                    _buildParsedAnalysisResults(aiResponse),

                    // AI Response Text (if available) - Summary below Analysis Results
                    if (aiResponse.containsKey('ai_response') &&
                        aiResponse['ai_response'] is String) ...[
                      SizedBox(height: 24),
                      _buildAIResponseText(aiResponse['ai_response'] as String),
                    ],
                  ] else ...[
                    Container(
                      padding: EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          colors: [
                            Colors.orange.withOpacity(0.05),
                            Colors.orange.withOpacity(0.02),
                          ],
                        ),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: Colors.orange.withOpacity(0.2),
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: [
                                  Colors.orange,
                                  Colors.orange.withOpacity(0.7),
                                ],
                              ),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Icon(
                              Icons.warning,
                              color: Colors.white,
                              size: 24,
                            ),
                          ),
                          SizedBox(width: 16),
                          Expanded(
                            child: Text(
                              'Unable to parse analysis results',
                              style: TextStyle(
                                color: Colors.orange,
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildHorseAnalysisResults(Map<String, dynamic> aiResponse) {
    List<Widget> resultWidgets = [];

    // View Type Section
    if (aiResponse.containsKey('view_type')) {
      resultWidgets.add(
        Container(
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                Colors.green.withOpacity(0.1),
                Colors.green.withOpacity(0.05),
              ],
            ),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: Colors.green.withOpacity(0.3),
            ),
          ),
          child: Row(
            children: [
              Icon(Icons.pets, color: Colors.green, size: 24),
              SizedBox(width: 12),
              Text(
                'View: ${aiResponse['view_type']}',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: Colors.black87,
                ),
              ),
            ],
          ),
        ),
      );
      resultWidgets.add(SizedBox(height: 16));
    }

    // Gait Summary Section
    if (aiResponse.containsKey('gait_summary')) {
      final gaitSummary = aiResponse['gait_summary'] as Map<String, dynamic>;
      resultWidgets.add(
        Container(
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                Colors.blue.withOpacity(0.1),
                Colors.blue.withOpacity(0.05),
              ],
            ),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: Colors.blue.withOpacity(0.3),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(Icons.analytics, color: Colors.blue, size: 20),
                  SizedBox(width: 8),
                  Text(
                    'Gait Summary',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.black87,
                    ),
                  ),
                ],
              ),
              SizedBox(height: 12),
              _buildHorseMetricRow('Detection Rate',
                  '${(gaitSummary['detection_rate'] * 100).toStringAsFixed(1)}%'),
              _buildHorseMetricRow('Average Confidence',
                  gaitSummary['average_confidence'].toStringAsFixed(2)),
              _buildHorseMetricRow('Total Detections',
                  gaitSummary['total_detections'].toString()),
              _buildHorseMetricRow('Analysis Quality',
                  gaitSummary['analysis_quality'].toString()),
            ],
          ),
        ),
      );
      resultWidgets.add(SizedBox(height: 16));
    }

    // Horse Analysis Section
    if (aiResponse.containsKey('horse_analysis')) {
      final horseAnalysis =
          aiResponse['horse_analysis'] as Map<String, dynamic>;
      resultWidgets.add(
        Container(
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                Colors.purple.withOpacity(0.1),
                Colors.purple.withOpacity(0.05),
              ],
            ),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: Colors.purple.withOpacity(0.3),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(Icons.science, color: Colors.purple, size: 20),
                  SizedBox(width: 8),
                  Text(
                    'Detection Method',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.black87,
                    ),
                  ),
                ],
              ),
              SizedBox(height: 12),
              _buildHorseMetricRow('Detection Method',
                  horseAnalysis['detection_method']?.toString() ?? 'N/A'),
              _buildHorseMetricRow('Pose Estimation',
                  horseAnalysis['pose_estimation']?.toString() ?? 'N/A'),
              _buildHorseMetricRow('Gait Analysis',
                  horseAnalysis['gait_analysis']?.toString() ?? 'N/A'),
              _buildHorseMetricRow('Detection Rate',
                  horseAnalysis['detection_rate']?.toString() ?? 'N/A'),
              _buildHorseMetricRow('Average Confidence',
                  horseAnalysis['average_confidence']?.toString() ?? 'N/A'),
            ],
          ),
        ),
      );
      resultWidgets.add(SizedBox(height: 16));
    }

    // Technical Requirements
    if (aiResponse.containsKey('technical_requirements')) {
      final techReq =
          aiResponse['technical_requirements'] as Map<String, dynamic>;
      resultWidgets.add(
        Container(
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                Colors.orange.withOpacity(0.1),
                Colors.orange.withOpacity(0.05),
              ],
            ),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: Colors.orange.withOpacity(0.3),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(Icons.info_outline, color: Colors.orange, size: 20),
                  SizedBox(width: 8),
                  Text(
                    'Technical Information',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.black87,
                    ),
                  ),
                ],
              ),
              SizedBox(height: 12),
              _buildHorseMetricRow('Current Method',
                  techReq['current_method']?.toString() ?? 'N/A'),
              _buildHorseMetricRow('Recommended Method',
                  techReq['recommended_method']?.toString() ?? 'N/A'),
            ],
          ),
        ),
      );
      resultWidgets.add(SizedBox(height: 16));
    }

    // Recommendation
    if (aiResponse.containsKey('recommendation')) {
      resultWidgets.add(
        Container(
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                Colors.teal.withOpacity(0.1),
                Colors.teal.withOpacity(0.05),
              ],
            ),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: Colors.teal.withOpacity(0.3),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(Icons.recommend, color: Colors.teal, size: 20),
                  SizedBox(width: 8),
                  Text(
                    'Recommendation',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.black87,
                    ),
                  ),
                ],
              ),
              SizedBox(height: 12),
              Text(
                aiResponse['recommendation']?.toString() ?? '',
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey.shade800,
                  height: 1.5,
                ),
              ),
            ],
          ),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: resultWidgets,
    );
  }

  Widget _buildHorseMetricRow(String label, String value) {
    return Padding(
      padding: EdgeInsets.only(bottom: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: TextStyle(
              fontSize: 14,
              color: Colors.grey.shade700,
              fontWeight: FontWeight.w500,
            ),
          ),
          SizedBox(height: 4),
          Text(
            value,
            style: TextStyle(
              fontSize: 14,
              color: Colors.black87,
              fontWeight: FontWeight.bold,
            ),
            maxLines: 3,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  Widget _buildParsedAnalysisResults(Map<String, dynamic> aiResponse) {
    // Check if this is horse analysis (different structure)
    if (aiResponse.containsKey('analysis_type') &&
        aiResponse['analysis_type'] == 'horse_only') {
      return _buildHorseAnalysisResults(aiResponse);
    }

    // Original rider analysis structure with tabs and SVG views
    return _buildRiderAnalysisWithTabs(aiResponse);
  }

  Widget _buildRiderAnalysisWithTabs(Map<String, dynamic> aiResponse) {
    final bool hasLeft = aiResponse.containsKey('left');
    final bool hasBack = aiResponse.containsKey('back');
    final bool hasRight = aiResponse.containsKey('right');

    // Determine valid tab
    int currentTab = selectedViewTab;
    if (currentTab == 0 && !hasLeft) {
      currentTab = hasBack ? 1 : (hasRight ? 2 : 0);
    } else if (currentTab == 1 && !hasBack) {
      currentTab = hasLeft ? 0 : (hasRight ? 2 : 0);
    } else if (currentTab == 2 && !hasRight) {
      currentTab = hasLeft ? 0 : (hasBack ? 1 : 0);
    }

    // Update state if needed (only once, asynchronously)
    if (currentTab != selectedViewTab) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) {
          setState(() {
            selectedViewTab = currentTab;
          });
        }
      });
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        // Tab selector
        Container(
          margin: EdgeInsets.only(bottom: 16),
          padding: EdgeInsets.all(1),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(30),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              if (hasLeft) _buildViewTab('Left', 0, Colors.blue),
              if (hasBack) _buildViewTab('Back', 1, AppColors.purpleColor),
              if (hasRight) _buildViewTab('Right', 2, Colors.green),
            ],
          ),
        ),

        // Content based on selected tab
        _buildViewContent(aiResponse, currentTab),

        // Progress bar at bottom
        // SizedBox(height: 20),
        // _buildProgressBar(aiResponse),
        // SizedBox(height: 20),
      ],
    );
  }

  Widget _buildViewTab(String label, int index, Color color) {
    final isSelected = selectedViewTab == index;
    return GestureDetector(
      onTap: () {
        setState(() {
          selectedViewTab = index;
        });
      },
      child: Container(
        padding: EdgeInsets.symmetric(horizontal: 30, vertical: 12),
        decoration: BoxDecoration(
          color: isSelected ? Colors.black : Colors.transparent,
          borderRadius: BorderRadius.circular(26),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: color.withOpacity(0.2),
                    blurRadius: 8,
                    offset: Offset(0, 2),
                  ),
                ]
              : null,
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 16,
            fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
            color: isSelected ? Colors.white : Colors.grey.shade600,
          ),
        ),
      ),
    );
  }

  Widget _buildViewContent(Map<String, dynamic> aiResponse, int viewIndex) {
    String viewKey = '';
    String svgPath = '';

    switch (viewIndex) {
      case 0:
        viewKey = 'left';
        svgPath = 'assets/video_analysis/left.svg';
        break;
      case 1:
        viewKey = 'back';
        svgPath = 'assets/video_analysis/center.svg';
        break;
      case 2:
        viewKey = 'right';
        svgPath = 'assets/video_analysis/right.svg';
        break;
    }

    if (!aiResponse.containsKey(viewKey)) {
      return Center(
        child: Text(
          'No $viewKey view data available',
          style: TextStyle(color: Colors.grey),
        ),
      );
    }

    final viewData = aiResponse[viewKey] as Map<String, dynamic>;
    final metrics = <String, Map<String, dynamic>>{};

    viewData.forEach((key, value) {
      if (value is Map<String, dynamic>) {
        metrics[key] = value;
      }
    });

    return SingleChildScrollView(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            height: 410,
            width: double.infinity,
            child: Stack(
              children: [
                Center(
                  child: Builder(
                    builder: (context) {
                      try {
                        return SvgPicture.asset(
                          svgPath,
                          placeholderBuilder: (context) => SizedBox(
                            height: 400,
                            child: Center(
                              child: CircularProgressIndicator(),
                            ),
                          ),
                          semanticsLabel: 'Body posture figure',
                        );
                      } catch (e) {
                        return Container(
                          height: 400,
                          child: Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.error_outline,
                                    size: 48, color: Colors.grey),
                                SizedBox(height: 8),
                                Text(
                                  'SVG not found',
                                  style: TextStyle(color: Colors.grey),
                                ),
                                SizedBox(height: 4),
                                Text(
                                  svgPath,
                                  style: TextStyle(
                                    color: Colors.grey,
                                    fontSize: 12,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      }
                    },
                  ),
                ),
                // Left side cards with specific positioning
                ..._buildPositionedLeftCards(metrics, viewIndex),

                // Right side cards with specific positioning
                ..._buildPositionedRightCards(metrics, viewIndex),
                // ..._buildMeasurementCards(metrics, viewIndex),
              ],
            ),
          ),
        ],
      ),
    );
  }

  List<Widget> _buildMeasurementCards(
      Map<String, dynamic> metrics, int viewIndex) {
    List<Widget> widgets = [];
    final metricList = metrics.entries.toList();

    if (metricList.isEmpty) return widgets;

    final int leftCount = (metricList.length / 2).ceil();
    final leftMetrics = metricList.sublist(0, leftCount);
    final rightMetrics = metricList.sublist(leftCount);

    widgets.add(
      Align(
        alignment: Alignment.centerLeft,
        child: FractionallySizedBox(
          widthFactor: 0.40,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: leftMetrics
                .map((entry) => Padding(
                      padding: const EdgeInsets.symmetric(vertical: 5),
                      child: _buildCompactMetricCard(entry.key, entry.value),
                    ))
                .toList(),
          ),
        ),
      ),
    );

    widgets.add(
      Align(
        alignment: Alignment.centerRight,
        child: FractionallySizedBox(
          widthFactor: 0.40,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: rightMetrics
                .map((entry) => Padding(
                      padding: const EdgeInsets.symmetric(vertical: 5),
                      child: _buildCompactMetricCard(entry.key, entry.value),
                    ))
                .toList(),
          ),
        ),
      ),
    );

    return widgets;
  }

  List<Widget> _buildPositionedLeftCards(
      Map<String, dynamic> metrics, int viewIndex) {
    final list = metrics.entries.toList();
    List<MapEntry<String, dynamic>> leftSide;

    if (viewIndex == 0) {
      // Left view: place "Upper arm" and "Forearm" on the left
      leftSide = list.where((e) {
        final name =
            e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
        return name.contains('upperarm') ||
            name.contains('forearm') ||
            name == 'upperarm' ||
            name == 'forearm';
      }).toList();

      if (leftSide.isEmpty) {
        final count = (list.length / 2).ceil();
        leftSide = list.sublist(0, count);
      }
    } else if (viewIndex == 1) {
      // Back view: place "Shoulder Drop", "Elbow Drop", "Knee Drop" on the left
      leftSide = list.where((e) {
        final name =
            e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
        return (name.contains('shoulder') && name.contains('drop')) ||
            (name.contains('elbow') && name.contains('drop')) ||
            (name.contains('knee') && name.contains('drop')) ||
            name == 'shoulderdrop' ||
            name == 'elbowdrop' ||
            name == 'kneedrop';
      }).toList();

      if (leftSide.isEmpty) {
        final count = (list.length / 2).ceil();
        leftSide = list.sublist(0, count);
      }
    } else if (viewIndex == 2) {
      // Right view: place "Head", "Upper body", "Lower leg" on the left
      leftSide = list.where((e) {
        final name =
            e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
        return name.contains('head') ||
            name.contains('upperbody') ||
            name.contains('lowerleg') ||
            name == 'head' ||
            name == 'upperbody' ||
            name == 'lowerleg';
      }).toList();

      if (leftSide.isEmpty) {
        final count = (list.length / 2).ceil();
        leftSide = list.sublist(0, count);
      }
    } else {
      final count = (list.length / 2).ceil();
      leftSide = list.sublist(0, count);
    }

    // Sort by vertical position for proper ordering
    leftSide.sort((a, b) {
      final posA = _getVerticalPosition(a.key, viewIndex, true);
      final posB = _getVerticalPosition(b.key, viewIndex, true);
      return posA.compareTo(posB);
    });

    // Distribute evenly if using default positions
    return leftSide.asMap().entries.map((entry) {
      final index = entry.key;
      final e = entry.value;
      final top = _getVerticalPosition(e.key, viewIndex, true);

      // If position is default (100.0), distribute evenly starting from 70
      final finalTop = (top == 100.0 && leftSide.length > 1)
          ? 70.0 + (index * (340.0 / (leftSide.length - 1))).clamp(70.0, 340.0)
          : top;

      return Positioned(
        left: 8,
        top: finalTop,
        child: SizedBox(
          width: 100,
          child: _buildCompactMetricCard(e.key, e.value),
        ),
      );
    }).toList();
  }

  List<Widget> _buildPositionedRightCards(
      Map<String, dynamic> metrics, int viewIndex) {
    final list = metrics.entries.toList();
    List<MapEntry<String, dynamic>> rightSide;

    if (viewIndex == 0) {
      final leftSideKeys = list
          .where((e) {
            final name =
                e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
            return name.contains('upperarm') ||
                name.contains('forearm') ||
                name == 'upperarm' ||
                name == 'forearm';
          })
          .map((e) => e.key)
          .toSet();

      rightSide = list.where((e) => !leftSideKeys.contains(e.key)).toList();

      if (rightSide.isEmpty) {
        final count = (list.length / 2).ceil();
        rightSide = list.sublist(count);
      }
    } else if (viewIndex == 1) {
      // Back view: place "Head Tilt", "Upper body Tilt", "Hip Drop", "Ankle Drop" on the right
      final leftSideKeys = list
          .where((e) {
            final name =
                e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
            return (name.contains('shoulder') && name.contains('drop')) ||
                (name.contains('elbow') && name.contains('drop')) ||
                (name.contains('knee') && name.contains('drop')) ||
                name == 'shoulderdrop' ||
                name == 'elbowdrop' ||
                name == 'kneedrop';
          })
          .map((e) => e.key)
          .toSet();

      rightSide = list.where((e) => !leftSideKeys.contains(e.key)).toList();

      if (rightSide.isEmpty) {
        final count = (list.length / 2).ceil();
        rightSide = list.sublist(count);
      }
    } else if (viewIndex == 2) {
      // Right view: place "Upper arm" and "Forearm" on the right
      final leftSideKeys = list
          .where((e) {
            final name =
                e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
            return name.contains('head') ||
                name.contains('upperbody') ||
                name.contains('lowerleg') ||
                name == 'head' ||
                name == 'upperbody' ||
                name == 'lowerleg';
          })
          .map((e) => e.key)
          .toSet();

      rightSide = list.where((e) => !leftSideKeys.contains(e.key)).toList();

      if (rightSide.isEmpty) {
        final count = (list.length / 2).ceil();
        rightSide = list.sublist(count);
      }
    } else {
      final count = (list.length / 2).ceil();
      rightSide = list.sublist(count);
    }

    // Sort by vertical position for proper ordering
    rightSide.sort((a, b) {
      final posA = _getVerticalPosition(a.key, viewIndex, false);
      final posB = _getVerticalPosition(b.key, viewIndex, false);
      return posA.compareTo(posB);
    });

    // Distribute evenly if using default positions
    return rightSide.asMap().entries.map((entry) {
      final index = entry.key;
      final e = entry.value;
      final top = _getVerticalPosition(e.key, viewIndex, false);

      // If position is default (100.0), distribute evenly starting from 30
      final finalTop = (top == 100.0 && rightSide.length > 1)
          ? 30.0 + (index * (320.0 / (rightSide.length - 1))).clamp(30.0, 320.0)
          : top;

      return Positioned(
        right: 8,
        top: finalTop,
        child: SizedBox(
          width: 100,
          child: _buildCompactMetricCard(e.key, e.value),
        ),
      );
    }).toList();
  }

  double _getVerticalPosition(String metricName, int viewIndex, bool isLeft) {
    final name =
        metricName.toLowerCase().replaceAll(' ', '').replaceAll('_', '');

    if (viewIndex == 0) {
      // Left view positioning - align with skeleton body parts
      if (isLeft) {
        // Left side: Upper arm at top, Forearm below
        if (name.contains('upperarm')) {
          return 70.0; // Upper arm position (shoulder/upper arm area)
        } else if (name.contains('forearm')) {
          return 180.0; // Forearm position (elbow/forearm area)
        }
      } else {
        // Right side: Head at top, Upper body in middle, Lower leg at bottom
        if (name.contains('head')) {
          return 30.0; // Head position (top of skeleton)
        } else if (name.contains('upperbody')) {
          return 140.0; // Upper body position (torso area)
        } else if (name.contains('lowerleg')) {
          return 320.0; // Lower leg position (ankle/lower leg area)
        }
      }
    } else if (viewIndex == 1) {
      // Back view positioning - align with skeleton body parts
      if (isLeft) {
        // Left side: Shoulder Drop, Elbow Drop, Knee Drop
        if (name.contains('shoulder') && name.contains('drop')) {
          return 60.0; // Shoulder Drop position (shoulder area)
        } else if (name.contains('elbow') && name.contains('drop')) {
          return 150.0; // Elbow Drop position (elbow area)
        } else if (name.contains('knee') && name.contains('drop')) {
          return 280.0; // Knee Drop position (knee area)
        }
      } else {
        // Right side: Head Tilt, Upper body Tilt, Hip Drop, Ankle Drop
        if (name.contains('head') && name.contains('tilt')) {
          return 25.0; // Head Tilt position (head area)
        } else if (name.contains('upperbody') && name.contains('tilt')) {
          return 130.0; // Upper body Tilt position (torso area)
        } else if (name.contains('hip') && name.contains('drop')) {
          return 220.0; // Hip Drop position (hip area)
        } else if (name.contains('ankle') && name.contains('drop')) {
          return 330.0; // Ankle Drop position (ankle area)
        }
      }
    } else if (viewIndex == 2) {
      // Right view positioning - align with skeleton body parts
      if (isLeft) {
        // Left side: Head at top, Upper body in middle, Lower leg at bottom
        if (name.contains('head')) {
          return 30.0; // Head position (top of skeleton)
        } else if (name.contains('upperbody')) {
          return 140.0; // Upper body position (torso area)
        } else if (name.contains('lowerleg')) {
          return 320.0; // Lower leg position (ankle/lower leg area)
        }
      } else {
        // Right side: Upper arm at top, Forearm below
        if (name.contains('upperarm')) {
          return 70.0; // Upper arm position (shoulder/upper arm area)
        } else if (name.contains('forearm')) {
          return 180.0; // Forearm position (elbow/forearm area)
        }
      }
    }

    // Default positioning for other views or unmatched metrics
    return 100.0;
  }

  List<Widget> _buildLeftCards(Map<String, dynamic> metrics, int viewIndex) {
    final list = metrics.entries.toList();

    // For left view (viewIndex 0), place left-side body parts on the left
    // For other views, use default split logic
    List<MapEntry<String, dynamic>> leftSide;

    if (viewIndex == 0) {
      // Left view: place "Upper arm" and "Forearm" on the left
      // Match various formats: "Upper arm", "UpperArm", "upper_arm", etc.
      leftSide = list.where((e) {
        final name =
            e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
        return name.contains('upperarm') ||
            name.contains('forearm') ||
            name == 'upperarm' ||
            name == 'forearm';
      }).toList();

      // If no specific left-side metrics found, fall back to first half
      if (leftSide.isEmpty) {
        final count = (list.length / 2).ceil();
        leftSide = list.sublist(0, count);
      }
    } else {
      // For back and right views, use default split
      final count = (list.length / 2).ceil();
      leftSide = list.sublist(0, count);
    }

    return leftSide
        .map((e) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: _buildCompactMetricCard(e.key, e.value),
            ))
        .toList();
  }

  List<Widget> _buildRightCards(Map<String, dynamic> metrics, int viewIndex) {
    final list = metrics.entries.toList();

    // For left view (viewIndex 0), place other metrics on the right
    // For other views, use default split logic
    List<MapEntry<String, dynamic>> rightSide;

    if (viewIndex == 0) {
      // Left view: place "Head", "Upper body", "Lower leg" on the right
      // Get left-side keys first (matching various formats)
      final leftSideKeys = list
          .where((e) {
            final name =
                e.key.toLowerCase().replaceAll(' ', '').replaceAll('_', '');
            return name.contains('upperarm') ||
                name.contains('forearm') ||
                name == 'upperarm' ||
                name == 'forearm';
          })
          .map((e) => e.key)
          .toSet();

      rightSide = list.where((e) => !leftSideKeys.contains(e.key)).toList();

      // If no specific right-side metrics found, fall back to second half
      if (rightSide.isEmpty) {
        final count = (list.length / 2).ceil();
        rightSide = list.sublist(count);
      }
    } else {
      // For back and right views, use default split
      final count = (list.length / 2).ceil();
      rightSide = list.sublist(count);
    }

    return rightSide
        .map((e) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: _buildCompactMetricCard(e.key, e.value),
            ))
        .toList();
  }

  Widget _buildCompactMetricCard(String name, Map<String, dynamic> metric) {
    final String ideal = metric['ideal']?.toString() ?? 'N/A';
    final String your = metric['your']?.toString() ?? 'N/A';

    return Container(
      padding: EdgeInsets.all(8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 8,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            _formatMetricName("$name"),
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              color: Colors.black87,
            ),
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          SizedBox(height: 6),
          Text(
            'You: $your',
            style: TextStyle(
              fontSize: 10,
              color: Colors.black87,
              fontWeight: FontWeight.w600,
            ),
          ),
          SizedBox(height: 4),
          Text(
            'Ideal: $ideal',
            style: TextStyle(
              fontSize: 9,
              color: Colors.grey.shade600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildProgressBar(Map<String, dynamic> aiResponse) {
    // Calculate overall score based on all views
    double overallScore = 0.5; // Default to middle
    int totalMetrics = 0;
    int goodMetrics = 0;

    ['left', 'back', 'right'].forEach((viewKey) {
      if (aiResponse.containsKey(viewKey)) {
        final viewData = aiResponse[viewKey] as Map<String, dynamic>;
        viewData.forEach((key, value) {
          if (value is Map<String, dynamic>) {
            totalMetrics++;
            final status = value['status']?.toString().toLowerCase() ?? '';
            if (status.contains('good') || status.contains('ideal')) {
              goodMetrics++;
            }
          }
        });
      }
    });

    if (totalMetrics > 0) {
      overallScore = goodMetrics / totalMetrics;
    }

    return Container(
      padding: EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                "Let's get to work!",
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey.shade700,
                  fontWeight: FontWeight.w500,
                ),
              ),
              Text(
                'Ideal Body Position',
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey.shade700,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
          SizedBox(height: 12),
          Stack(
            children: [
              // Progress bar background
              Container(
                height: 40,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(20),
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(20),
                  child: SvgPicture.asset(
                    'assets/video_analysis/progress_bar.svg',
                    width: double.infinity,
                    height: 40,
                    fit: BoxFit.fill,
                  ),
                ),
              ),
              // User indicator
              Builder(
                builder: (context) {
                  final screenWidth = MediaQuery.of(context).size.width;
                  final barWidth = screenWidth - 32;
                  final indicatorPosition =
                      (overallScore * barWidth).clamp(20.0, barWidth - 20.0) -
                          20;
                  return Positioned(
                    left: indicatorPosition,
                    top: -8,
                    child: Container(
                      padding:
                          EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.1),
                            blurRadius: 4,
                            offset: Offset(0, 2),
                          ),
                        ],
                      ),
                      child: Text(
                        'You',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: Colors.black87,
                        ),
                      ),
                    ),
                  );
                },
              ),
            ],
          ),
          SizedBox(height: 8),
          Container(
            padding: EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              'Avg. all users',
              style: TextStyle(
                fontSize: 12,
                color: Colors.grey.shade700,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAIResponseText(String aiResponseText) {
    // Split by double newlines to get sections (each bullet point section)
    // Also handle cases where there might be extra whitespace
    final sections = aiResponseText
        .split(RegExp(r'\n\s*\n'))
        .where((s) => s.trim().isNotEmpty)
        .toList();

    return Container(
      padding: EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            AppColors.purpleColor.withOpacity(0.08),
            AppColors.purpleColor.withOpacity(0.03),
          ],
        ),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppColors.purpleColor.withOpacity(0.2),
          width: 1.5,
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.purpleColor.withOpacity(0.1),
            blurRadius: 10,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      AppColors.purpleColor,
                      AppColors.purpleColor.withOpacity(0.7),
                    ],
                  ),
                  borderRadius: BorderRadius.circular(18),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.purpleColor.withOpacity(0.3),
                      blurRadius: 6,
                      offset: Offset(0, 2),
                    ),
                  ],
                ),
                child: Icon(
                  Icons.lightbulb_outline,
                  color: Colors.white,
                  size: 20,
                ),
              ),
              SizedBox(width: 12),
              Text(
                'AI Analysis Summary',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                  color: Colors.black87,
                ),
              ),
            ],
          ),
          SizedBox(height: 20),
          ...sections.map((section) {
            final trimmedSection = section.trim();
            if (trimmedSection.isEmpty) return SizedBox.shrink();

            // Check if it starts with a bullet point (● or •)
            final hasBullet = trimmedSection.startsWith('●') ||
                trimmedSection.startsWith('•');

            if (hasBullet) {
              // Split into header (first line) and description (rest)
              final lines = trimmedSection.split('\n');
              // Remove bullet point and trim
              final header =
                  lines.first.replaceAll(RegExp(r'^[●•]\s*'), '').trim();
              // Join remaining lines as description
              final description =
                  lines.length > 1 ? lines.sublist(1).join('\n').trim() : '';

              return Padding(
                padding: EdgeInsets.only(bottom: 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          margin: EdgeInsets.only(top: 6, right: 12),
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                            color: AppColors.purpleColor,
                            shape: BoxShape.circle,
                          ),
                        ),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                header,
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.black87,
                                  height: 1.4,
                                ),
                              ),
                              if (description.isNotEmpty) ...[
                                SizedBox(height: 6),
                                Text(
                                  description,
                                  style: TextStyle(
                                    fontSize: 14,
                                    color: Colors.grey.shade700,
                                    height: 1.5,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              );
            } else {
              // Regular paragraph without bullet
              return Padding(
                padding: EdgeInsets.only(bottom: 12),
                child: Text(
                  trimmedSection,
                  style: TextStyle(
                    fontSize: 14,
                    color: Colors.grey.shade700,
                    height: 1.6,
                  ),
                ),
              );
            }
          }).toList(),
        ],
      ),
    );
  }

  String _formatMetricName(String name) {
    // Convert camelCase to Title Case with spaces
    return name
        .replaceAllMapped(
          RegExp(r'([A-Z])'),
          (match) => ' ${match.group(0)}',
        )
        .trim();
  }

  String _formatDate(String dateString) {
    try {
      final date = DateTime.parse(dateString);
      String timeString;
      if (date.hour == 0 && date.minute == 0) {
        timeString = '0';
      } else {
        timeString = '${date.hour}:${date.minute.toString().padLeft(2, '0')}';
      }
      return '${date.day}/${date.month}/${date.year} at $timeString';
    } catch (e) {
      return dateString;
    }
  }

  /// Sanitizes JSON string by replacing NaN values with null
  String _sanitizeJsonString(String jsonString) {
    // Replace NaN values with null
    String sanitized = jsonString.replaceAllMapped(
      RegExp(r':\s*NaN\s*([,}])'),
      (match) => ': null${match.group(1)}',
    );

    // Also handle NaN without spaces
    sanitized = sanitized.replaceAllMapped(
      RegExp(r':\s*NaN([,}])'),
      (match) => ': null${match.group(1)}',
    );

    return sanitized;
  }
}
