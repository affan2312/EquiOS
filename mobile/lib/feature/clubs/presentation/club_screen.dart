import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/clubs/repository/clubs_datasource.dart';
import 'package:equios/feature/clubs/datasource/clubs_datasource.dart';
import 'package:equios/feature/clubs/presentation/club_detail_screen.dart';
import 'package:equios/utils/analytics_mixin.dart';

class ClubScreen extends StatefulWidget {
  const ClubScreen({super.key});

  @override
  State<ClubScreen> createState() => _ClubScreenState();
}

class _ClubScreenState extends State<ClubScreen> with AnalyticsMixin {
  List<dynamic> clubs = [];
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    // Initialize analytics tracking for this page
    initializeAnalytics('Clubs');
    fetchClubs();
  }

  void fetchClubs() async {
    final repo = ClubsRepositoryImpl(
      clubsRemoteDatasource: ClubsRemoteDatasourceImpl(),
    );
    final result = await repo.getClubs();
    result.fold((failure) => setState(() => isLoading = false), (response) {
      if (mounted) {
        setState(() {
          clubs = response.data ?? [];
          isLoading = false;
        });

        // Track clubs loaded
        trackEvent('clubs_loaded', additionalData: {
          'clubs_count': clubs.length,
        });
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      appBar: AppBar(
        centerTitle: true,
        title: Text(
          'Clubs',
          style: AppTextStyles.eventText.copyWith(
            color: AppColors.accentGold,
          ),
        ),
      ),
      body: isLoading
          ? Center(
              child: CircularProgressIndicator(color: AppColors.accentGold),
            )
          : ListView.builder(
              itemCount: clubs.length,
              itemBuilder: (context, index) {
                final club = clubs[index];
                return Padding(
                  padding: const EdgeInsets.all(12.0),
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    child: Material(
                      color: Colors.transparent,
                      child: InkWell(
                        borderRadius: BorderRadius.circular(16),
                        onTap: () {
                          // Track club click
                          trackEvent('club_click', additionalData: {
                            'club_id': club['id']?.toString() ?? '',
                            'club_name': club['name']?.toString() ?? '',
                            'club_location': club['location']?.toString() ?? '',
                          });

                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => ClubDetailScreen(
                                clubId: club['id']?.toString() ?? '',
                                name: club['name']?.toString() ?? '',
                                location: club['location']?.toString() ?? '',
                                image: club['image']?.toString() ?? '',
                                website: club['website']?.toString() ?? '',
                                email: club['email']?.toString() ?? '',
                                about: club['about']?.toString() ?? '',
                              ),
                            ),
                          );
                        },
                        child: Container(
                          decoration: BoxDecoration(
                            color: AppColors.cardBackground,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              ClipRRect(
                                borderRadius: BorderRadius.circular(12),
                                child: club['image'] != null &&
                                        club['image'].toString().isNotEmpty
                                    ? Image.network(
                                        club['image'],
                                        fit: BoxFit.cover,
                                        width: double.infinity,
                                        height: 250,
                                      )
                                    : Container(color: Colors.grey[800]),
                              ),
                              Padding(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8.0,
                                  vertical: 10,
                                ),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        club['name'] ?? '',
                                        style: TextStyle(
                                          color: AppColors.primaryText,
                                          fontWeight: FontWeight.w600,
                                          fontSize: 16,
                                        ),
                                      ),
                                    ),
                                    const Icon(
                                      Icons.arrow_outward,
                                      color: AppColors.accentGold,
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
    );
  }
}
