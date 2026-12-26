import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/stats/repository/stats_repository.dart';
import 'package:equios/feature/stats/datasource/stats_datasource.dart';
import 'package:equios/feature/stats/presentation/result_stats_screen.dart';
import 'package:flutter_svg/svg.dart';

class RiderStatsScreen extends StatefulWidget {
  const RiderStatsScreen({super.key});

  @override
  State<RiderStatsScreen> createState() => _RiderStatsScreenState();
}

class _RiderStatsScreenState extends State<RiderStatsScreen> {
  List<dynamic> riders = [];
  List<dynamic> filteredRiders = [];
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    fetchRiders();
  }

  void fetchRiders() async {
    final repo = StatsRepositoryImpl(
      statsRemoteDatasource: StatsRemoteDatasourceImpl(),
    );
    final result = await repo.getRiders();
    result.fold((failure) => setState(() => isLoading = false), (response) {
      setState(() {
        riders = response.data ?? [];
        filteredRiders = riders;
        isLoading = false;
      });
    });
  }

  void searchRiders(String query) {
    setState(() {
      filteredRiders = riders.where((rider) {
        final name = (rider['name'] ?? '').toString().toLowerCase();
        final userId = (rider['user_id'] ?? '').toString().toLowerCase();
        return name.contains(query.toLowerCase()) ||
            userId.contains(query.toLowerCase());
      }).toList();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: SizedBox(
                height: 55,
                child: TextFormField(
                  onChanged: searchRiders,
                  decoration: InputDecoration(
                    hintText: 'Search',
                    hintStyle: AppTextStyles.thinTextStyle.copyWith(
                      fontSize: 20,
                    ),
                    prefixIcon: Padding(
                      padding: const EdgeInsets.all(8.0),
                      child: SvgPicture.asset("assets/svg/search.svg"),
                    ),
                    filled: true,
                    fillColor: AppColors.primaryBackground,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
            ),
            Expanded(
              child: isLoading
                  ? Center(child: CircularProgressIndicator())
                  : GridView.builder(
                      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 2,
                        childAspectRatio: 0.5,
                        crossAxisSpacing: 22,
                        mainAxisSpacing: 16,
                      ),
                      itemCount: filteredRiders.length,
                      itemBuilder: (context, index) {
                        final rider = filteredRiders[index];
                        return GestureDetector(
                          onTap: () async {
                            final repo = StatsRepositoryImpl(
                              statsRemoteDatasource:
                                  StatsRemoteDatasourceImpl(),
                            );
                            final result = await repo.getRiderResults(
                              int.parse(rider['id']),
                            );

                            result.fold(
                              (failure) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text('Failed to load results'),
                                  ),
                                );
                              },
                              (response) {
                                Navigator.push(
                                  context,
                                  MaterialPageRoute(
                                    builder: (_) => ResultStatsScreen(
                                      name: rider['name'] ?? '',
                                      id: rider['user_id']?.toString() ?? '',
                                      imageUrl: rider['profile_picture'],
                                      results: response.data ?? [],
                                      isRider: true,
                                    ),
                                  ),
                                );
                              },
                            );
                          },
                          child: DecoratedBox(
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Card(
                              color: AppColors.primaryBackground,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                                side: BorderSide(
                                  color: AppColors.divider,
                                  width: 1,
                                ),
                              ),
                              child: Column(
                                children: [
                                  Expanded(
                                    child: AspectRatio(
                                      aspectRatio: 1,
                                      child: Stack(
                                        children: [
                                          ClipRRect(
                                            borderRadius: BorderRadius.vertical(
                                                top: Radius.circular(12)),
                                            child: rider['profile_picture'] !=
                                                        null &&
                                                    rider['profile_picture']
                                                        .isNotEmpty
                                                ? Image.network(
                                                    rider['profile_picture'],
                                                    width: double.infinity,
                                                    height: double.infinity,
                                                    fit: BoxFit.cover,
                                                  )
                                                : Container(
                                                    color: AppColors
                                                        .primaryBackground,
                                                    child: Center(
                                                      child: Icon(
                                                        Icons.person,
                                                        size: 80,
                                                        color: Colors.white54,
                                                      ),
                                                    ),
                                                  ),
                                          ),
                                          Positioned(
                                            bottom: 8,
                                            right: 8,
                                            child: Container(
                                              padding: EdgeInsets.symmetric(
                                                  horizontal: 10, vertical: 6),
                                              decoration: BoxDecoration(
                                                border: Border.all(
                                                  color: AppColors.divider,
                                                ),
                                                color: AppColors.primaryBackground,
                                                borderRadius:
                                                    BorderRadius.circular(15),
                                              ),
                                              child: Column(
                                                children: [
                                                  Text(
                                                    'Age',
                                                    style: AppTextStyles
                                                        .secondaryText
                                                        .copyWith(fontSize: 15),
                                                  ),
                                                  Text(
                                                    ' ${_calculateAge(rider['dob'])}',
                                                    style: AppTextStyles
                                                        .secondaryText
                                                        .copyWith(
                                                      fontSize: 18,
                                                      fontWeight:
                                                          FontWeight.bold,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                  Padding(
                                    padding: const EdgeInsets.all(8.0),
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          rider['user_id'] ?? '',
                                          overflow: TextOverflow.ellipsis,
                                          style: AppTextStyles.secondaryText
                                              .copyWith(
                                            fontSize: 16,
                                          ),
                                        ),
                                        Text(
                                          rider['name'] ?? '',
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: AppTextStyles.headingText
                                              .copyWith(
                                            fontSize: 18,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  String _calculateAge(String? dob) {
    if (dob == null || dob.isEmpty) return '-';
    try {
      final birthDate = DateTime.parse(dob);
      final currentDate = DateTime.now();
      int age = currentDate.year - birthDate.year;
      if (currentDate.month < birthDate.month ||
          (currentDate.month == birthDate.month &&
              currentDate.day < birthDate.day)) {
        age--;
      }
      return age.toString();
    } catch (e) {
      return '-';
    }
  }
}
