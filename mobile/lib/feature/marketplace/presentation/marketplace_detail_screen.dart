import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:youtube_player_flutter/youtube_player_flutter.dart';
import 'package:pod_player/pod_player.dart';

class MarketplaceDetailScreen extends StatefulWidget {
  final dynamic listing;

  const MarketplaceDetailScreen({
    super.key,
    required this.listing,
  });

  @override
  State<MarketplaceDetailScreen> createState() =>
      _MarketplaceDetailScreenState();
}

class _MarketplaceDetailScreenState extends State<MarketplaceDetailScreen> {
  int currentImageIndex = 0;
  int currentVideoIndex = 0;
  List<String> photos = [];
  List<VideoItem> videos = [];
  PodPlayerController? podPlayerController;
  YoutubePlayerController? youtubePlayerController;
  bool isYoutube = false;
  bool isVideoLoading = false;

  @override
  void initState() {
    super.initState();
    _loadPhotos();
    _loadVideos();
  }

  @override
  void dispose() {
    if (youtubePlayerController != null) {
      youtubePlayerController!.pause();
      youtubePlayerController!.dispose();
    }
    if (podPlayerController != null) {
      podPlayerController!.pause();
      podPlayerController!.dispose();
    }
    super.dispose();
  }

  void _loadPhotos() {
    final photosString = widget.listing['horse_photos']?.toString() ?? '';
    if (photosString.isNotEmpty) {
      photos = photosString.split(', ').map((e) => e.trim()).toList();
    }
  }

  void _loadVideos() {
    videos.clear();

    // Add YouTube link if available
    final youtubeLink = widget.listing['youtube_link']?.toString();
    if (youtubeLink != null && youtubeLink.isNotEmpty) {
      videos.add(VideoItem(
        url: youtubeLink,
        type: VideoType.youtube,
        title: 'YouTube Video',
      ));
    }

    // Add horse videos if available
    final horseVideosString = widget.listing['horse_videos']?.toString() ?? '';
    if (horseVideosString.isNotEmpty) {
      final horseVideos =
          horseVideosString.split(', ').map((e) => e.trim()).toList();
      for (String videoUrl in horseVideos) {
        if (videoUrl.isNotEmpty) {
          videos.add(VideoItem(
            url: videoUrl,
            type: VideoType.local,
            title: 'Horse Video',
          ));
        }
      }
    }

    // Initialize video player if there are videos
    if (videos.isNotEmpty) {
      // Add a small delay to ensure proper initialization
      Future.delayed(Duration(milliseconds: 100), () {
        if (mounted) {
          _initializeVideoPlayer(0);
        }
      });
    }
  }

  void _initializeVideoPlayer(int index) {
    if (videos.isEmpty || index >= videos.length) return;

    final video = videos[index];

    // Set loading state
    setState(() {
      isVideoLoading = true;
    });

    // Dispose previous controllers
    if (podPlayerController != null) {
      podPlayerController!.dispose();
      podPlayerController = null;
    }
    if (youtubePlayerController != null) {
      youtubePlayerController!.dispose();
      youtubePlayerController = null;
    }

    if (video.type == VideoType.youtube) {
      // Set YouTube flag and extract video ID
      isYoutube = true;
      final videoId = YoutubePlayer.convertUrlToId(video.url) ?? '';

      if (videoId.isNotEmpty) {
        youtubePlayerController = YoutubePlayerController(
          initialVideoId: videoId,
          flags: const YoutubePlayerFlags(
            autoPlay: false,
            enableCaption: true,
            showLiveFullscreenButton: true,
            controlsVisibleAtStart: true,
            forceHD: true,
            useHybridComposition: true,
            hideControls: false,
          ),
        );
        setState(() {
          isVideoLoading = false;
        });
      } else {
        setState(() {
          isVideoLoading = false;
        });
      }
    } else if (video.type == VideoType.local) {
      // Set YouTube flag to false for local videos
      isYoutube = false;

      try {
        podPlayerController = PodPlayerController(
          playVideoFrom: PlayVideoFrom.network(video.url),
          podPlayerConfig: const PodPlayerConfig(
            autoPlay: false,
            isLooping: false,
          ),
        );

        podPlayerController!.initialise().then((_) {
          if (mounted) {
            setState(() {
              isVideoLoading = false;
            });
          }
        }).catchError((error) {
          print('Error initializing video: $error');
          if (mounted) {
            setState(() {
              isVideoLoading = false;
            });
          }
        });

        // Add timeout to prevent infinite loading
        Future.delayed(Duration(seconds: 10)).then((_) {
          if (mounted && isVideoLoading) {
            setState(() {
              isVideoLoading = false;
            });
          }
        });
      } catch (e) {
        print('Error creating PodPlayer controller: $e');
        setState(() {
          isVideoLoading = false;
        });
      }
    }
  }

  void _resetVideoState() {
    setState(() {
      isVideoLoading = false;
      isYoutube = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF181A1B),
      body: SafeArea(
        child: Center(
          child: Container(
            constraints: BoxConstraints(maxWidth: 450),
            child: ListView(
              padding: EdgeInsets.only(
                  bottom: 32), // Add bottom padding to avoid overflow
              children: [
                // Image Gallery Section
                _buildImageGallery(),

                // Video Section
                if (videos.isNotEmpty) _buildVideoSection(),

                // Content Section
                Container(
                  margin: EdgeInsets.symmetric(horizontal: 0, vertical: 0),
                  padding: EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                  decoration: BoxDecoration(
                    color: Color(0xFF181A1B),
                    borderRadius: BorderRadius.only(
                      topLeft: Radius.circular(24),
                      topRight: Radius.circular(24),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Horse Name and Price
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              widget.listing['horse_name'] ?? 'Unknown Horse',
                              style: AppTextStyles.headingText.copyWith(
                                fontSize: 24,
                              ),
                            ),
                          ),
                          Container(
                            padding: EdgeInsets.symmetric(
                              horizontal: 16,
                              vertical: 8,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.purpleColor,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Text(
                              widget.listing['price'] ?? 'Price on request',
                              style: AppTextStyles.headingText.copyWith(
                                color: Colors.white,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),

                      SizedBox(height: 8),

                      // Type Badge
                      Container(
                        padding: EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: widget.listing['type'] == 'Sell'
                              ? Colors.green.withOpacity(0.2)
                              : Colors.blue.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(
                            color: widget.listing['type'] == 'Sell'
                                ? Colors.green.withOpacity(0.5)
                                : Colors.blue.withOpacity(0.5),
                          ),
                        ),
                        child: Text(
                          widget.listing['type'] ?? 'Unknown',
                          style: AppTextStyles.secondaryText.copyWith(
                            color: widget.listing['type'] == 'Sell'
                                ? Colors.green
                                : Colors.blue,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),

                      SizedBox(height: 24),

                      // Horse Details Section
                      _buildSectionTitle('Horse Details'),
                      SizedBox(height: 12),
                      _buildDetailsGrid(),

                      SizedBox(height: 24),

                      // Description Section
                      _buildSectionTitle('Description'),
                      SizedBox(height: 12),
                      Text(
                        widget.listing['horse_description'] ??
                            'No description available',
                        style: AppTextStyles.thinTextStyle.copyWith(
                          fontSize: 16,
                          height: 1.6,
                        ),
                      ),

                      SizedBox(height: 24),

                      // Location Section
                      _buildSectionTitle('Location'),
                      SizedBox(height: 12),
                      Row(
                        children: [
                          Icon(
                            Icons.location_on,
                            color: AppColors.purpleColor,
                            size: 20,
                          ),
                          SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              widget.listing['horse_location'] ??
                                  'Location not specified',
                              style: AppTextStyles.thinTextStyle.copyWith(
                                fontSize: 16,
                              ),
                            ),
                          ),
                        ],
                      ),

                      SizedBox(height: 24),

                      // Seller Information
                      _buildSectionTitle('Seller Information'),
                      SizedBox(height: 12),
                      _buildSellerCard(),

                      SizedBox(height: 24),

                      // Contact Buttons
                      Row(
                        children: [
                          Expanded(
                            child: ElevatedButton.icon(
                              onPressed: () => _launchEmail(),
                              icon: Icon(Icons.email),
                              label: Text('Email'),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: AppColors.purpleColor,
                                foregroundColor: Colors.white,
                                padding: EdgeInsets.symmetric(vertical: 12),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12),
                                ),
                              ),
                            ),
                          ),
                          SizedBox(width: 12),
                          Expanded(
                            child: ElevatedButton.icon(
                              onPressed: () => _launchPhone(),
                              icon: Icon(Icons.phone),
                              label: Text('Call'),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Color(0xFF232526),
                                foregroundColor: Colors.white,
                                padding: EdgeInsets.symmetric(vertical: 12),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  side: BorderSide(color: Colors.white12),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),

                      SizedBox(height: 24),

                      // Additional Information
                      if (widget.listing['vet_records'] != null &&
                          widget.listing['vet_records']
                              .toString()
                              .isNotEmpty) ...[
                        _buildSectionTitle('Veterinary Records'),
                        SizedBox(height: 12),
                        Container(
                          padding: EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: Color(0xFF232526),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Colors.white12),
                          ),
                          child: Text(
                            widget.listing['vet_records'],
                            style: AppTextStyles.thinTextStyle.copyWith(
                              fontSize: 14,
                            ),
                          ),
                        ),
                        SizedBox(height: 24),
                      ],

                      // Pedigree Information
                      if (widget.listing['sire_name'] != null ||
                          widget.listing['dam_sire_name'] != null) ...[
                        _buildSectionTitle('Pedigree'),
                        SizedBox(height: 12),
                        _buildPedigreeInfo(),
                        SizedBox(height: 24),
                      ],

                      SizedBox(height: 32),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildVideoSection() {
    return Container(
      height: 250,
      margin: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Stack(
        children: [
          // Video Player
          Container(
            width: double.infinity,
            height: 250,
            decoration: BoxDecoration(
              color: Color(0xFF232526),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.white12),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: videos.isNotEmpty
                  ? _buildVideoPlayer()
                  : Container(
                      child: Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              Icons.video_library,
                              size: 48,
                              color: Colors.white54,
                            ),
                            SizedBox(height: 8),
                            Text(
                              'No videos available',
                              style: AppTextStyles.thinTextStyle.copyWith(
                                color: Colors.white54,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
            ),
          ),

          // Video Indicators
          if (videos.length > 1)
            Positioned(
              bottom: 16,
              left: 0,
              right: 0,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: List.generate(
                  videos.length,
                  (index) => Container(
                    width: 8,
                    height: 8,
                    margin: EdgeInsets.symmetric(horizontal: 4),
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: currentVideoIndex == index
                          ? AppColors.purpleColor
                          : Colors.white.withOpacity(0.5),
                    ),
                  ),
                ),
              ),
            ),

          // Video Navigation Buttons
          if (videos.length > 1) ...[
            Positioned(
              left: 8,
              top: 0,
              bottom: 0,
              child: Center(
                child: CircleAvatar(
                  radius: 20,
                  backgroundColor: Colors.black54,
                  child: IconButton(
                    icon: Icon(Icons.chevron_left, color: Colors.white),
                    onPressed: isVideoLoading
                        ? null
                        : () {
                            setState(() {
                              currentVideoIndex =
                                  (currentVideoIndex - 1) % videos.length;
                              _initializeVideoPlayer(currentVideoIndex);
                            });
                          },
                  ),
                ),
              ),
            ),
            Positioned(
              right: 8,
              top: 0,
              bottom: 0,
              child: Center(
                child: CircleAvatar(
                  radius: 20,
                  backgroundColor: Colors.black54,
                  child: IconButton(
                    icon: Icon(Icons.chevron_right, color: Colors.white),
                    onPressed: isVideoLoading
                        ? null
                        : () {
                            setState(() {
                              currentVideoIndex =
                                  (currentVideoIndex + 1) % videos.length;
                              _initializeVideoPlayer(currentVideoIndex);
                            });
                          },
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildVideoPlayer() {
    if (videos.isEmpty) {
      return Container(
        color: Colors.black,
        child: const Center(
          child: Icon(Icons.videocam_off, color: Colors.white, size: 48),
        ),
      );
    }

    // Show loading indicator while video is being initialized
    if (isVideoLoading) {
      return Container(
        color: Colors.black,
        child: const Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircularProgressIndicator(color: Colors.white),
              SizedBox(height: 16),
              Text(
                'Loading video...',
                style: TextStyle(color: Colors.white),
              ),
            ],
          ),
        ),
      );
    }

    if (isYoutube && youtubePlayerController != null) {
      return YoutubePlayer(
        controller: youtubePlayerController!,
        showVideoProgressIndicator: true,
        progressColors: const ProgressBarColors(
          playedColor: Colors.red,
          handleColor: Colors.redAccent,
        ),
        onReady: () {
          youtubePlayerController!.addListener(() {
            if (mounted) setState(() {});
          });
        },
        onEnded: (data) {
          youtubePlayerController!.pause();
        },
        aspectRatio: 16 / 9,
      );
    } else if (podPlayerController != null && !isVideoLoading) {
      return AspectRatio(
        aspectRatio: 16 / 9,
        child: PodVideoPlayer(
          controller: podPlayerController!,
          podProgressBarConfig: const PodProgressBarConfig(
            padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            playingBarColor: Colors.red,
            backgroundColor: Colors.grey,
            bufferedBarColor: Colors.white54,
          ),
          podPlayerLabels: const PodPlayerLabels(
            play: 'Play',
            pause: 'Pause',
            error: 'Error',
          ),
        ),
      );
    } else {
      return Container(
        color: Colors.black,
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.error, color: Colors.white, size: 48),
              SizedBox(height: 16),
              Text(
                'Failed to load video',
                style: TextStyle(color: Colors.white),
              ),
              SizedBox(height: 16),
              ElevatedButton(
                onPressed: () {
                  _initializeVideoPlayer(currentVideoIndex);
                },
                child: Text('Retry'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.purpleColor,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          ),
        ),
      );
    }
  }

  Widget _buildImageGallery() {
    return Container(
      height: 300,
      child: Stack(
        children: [
          // Main Image
          Container(
            width: double.infinity,
            height: 300,
            child: photos.isNotEmpty
                ? PageView.builder(
                    itemCount: photos.length,
                    onPageChanged: (index) {
                      setState(() {
                        currentImageIndex = index;
                      });
                    },
                    itemBuilder: (context, index) {
                      return Image.network(
                        photos[index],
                        fit: BoxFit.cover,
                        errorBuilder: (context, error, stackTrace) {
                          return Container(
                            color: Colors.grey[800],
                            child: Icon(
                              Icons.image,
                              size: 64,
                              color: Colors.white54,
                            ),
                          );
                        },
                      );
                    },
                  )
                : Container(
                    color: Colors.grey[800],
                    child: Icon(
                      Icons.image,
                      size: 64,
                      color: Colors.white54,
                    ),
                  ),
          ),

          // Back Button
          Positioned(
            top: 16,
            left: 16,
            child: CircleAvatar(
              backgroundColor: Colors.black54,
              child: IconButton(
                icon: Icon(Icons.arrow_back, color: Colors.white),
                onPressed: () => Navigator.of(context).pop(),
              ),
            ),
          ),

          // Image Indicators
          if (photos.length > 1)
            Positioned(
              bottom: 16,
              left: 0,
              right: 0,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: List.generate(
                  photos.length,
                  (index) => Container(
                    width: 8,
                    height: 8,
                    margin: EdgeInsets.symmetric(horizontal: 4),
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: currentImageIndex == index
                          ? AppColors.purpleColor
                          : Colors.white.withOpacity(0.5),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Text(
      title,
      style: AppTextStyles.headingText.copyWith(
        fontSize: 18,
        color: AppColors.purpleColor,
      ),
    );
  }

  Widget _buildDetailsGrid() {
    final details = [
      {
        'label': 'Breed',
        'value': widget.listing['horse_breed'] ?? 'Unknown',
        'icon': Icons.pets
      },
      {
        'label': 'Gender',
        'value': widget.listing['horse_gender'] ?? 'Unknown',
        'icon': Icons.female
      },
      {
        'label': 'Height',
        'value': '${widget.listing['horse_height_cm'] ?? '0'} cm',
        'icon': Icons.height
      },
      {
        'label': 'Birth Year',
        'value': widget.listing['horse_birth_year'] ?? 'Unknown',
        'icon': Icons.cake
      },
      {
        'label': 'Level',
        'value': widget.listing['horse_level'] ?? 'Unknown',
        'icon': Icons.star
      },
      {
        'label': 'Color',
        'value': widget.listing['horse_color'] ?? 'Unknown',
        'icon': Icons.palette
      },
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: NeverScrollableScrollPhysics(),
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 2.2, // was 3, now taller
      ),
      itemCount: details.length,
      itemBuilder: (context, index) {
        final detail = details[index];
        return Container(
          padding: EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: Color(0xFF232526),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.white12),
          ),
          child: Row(
            children: [
              Icon(
                detail['icon'] as IconData,
                color: AppColors.purpleColor,
                size: 18, // was 20
              ),
              SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      detail['label'] as String,
                      style: AppTextStyles.smallUrbanistTextStyle.copyWith(
                        color: Colors.white70,
                        fontSize: 11, // was 12
                      ),
                    ),
                    Text(
                      detail['value'] as String,
                      style: AppTextStyles.secondaryText.copyWith(
                        fontSize: 13, // was 14
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildSellerCard() {
    return Container(
      padding: EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Color(0xFF232526),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white12),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 24,
            backgroundColor: AppColors.purpleColor.withOpacity(0.2),
            child: Icon(
              Icons.person,
              size: 24,
              color: AppColors.purpleColor,
            ),
          ),
          SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.listing['seller_name'] ?? 'Unknown Seller',
                  style: AppTextStyles.headingText.copyWith(
                    fontSize: 16,
                  ),
                ),
                SizedBox(height: 4),
                Text(
                  widget.listing['seller_email'] ?? 'No email provided',
                  style: AppTextStyles.thinTextStyle.copyWith(
                    fontSize: 14,
                  ),
                ),
                SizedBox(height: 4),
                Text(
                  widget.listing['seller_phone'] ?? 'No phone provided',
                  style: AppTextStyles.thinTextStyle.copyWith(
                    fontSize: 14,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPedigreeInfo() {
    return Container(
      padding: EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Color(0xFF232526),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white12),
      ),
      child: Column(
        children: [
          if (widget.listing['sire_name'] != null) ...[
            _buildPedigreeRow('Sire', widget.listing['sire_name'],
                widget.listing['sire_identification_number']),
            SizedBox(height: 12),
          ],
          if (widget.listing['dam_sire_name'] != null) ...[
            _buildPedigreeRow('Dam Sire', widget.listing['dam_sire_name'],
                widget.listing['dam_sire_identification_number']),
          ],
        ],
      ),
    );
  }

  Widget _buildPedigreeRow(String title, String? name, String? id) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 60,
          child: Text(
            title,
            style: AppTextStyles.secondaryText.copyWith(
              color: AppColors.purpleColor,
              fontSize: 14,
            ),
          ),
        ),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                name ?? 'Unknown',
                style: AppTextStyles.secondaryText.copyWith(
                  fontSize: 14,
                ),
              ),
              if (id != null) ...[
                SizedBox(height: 2),
                Text(
                  'ID: $id',
                  style: AppTextStyles.thinTextStyle.copyWith(
                    fontSize: 12,
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  void _launchEmail() async {
    final email = widget.listing['seller_email'];
    if (email != null && email.toString().isNotEmpty) {
      final horseName = widget.listing['horse_name'] ?? 'Horse';
      final subject = 'Inquiry about $horseName';
      final body =
          'Hello,\n\nI am interested in learning more about $horseName.\n\nBest regards,';

      final url = Uri.parse(
          'mailto:$email?subject=${Uri.encodeComponent(subject)}&body=${Uri.encodeComponent(body)}');

      try {
        final result = await launchUrl(
          url,
          mode: LaunchMode.externalApplication,
        );

        if (!result) {
          // Fallback: try to open without external application mode
          await launchUrl(url);
        }
      } catch (e) {
        print('Error launching email: $e');
        // Show a snackbar or dialog to inform user
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Could not open email app. Please try again.'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('No email address available'),
            backgroundColor: Colors.orange,
          ),
        );
      }
    }
  }

  void _launchPhone() async {
    final phone = widget.listing['seller_phone'];
    if (phone != null && phone.toString().isNotEmpty) {
      // Clean the phone number (remove spaces, dashes, etc.)
      final cleanPhone = phone.toString().replaceAll(RegExp(r'[^\d+]'), '');

      final url = Uri.parse('tel:$cleanPhone');

      try {
        final result = await launchUrl(
          url,
          mode: LaunchMode.externalApplication,
        );

        if (!result) {
          // Fallback: try to open without external application mode
          await launchUrl(url);
        }
      } catch (e) {
        print('Error launching phone: $e');
        // Show a snackbar or dialog to inform user
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Could not open phone app. Please try again.'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('No phone number available'),
            backgroundColor: Colors.orange,
          ),
        );
      }
    }
  }
}

// Video item class
class VideoItem {
  final String url;
  final VideoType type;
  final String title;

  VideoItem({
    required this.url,
    required this.type,
    required this.title,
  });
}

enum VideoType {
  youtube,
  local,
}
