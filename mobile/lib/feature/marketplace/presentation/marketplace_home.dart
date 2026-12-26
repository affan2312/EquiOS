import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:equios/utils/analytics_mixin.dart';

import 'package:google_fonts/google_fonts.dart';
import 'package:equios/feature/marketplace/repository/marketplace_repository.dart';
import 'package:equios/feature/marketplace/datasource/marketplace_datasource.dart';
import 'marketplace_detail_screen.dart';
import 'marketplace_form_screen.dart';

class MarketplaceHome extends StatefulWidget {
  const MarketplaceHome({super.key});

  @override
  State<MarketplaceHome> createState() => _MarketplaceHomeState();
}

class _MarketplaceHomeState extends State<MarketplaceHome> with AnalyticsMixin {
  List<dynamic> marketplaceListings = [];
  bool isLoading = true;
  bool showExploreHorses = true;

  @override
  void initState() {
    super.initState();
    // Initialize analytics tracking for this page
    initializeAnalytics('Marketplace');
    print('MarketplaceHome initState ${PreferenceUtils.getUserId()}');
    fetchMarketplaceListings();
  }

  void fetchMarketplaceListings() async {
    final repo = MarketplaceRepositoryImpl(
      marketplaceRemoteDatasource: MarketplaceRemoteDatasourceImpl(),
    );
    final result = await repo.getMarketplaceListing();
    result.fold(
      (failure) => setState(() => isLoading = false),
      (response) {
        if (mounted) {
          setState(() {
            marketplaceListings = response.data ?? [];
            isLoading = false;
          });

          // Track marketplace listings loaded
          trackEvent('marketplace_listings_loaded', additionalData: {
            'listings_count': marketplaceListings.length,
            'user_id': PreferenceUtils.getUserId(),
          });
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF181A1B),
      body: SafeArea(
        child: Center(
          child: Container(
            constraints: BoxConstraints(maxWidth: 450),
            child: Column(
              children: [
                // Header
                Container(
                  padding: EdgeInsets.symmetric(horizontal: 16, vertical: 20),
                  child: Column(
                    children: [
                      Text(
                        'Marketplace',
                        style: AppTextStyles.eventText.copyWith(
                          fontSize: 28,
                          color: AppColors.whiteColor,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        'Discover and trade exceptional horses',
                        style: AppTextStyles.thinTextStyle.copyWith(
                          color: Colors.white70,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ),

                // Toggle Buttons - Commented out for now
                /*
                Container(
                  margin: EdgeInsets.symmetric(horizontal: 16),
                  decoration: BoxDecoration(
                    color: Color(0xFF232526),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.white12),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: _buildToggleButton(
                          'Explore Horses',
                          showExploreHorses,
                          () {
                            setState(() => showExploreHorses = true);
                            // Track toggle to explore horses
                            trackEvent('marketplace_toggle', additionalData: {
                              'section': 'explore_horses',
                            });
                          },
                          BorderRadius.only(
                            topLeft: Radius.circular(12),
                            bottomLeft: Radius.circular(12),
                          ),
                        ),
                      ),
                      Expanded(
                        child: _buildToggleButton(
                          'My Listings',
                          !showExploreHorses,
                          () {
                            setState(() => showExploreHorses = false);
                            // Track toggle to my listings
                            trackEvent('marketplace_toggle', additionalData: {
                              'section': 'my_listings',
                            });
                          },
                          BorderRadius.only(
                            topRight: Radius.circular(12),
                            bottomRight: Radius.circular(12),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                SizedBox(height: 20),
                */

                // Content
                Expanded(
                  child: _buildExploreHorsesSection(),
                ),
              ],
            ),
          ),
        ),
      ),
      floatingActionButton: null,
    );
  }

  Widget _buildToggleButton(
    String text,
    bool selected,
    VoidCallback onTap,
    BorderRadiusGeometry? borderRadius,
  ) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(
          color: selected ? AppColors.purpleColor : Colors.transparent,
          borderRadius: borderRadius,
        ),
        child: Center(
          child: Text(
            text,
            style: AppTextStyles.secondaryText.copyWith(
              color: selected ? Colors.white : Colors.white70,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildExploreHorsesSection() {
    if (isLoading) {
      return Center(child: CircularProgressIndicator());
    }

    // Show all listings without filtering by user
    final exploreListings = marketplaceListings;

    if (exploreListings.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.pets,
              size: 64,
              color: Colors.white54,
            ),
            SizedBox(height: 16),
            Text(
              'No horses available',
              style: AppTextStyles.headingText.copyWith(
                color: Colors.white54,
              ),
            ),
            SizedBox(height: 8),
            Text(
              'Check back later for new listings',
              style: AppTextStyles.thinTextStyle.copyWith(
                color: Colors.white38,
              ),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: EdgeInsets.only(
        left: 16,
        right: 16,
        bottom:
            100, // Add bottom padding to avoid overflow with bottom navigation
      ),
      itemCount: exploreListings.length,
      itemBuilder: (context, index) {
        final listing = exploreListings[index];
        return _buildHorseCard(listing);
      },
    );
  }

  Widget _buildMyListingsSection() {
    // Get current user ID
    final currentUserId = PreferenceUtils.getUserId();

    // Filter listings by current user ID
    final myListings = marketplaceListings.where((listing) {
      final listingUserId = listing['userid']?.toString();
      return listingUserId == currentUserId;
    }).toList();

    if (isLoading) {
      return Center(child: CircularProgressIndicator());
    }

    if (myListings.isEmpty) {
      return Padding(
        padding: EdgeInsets.only(
            bottom: 100), // Add bottom padding to avoid overflow
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.add_circle_outline,
                size: 64,
                color: AppColors.purpleColor,
              ),
              SizedBox(height: 16),
              Text(
                'No listings yet',
                style: AppTextStyles.headingText.copyWith(
                  color: Colors.white,
                ),
              ),
              SizedBox(height: 8),
              Text(
                'Start selling your horses',
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: Colors.white70,
                ),
              ),
              SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: () async {
                  final result = await Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => MarketplaceFormScreen(),
                    ),
                  );
                  if (result == true) {
                    // Refresh the listings if a new one was created
                    fetchMarketplaceListings();
                  }
                },
                icon: Icon(Icons.add),
                label: Text('Add Listing'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.purpleColor,
                  foregroundColor: Colors.white,
                  padding: EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ],
          ),
        ),
      );
    }

    return ListView.builder(
      padding: EdgeInsets.only(
        left: 16,
        right: 16,
        bottom:
            100, // Add bottom padding to avoid overflow with bottom navigation
      ),
      itemCount: myListings.length,
      itemBuilder: (context, index) {
        final listing = myListings[index];
        return _buildHorseCard(listing);
      },
    );
  }

  Widget _buildHorseCard(dynamic listing) {
    final photos = listing['horse_photos']?.toString().split(', ') ?? [];
    final firstPhoto = photos.isNotEmpty ? photos.first : '';

    return Container(
      margin: EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Color(0xFF232526),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white12),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => MarketplaceDetailScreen(
                  listing: listing,
                ),
              ),
            );
          },
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Horse Image
              ClipRRect(
                borderRadius: BorderRadius.only(
                  topLeft: Radius.circular(16),
                  topRight: Radius.circular(16),
                ),
                child: AspectRatio(
                  aspectRatio: 16 / 9,
                  child: firstPhoto.isNotEmpty
                      ? Image.network(
                          firstPhoto,
                          fit: BoxFit.cover,
                          loadingBuilder: (context, child, loadingProgress) {
                            if (loadingProgress == null) return child;
                            return Container(
                              color: Colors.grey[800],
                              child: Center(
                                child: CircularProgressIndicator(
                                  value: loadingProgress.expectedTotalBytes !=
                                          null
                                      ? loadingProgress.cumulativeBytesLoaded /
                                          loadingProgress.expectedTotalBytes!
                                      : null,
                                  color: AppColors.purpleColor,
                                ),
                              ),
                            );
                          },
                          errorBuilder: (context, error, stackTrace) {
                            return Container(
                              color: Colors.grey[800],
                              child: Icon(
                                Icons.pets,
                                size: 48,
                                color: Colors.white54,
                              ),
                            );
                          },
                        )
                      : Container(
                          color: Colors.grey[800],
                          child: Icon(
                            Icons.pets,
                            size: 48,
                            color: Colors.white54,
                          ),
                        ),
                ),
              ),

              // Horse Details
              Padding(
                padding: EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Horse Name
                    Text(
                      listing['horse_name'] ?? 'Unknown Horse',
                      style: AppTextStyles.headingText.copyWith(
                        fontSize: 18,
                      ),
                    ),

                    SizedBox(height: 8),

                    // Horse Details Row
                    Row(
                      children: [
                        _buildDetailChip(
                          listing['horse_breed'] ?? 'Unknown',
                          Icons.pets,
                        ),
                        SizedBox(width: 8),
                        _buildDetailChip(
                          listing['horse_gender'] ?? 'Unknown',
                          Icons.female,
                        ),
                        SizedBox(width: 8),
                        _buildDetailChip(
                          '${listing['horse_height_cm'] ?? '0'} cm',
                          Icons.height,
                        ),
                      ],
                    ),

                    SizedBox(height: 8),

                    // Location and Type
                    Row(
                      children: [
                        Icon(
                          Icons.location_on,
                          size: 16,
                          color: Colors.white70,
                        ),
                        SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            listing['horse_location'] ??
                                'Location not specified',
                            style: AppTextStyles.thinTextStyle.copyWith(
                              fontSize: 14,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        Container(
                          padding: EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: listing['type'] == 'Sell'
                                ? Colors.green.withOpacity(0.2)
                                : Colors.blue.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(6),
                            border: Border.all(
                              color: listing['type'] == 'Sell'
                                  ? Colors.green.withOpacity(0.5)
                                  : Colors.blue.withOpacity(0.5),
                            ),
                          ),
                          child: Text(
                            listing['type'] ?? 'Unknown',
                            style:
                                AppTextStyles.smallUrbanistTextStyle.copyWith(
                              color: listing['type'] == 'Sell'
                                  ? Colors.green
                                  : Colors.blue,
                              fontSize: 12,
                            ),
                          ),
                        ),
                      ],
                    ),

                    SizedBox(height: 12),

                    // Seller Info
                    Row(
                      children: [
                        CircleAvatar(
                          radius: 16,
                          backgroundColor:
                              AppColors.purpleColor.withOpacity(0.2),
                          child: Icon(
                            Icons.person,
                            size: 16,
                            color: AppColors.purpleColor,
                          ),
                        ),
                        SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                listing['seller_name'] ?? 'Unknown Seller',
                                style: AppTextStyles.secondaryText.copyWith(
                                  fontSize: 14,
                                ),
                              ),
                              Text(
                                listing['horse_discipline'] ??
                                    'Discipline not specified',
                                style: AppTextStyles.thinTextStyle.copyWith(
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Icon(
                          Icons.arrow_forward_ios,
                          size: 16,
                          color: Colors.white54,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDetailChip(String text, IconData icon) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.1),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            size: 12,
            color: Colors.white70,
          ),
          SizedBox(width: 4),
          Text(
            text,
            style: AppTextStyles.smallUrbanistTextStyle.copyWith(
              fontSize: 12,
              color: Colors.white70,
            ),
          ),
        ],
      ),
    );
  }
}
