import 'dart:developer';

import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/stats/repository/stats_repository.dart';
import 'package:equios/feature/stats/datasource/stats_datasource.dart';
import 'package:equios/feature/stats/presentation/result_stats_screen.dart';
import 'package:flutter_svg/svg.dart';

class HorseStatsScreen extends StatefulWidget {
  const HorseStatsScreen({super.key});

  @override
  State<HorseStatsScreen> createState() => _HorseStatsScreenState();
}

class _HorseStatsScreenState extends State<HorseStatsScreen> {
  List<dynamic> horses = [];
  List<dynamic> filteredHorses = [];
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    fetchHorses();
  }

  void fetchHorses() async {
    final repo = StatsRepositoryImpl(
      statsRemoteDatasource: StatsRemoteDatasourceImpl(),
    );
    final result = await repo.getHorses();
    result.fold((failure) => setState(() => isLoading = false), (response) {
      if (mounted) {
        setState(() {
          horses = response.data ?? [];
          filteredHorses = horses;
          isLoading = false;
        });
      }
    });
  }

  void searchHorses(String query) {
    setState(() {
      filteredHorses = horses.where((horse) {
        final name = (horse['name'] ?? '').toString().toLowerCase();
        final horseId = (horse['horse_id'] ?? '').toString().toLowerCase();
        return name.contains(query.toLowerCase()) ||
            horseId.contains(query.toLowerCase());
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
            // ... Toggle buttons and search bar ...
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: SizedBox(
                height: 55,
                child: TextFormField(
                  onChanged: searchHorses,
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
                  : ListView.builder(
                      itemCount: filteredHorses.length,
                      itemBuilder: (context, index) {
                        final horse = filteredHorses[index];
                        return Column(
                          children: [
                            Divider(color: AppColors.divider),
                            ListTile(
                              leading: CircleAvatar(
                                radius: 24,
                                backgroundColor: AppColors.primaryBackground,
                                child: horse['image'] != null &&
                                        horse['image'].isNotEmpty
                                    ? ClipRRect(
                                        borderRadius: BorderRadius.circular(24),
                                        child: Image.network(
                                          horse['image'],
                                          fit: BoxFit.cover,
                                        ),
                                      )
                                    : Image(
                                        image: AssetImage(
                                          'assets/images/horse.png',
                                        ),
                                        fit: BoxFit.cover,
                                      ),
                              ),
                              title: Text(
                                horse['name'] ?? '',
                                style: AppTextStyles.eventText.copyWith(
                                  fontSize: 18,
                                ),
                              ),
                              subtitle: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    '${horse['breed'] ?? '-'}, ${horse['gender'] ?? '-'}',
                                    style: AppTextStyles.secondaryText.copyWith(
                                      fontSize: 14,
                                    ),
                                  ),
                                  Text(
                                    horse['horse_id'] ?? '',
                                    style: AppTextStyles.secondaryText.copyWith(
                                      fontSize: 16,
                                      color: Color.fromRGBO(158, 119, 237, 1),
                                    ),
                                  ),
                                ],
                              ),
                              trailing: const Icon(
                                Icons.arrow_outward,
                                color: Colors.white70,
                              ),
                              onTap: () async {
                                log("Hourse Id => ${horse['horse_id']}");
                                final repo = StatsRepositoryImpl(
                                  statsRemoteDatasource:
                                      StatsRemoteDatasourceImpl(),
                                );
                                final result = await repo.getHorseResults(
                                  horse['id'].toString(),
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
                                          name: horse['name'] ?? '',
                                          id: horse['horse_id']?.toString() ??
                                              '',
                                          imageUrl: horse['image'],
                                          results: response.data ?? [],
                                          isRider: false,
                                        ),
                                      ),
                                    );
                                  },
                                );
                              },
                            ),
                          ],
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
