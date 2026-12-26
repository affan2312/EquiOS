import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';

class ResultStatsScreen extends StatefulWidget {
  final String name;
  final String id;
  final String? imageUrl;
  final List<dynamic> results;
  final bool isRider;

  const ResultStatsScreen({
    super.key,
    required this.name,
    required this.id,
    this.imageUrl,
    required this.results,
    this.isRider = false,
  });

  @override
  State<ResultStatsScreen> createState() => _ResultStatsScreenState();
}

class _ResultStatsScreenState extends State<ResultStatsScreen> {
  String selectedDiscipline = 'Jumping'; // Default selection

  // Add a ScrollController to the state
  final ScrollController _scrollController = ScrollController();
  int _currentStatIndex = 0;
  bool _hasCenteredOnce = false;

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // Calculate stats
    int gold = widget.results
        .where(
            (r) => r['rank'] != null && int.tryParse(r['rank'].toString()) == 1)
        .length;
    int silver = widget.results
        .where(
            (r) => r['rank'] != null && int.tryParse(r['rank'].toString()) == 2)
        .length;
    int bronze = widget.results
        .where(
            (r) => r['rank'] != null && int.tryParse(r['rank'].toString()) == 3)
        .length;

    // Group by categoryName
    Map<String, List<dynamic>> byCategory = {};
    for (var r in widget.results) {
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

    // Sort categories in descending order based on numeric value in categoryName
    filteredCategories.sort((a, b) {
      double aValue =
          double.tryParse(a.key.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
      double bValue =
          double.tryParse(b.key.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
      return bValue.compareTo(aValue); // Descending order
    });

    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryBackground,
        forceMaterialTransparency: true,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              SizedBox(height: 8),
              // Profile
              CircleAvatar(
                radius: 48,
                backgroundColor: AppColors.primaryBackground,
                child: widget.imageUrl != null && widget.imageUrl!.isNotEmpty
                    ? ClipRRect(
                        borderRadius: BorderRadius.circular(48),
                        child: Image.network(
                          widget.imageUrl!,
                          fit: BoxFit.cover,
                        ),
                      )
                    : widget.isRider
                        ? Icon(
                            Icons.person,
                            size: 48,
                            color: Colors.white54,
                          )
                        : Image(
                            image: AssetImage(
                              'assets/images/horse.png',
                            ),
                            fit: BoxFit.cover,
                          ),
              ),
              SizedBox(height: 12),
              Text(
                widget.name,
                style: AppTextStyles.headingText
                    .copyWith(fontSize: 18, fontWeight: FontWeight.w500),
              ),
              Text(
                widget.id,
                style: AppTextStyles.headingText.copyWith(
                  fontSize: 18,
                  fontWeight: FontWeight.w500,
                  color: Color.fromRGBO(158, 119, 237, 1),
                ),
              ),
              Divider(color: AppColors.divider, height: 35),
              // Achievements Section
              Text(
                'Achievements',
                style: AppTextStyles.headingText
                    .copyWith(fontSize: 19, fontWeight: FontWeight.w500),
              ),
              SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _achievementTile('Gold', gold, [
                    Color.fromRGBO(255, 180, 0, 1),
                    Color.fromRGBO(255, 206, 0, 1),
                    Color.fromRGBO(255, 244, 0, 1)
                  ]),
                  _achievementTile('Silver', silver, [
                    Color.fromRGBO(168, 169, 173, 1),
                    Color.fromRGBO(192, 192, 195, 1),
                    Color.fromRGBO(227, 227, 227, 1)
                  ]),
                  _achievementTile('Bronze', bronze, [
                    Color.fromRGBO(103, 50, 8, 1),
                    Color.fromRGBO(219, 108, 43, 1)
                  ]),
                ],
              ),
              Divider(color: AppColors.divider, height: 32),
              // Jumping/Dressage Toggle
              Container(
                decoration: BoxDecoration(
                  color: AppColors.primaryBackground,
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
                        r['rank'] != null &&
                        int.tryParse(r['rank'].toString()) == 1)
                    .length;
                int top10 = categoryResults
                    .where((r) =>
                        r['rank'] != null &&
                        int.tryParse(r['rank'].toString()) != null &&
                        int.parse(r['rank'].toString()) <= 10)
                    .length;
                double winPercentage = starts > 0 ? (wins / starts) * 100 : 0;
                double top10Percentage =
                    starts > 0 ? (top10 / starts) * 100 : 0;
                int clears =
                    categoryResults.where((r) => r['cleared'] == true).length;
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
                  // Dressage card layout (matches screenshot)
                  return Container(
                    margin: EdgeInsets.only(bottom: 16),
                    padding: EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.primaryBackground,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.divider),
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
                                        borderRadius: BorderRadius.circular(5),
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
                                                    BorderRadius.circular(5),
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
                  // Jumping card layout (matches new screenshot)
                  return Container(
                    margin: EdgeInsets.only(bottom: 16),
                    padding: EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.primaryBackground,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.divider),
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
                                        borderRadius: BorderRadius.circular(5),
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
                                                    BorderRadius.circular(5),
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
    );
  }

  Widget _achievementTile(String label, int count, List<Color> colors) {
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: 30,
        vertical: 25,
      ),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(
          12,
        ),
        border: Border.all(
          color: AppColors.divider,
        ),
      ),
      child: Column(
        children: [
          Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              gradient: LinearGradient(
                colors: colors,
              ),
            ),
            child: CircleAvatar(
              backgroundColor: Colors.transparent,
              radius: 22,
              child: SvgPicture.asset(
                "assets/svg/Subtract.svg",
              ),
            ),
          ),
          SizedBox(height: 6),
          Text(
            '$count',
            style: TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.bold,
            ),
          ),
          Text(
            label,
            style: AppTextStyles.thinTextStyle,
          ),
        ],
      ),
    );
  }

  Widget _toggleButton(String label, bool selected) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 20, vertical: 10),
      decoration: BoxDecoration(
        color: selected ? AppColors.cardBackground : Colors.transparent,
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
      for (var r in widget.results) {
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
      for (var r in widget.results) {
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
        color: AppColors.primaryBackground,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.divider),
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
