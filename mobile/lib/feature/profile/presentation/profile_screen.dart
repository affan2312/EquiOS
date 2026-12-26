import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:equios/feature/profile/repository/profile_repository.dart';
import 'package:equios/feature/profile/presentation/settings_screen.dart';
import 'package:equios/feature/profile/datasource/profile_datasouce.dart';
import 'package:flutter/material.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:equios/utils/analytics_mixin.dart';
import 'dart:convert';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> with AnalyticsMixin {
  List<dynamic> _results = [];
  bool _isLoading = true;
  Map<String, dynamic>? _userInfo;
  final ScrollController _scrollController = ScrollController();
  int _currentStatIndex = 0;
  bool _hasCenteredOnce = false;

  @override
  void initState() {
    super.initState();
    initializeAnalytics('Profile');
    _loadUserInfo();
    _loadResults();
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  Future<void> _loadUserInfo() async {
    try {
      final userStr = await PreferenceUtils.getUser();

      if (userStr == null) {
        return;
      }

      try {
        final userMap = jsonDecode(userStr);

        if (mounted) {
          setState(() {
            _userInfo = userMap;
          });
        }
      } catch (e) {}
    } catch (e) {
      if (mounted) {
        setState(() {
          _userInfo = null;
        });
      }
    }
  }

  Future<void> _loadResults() async {
    try {
      final userId = PreferenceUtils.getUserId();
      if (userId == null || userId.isEmpty) {
        setState(() {
          _isLoading = false;
        });
        return;
      }

      final userIdInt = int.tryParse(userId);
      if (userIdInt == null) {
        setState(() {
          _isLoading = false;
        });
        return;
      }

      final response = await ProfileRepositoryImpl(
        profileRemoteDatasource: ProfileRemoteDatasourceImpl(),
      ).getRiderResults(userIdInt);

      response.fold(
        (failure) {
          if (mounted) {
            setState(() {
              _isLoading = false;
            });
          }
        },
        (success) {
          if (mounted) {
            setState(() {
              _results =
                  success.data is List ? success.data as List<dynamic> : [];
              _isLoading = false;
            });

            // Track results loaded
            trackEvent('profile_results_loaded', additionalData: {
              'results_count': _results.length,
              'user_id': userId,
            });
          }
        },
      );
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  String selectedDiscipline = 'Jumping'; // Default selection

  ImageProvider _profileImageProvider() {
    final url = PreferenceUtils.getImage();
    final hasPhoto = url != null && url.isNotEmpty && url != 'null';
    if (hasPhoto) {
      return NetworkImage(url);
    }
    return const AssetImage('assets/images/download.png') as ImageProvider;
  }

  Widget _buildProfileAvatar() {
    return CircleAvatar(
      radius: 65,
      backgroundImage: _profileImageProvider(),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        body: Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    // Group by categoryName
    Map<String, List<dynamic>> byCategory = {};
    for (var r in _results) {
      String cat = r['categoryName']?.toString() ?? '-';
      byCategory.putIfAbsent(cat, () => []).add(r);
    }

    // Filter categories by discipline
    List<MapEntry<String, List<dynamic>>> filteredCategories =
        byCategory.entries.where((entry) {
      // Check the eventType of the first result in the group
      if (entry.value.isEmpty) return false;
      return (entry.value.first['eventType'] ?? '').toLowerCase() ==
          selectedDiscipline.toLowerCase();
    }).toList();

    return Stack(
      children: [
        Scaffold(
          backgroundColor: AppColors.primaryBackground,
          appBar: AppBar(
            backgroundColor: AppColors.primaryBackground,
            forceMaterialTransparency: true,
            elevation: 0,
            actions: [
              IconButton(
                icon: const Icon(Icons.settings),
                color: AppColors.accentGold,
                onPressed: () async {
                  await Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => SettingsScreen(
                        userInfo: _userInfo,
                        onProfileUpdated: _loadUserInfo,
                      ),
                    ),
                  );
                  _loadUserInfo();
                },
              ),
            ],
          ),
          body: SingleChildScrollView(
            child: Padding(
              padding:
                  const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  SizedBox(height: 8),
                  // Profile Image
                  Center(
                    child: Column(
                      children: [
                        _buildProfileAvatar(),
                      ],
                    ),
                  ),
                  SizedBox(height: 16),
                  // User Info
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Flexible(
                            child: Text(
                              _userInfo?['name'] ?? 'test',
                              style: AppTextStyles.headingText.copyWith(
                                fontSize: 22,
                                fontWeight: FontWeight.w600,
                                color: AppColors.primaryText,
                              ),
                              textAlign: TextAlign.center,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                      SizedBox(height: 4),
                      Text(
                        _userInfo?['user_id']?.toString() ?? 'test',
                        style: AppTextStyles.headingText.copyWith(
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                          color: AppColors.accentGold,
                        ),
                      ),
                      SizedBox(height: 4),
                      Text(
                        _userInfo?['location'] ?? 'Bengaluru, India',
                        style: TextStyle(
                          color: AppColors.secondaryText,
                          fontSize: 16,
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: 16),
                  SizedBox(height: 32),
                  // Jumping/Dressage Toggle
                  Container(
                    decoration: BoxDecoration(
                      color: Colors.black,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        GestureDetector(
                          onTap: () =>
                              setState(() => selectedDiscipline = 'Jumping'),
                          child: _toggleButton(
                              'Jumping', selectedDiscipline == 'Jumping'),
                        ),
                        GestureDetector(
                          onTap: () =>
                              setState(() => selectedDiscipline = 'Dressage'),
                          child: _toggleButton(
                              'Dressage', selectedDiscipline == 'Dressage'),
                        ),
                      ],
                    ),
                  ),
                  SizedBox(height: 20),
                  _scrollableStatsCard(),
                  // Unified Event Cards
                  ...filteredCategories.map((entry) {
                    String category = entry.key;
                    List<dynamic> categoryResults = entry.value;
                    int starts = categoryResults.length;
                    int wins = categoryResults
                        .where((r) =>
                            r['rank']?.toString() == "1" || r['rank'] == 1)
                        .length;
                    int top10 = categoryResults
                        .where((r) =>
                            r['rank'] != null &&
                            int.tryParse(r['rank'].toString()) != null &&
                            int.parse(r['rank'].toString()) <= 10)
                        .length;
                    double winPercentage =
                        starts > 0 ? (wins / starts) * 100 : 0;
                    double top10Percentage =
                        starts > 0 ? (top10 / starts) * 100 : 0;
                    int clears = categoryResults
                        .where((r) => r['cleared'] == true)
                        .length;
                    double clearRate = starts > 0 ? (clears / starts) * 100 : 0;
                    // For Dressage: use percentage field for best/average score
                    double bestScore = 0;
                    double avgScore = 0;
                    if (selectedDiscipline == 'Dressage') {
                      List<double> percentages = categoryResults
                          .map((r) =>
                              double.tryParse(
                                  (r['percentage'] ?? '0').toString()) ??
                              0)
                          .where((v) => v > 0)
                          .toList();
                      if (percentages.isNotEmpty) {
                        bestScore = percentages.reduce((a, b) => a > b ? a : b);
                        avgScore = percentages.reduce((a, b) => a + b) /
                            percentages.length;
                      }
                    }
                    if (selectedDiscipline == 'Dressage') {
                      // Dressage card layout
                      return Container(
                        margin: EdgeInsets.only(bottom: 16),
                        padding: EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: Colors.black,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: Colors.white12),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Event',
                                      style: TextStyle(
                                        color: Colors.white54,
                                        fontSize: 16,
                                      ),
                                    ),
                                    Text(
                                      category,
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 24,
                                      ),
                                    ),
                                  ],
                                ),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    Text(
                                      'Average Score',
                                      style: TextStyle(
                                        color: Colors.white54,
                                        fontSize: 16,
                                      ),
                                    ),
                                    SizedBox(height: 6),
                                    Row(
                                      children: [
                                        Container(
                                          width: 120,
                                          height: 10,
                                          decoration: BoxDecoration(
                                            color: Colors.white12,
                                            borderRadius:
                                                BorderRadius.circular(5),
                                          ),
                                          child: Stack(
                                            children: [
                                              FractionallySizedBox(
                                                widthFactor: avgScore / 100,
                                                child: Container(
                                                  decoration: BoxDecoration(
                                                    color: Color.fromRGBO(
                                                        158, 119, 237, 1),
                                                    borderRadius:
                                                        BorderRadius.circular(
                                                            5),
                                                  ),
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                        SizedBox(width: 10),
                                        Text(
                                          '${avgScore.toStringAsFixed(0)}%',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontWeight: FontWeight.w500,
                                            fontSize: 16,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            SizedBox(height: 24),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                _statColumn("Starts", "$starts"),
                                _statColumn("Wins", "$wins"),
                                _statColumn("Top 10 Finishes", "$top10"),
                              ],
                            ),
                            SizedBox(height: 24),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                _statColumn("Best Score (%)",
                                    "${bestScore.toStringAsFixed(0)}%"),
                                _statColumn("Win Percentage",
                                    "${winPercentage.toStringAsFixed(0)}%"),
                                _statColumn("Top 10 Finishes (%)",
                                    "${top10Percentage.toStringAsFixed(0)}%"),
                              ],
                            ),
                          ],
                        ),
                      );
                    } else {
                      // Jumping card layout
                      return Container(
                        margin: EdgeInsets.only(bottom: 16),
                        padding: EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: Colors.black,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: Colors.white12),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Event',
                                      style: TextStyle(
                                        color: Colors.white54,
                                        fontSize: 16,
                                      ),
                                    ),
                                    Text(
                                      category,
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 24,
                                      ),
                                    ),
                                  ],
                                ),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    Text(
                                      'Clear Rate',
                                      style: TextStyle(
                                        color: Colors.white54,
                                        fontSize: 16,
                                      ),
                                    ),
                                    SizedBox(height: 6),
                                    Row(
                                      children: [
                                        Container(
                                          width: 120,
                                          height: 10,
                                          decoration: BoxDecoration(
                                            color: Colors.white12,
                                            borderRadius:
                                                BorderRadius.circular(5),
                                          ),
                                          child: Stack(
                                            children: [
                                              FractionallySizedBox(
                                                widthFactor: clearRate / 100,
                                                child: Container(
                                                  decoration: BoxDecoration(
                                                    color: Color.fromRGBO(
                                                        158, 119, 237, 1),
                                                    borderRadius:
                                                        BorderRadius.circular(
                                                            5),
                                                  ),
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                        SizedBox(width: 10),
                                        Text(
                                          '${clearRate.toStringAsFixed(0)}%',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontWeight: FontWeight.w500,
                                            fontSize: 16,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            SizedBox(height: 24),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                _statColumn("Starts", "$starts"),
                                _statColumn("Wins", "$wins"),
                                _statColumn("Top 10 Finishes", "$top10"),
                              ],
                            ),
                            SizedBox(height: 24),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                _statColumn("Win Percentage",
                                    "${winPercentage.toStringAsFixed(0)}%"),
                                _statColumn("Top 10 Finishes (%)",
                                    "${top10Percentage.toStringAsFixed(0)}%"),
                              ],
                            ),
                          ],
                        ),
                      );
                    }
                  }).toList(),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _toggleButton(String label, bool selected) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 20, vertical: 10),
      decoration: BoxDecoration(
        color: selected ? Color.fromRGBO(55, 58, 65, 1) : Colors.transparent,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        label,
        style: AppTextStyles.thinTextStyle.copyWith(
          color: selected ? Colors.white : Colors.white54,
          letterSpacing: 2,
          fontSize: 14,
        ),
      ),
    );
  }

  Widget _statColumn(String label, String value) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Text(
            value,
            style: TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.w500,
              fontSize: 18,
            ),
          ),
          SizedBox(height: 2),
          Text(
            label,
            style: TextStyle(
              color: Colors.white54,
              fontSize: 13,
            ),
          ),
        ],
      ),
    );
  }

  Widget _scrollableStatsCard() {
    // Prepare data based on selectedDiscipline
    List<Map<String, dynamic>> stats = [];
    if (selectedDiscipline == 'Jumping') {
      final byHeight = <String, List<dynamic>>{};
      for (var r in _results) {
        if ((r['eventType'] ?? '').toLowerCase() != 'jumping') continue;
        String height = r['categoryName']?.toString() ?? '-';
        byHeight.putIfAbsent(height, () => []).add(r);
      }
      byHeight.forEach((height, results) {
        int starts = results.length;
        int clears = results.where((r) => r['cleared'] == true).length;
        double clearRate = starts > 0 ? (clears / starts) * 100 : 0;
        stats.add({
          'label': height,
          'percentage': clearRate,
        });
      });
    } else {
      final byEvent = <String, List<dynamic>>{};
      for (var r in _results) {
        if ((r['eventType'] ?? '').toLowerCase() != 'dressage') continue;
        String event = r['categoryName']?.toString() ?? '-';
        byEvent.putIfAbsent(event, () => []).add(r);
      }
      byEvent.forEach((event, results) {
        List<double> percentages = results
            .map((r) =>
                double.tryParse((r['percentage'] ?? '0').toString()) ?? 0)
            .where((v) => v > 0)
            .toList();
        double avgScore = percentages.isNotEmpty
            ? percentages.reduce((a, b) => a + b) / percentages.length
            : 0;
        stats.add({
          'label': event,
          'percentage': avgScore,
        });
      });
    }

    if (stats.isEmpty) {
      return SizedBox.shrink();
    }

    // Sort categories in ascending order
    stats.sort((a, b) {
      double aValue =
          double.tryParse(a['label'].replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
      double bValue =
          double.tryParse(b['label'].replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
      return aValue.compareTo(bValue);
    });

    // Listen to scroll and update current index
    void _onScroll() {
      if (_scrollController.hasClients && stats.isNotEmpty) {
        double itemWidth = 41; // width + margin (25 + 2*8)
        double screenWidth = MediaQuery.of(context).size.width;
        double centerOffset = _scrollController.offset + screenWidth / 2;
        int idx = (centerOffset / itemWidth - 0.5).floor();
        idx = idx.clamp(0, stats.length - 1);
        if (idx != _currentStatIndex) {
          setState(() {
            _currentStatIndex = idx;
          });
        }
      }
    }

    _scrollController.removeListener(_onScroll);
    _scrollController.addListener(_onScroll);

    // Center the initial item only once
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_hasCenteredOnce &&
          _scrollController.hasClients &&
          stats.isNotEmpty) {
        double itemWidth = 41;
        double screenWidth = MediaQuery.of(context).size.width;
        double initialOffset =
            (itemWidth * _currentStatIndex) - (screenWidth - itemWidth) / 2;
        if (_scrollController.offset != initialOffset && initialOffset >= 0) {
          _scrollController.jumpTo(initialOffset);
        }
        _hasCenteredOnce = true;
      }
    });

    return Container(
      margin: EdgeInsets.symmetric(vertical: 16),
      padding: EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.black,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            selectedDiscipline == 'Jumping'
                ? 'Average Clear Rate'
                : 'Average Scores',
            style: TextStyle(color: Colors.white54, fontSize: 18),
          ),
          SizedBox(height: 16),
          Container(
            height: 100,
            child: ListView.builder(
              controller: _scrollController,
              scrollDirection: Axis.horizontal,
              itemCount: stats.length,
              itemBuilder: (context, index) {
                final stat = stats[index];
                return Container(
                  width: 100,
                  margin: EdgeInsets.symmetric(horizontal: 8),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        '${stat['percentage'].toStringAsFixed(0)}%',
                        style: TextStyle(
                          color: selectedDiscipline == 'Jumping'
                              ? (stat['percentage'] < 60
                                  ? Colors.orange
                                  : Colors.cyanAccent)
                              : Colors.cyanAccent,
                          fontWeight: FontWeight.bold,
                          fontSize: 24,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        stat['label'],
                        style: TextStyle(color: Colors.white54, fontSize: 16),
                        textAlign: TextAlign.center,
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
          SizedBox(height: 12),
          // Scroll indicator bar
          Center(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(stats.length, (i) {
                double opacity = 0.3 +
                    0.7 *
                        (1 -
                            (i - _currentStatIndex).abs() / (stats.length / 2));
                opacity = opacity.clamp(0.2, 1.0);
                return AnimatedContainer(
                  duration: Duration(milliseconds: 200),
                  margin: EdgeInsets.symmetric(horizontal: 5),
                  width: 12,
                  height: 32,
                  decoration: BoxDecoration(
                      color: i == _currentStatIndex
                          ? Colors.white.withOpacity(1.0)
                          : Colors.white.withOpacity(opacity)),
                );
              }),
            ),
          ),
          SizedBox(height: 12),
          Center(
            child: Text(
              'Swipe to View',
              style: TextStyle(color: Colors.white54, fontSize: 16),
            ),
          ),
        ],
      ),
    );
  }
}
