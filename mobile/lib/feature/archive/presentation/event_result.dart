import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/services.dart';
import 'package:youtube_player_flutter/youtube_player_flutter.dart';
import 'package:pod_player/pod_player.dart';
import 'package:flutter/material.dart';
import 'dart:async';
import 'package:equios/feature/archive/repository/archive_repository.dart';
import 'package:equios/feature/archive/datasource/archive_datasource.dart';

class EventResult extends StatefulWidget {
  final String categoryId;
  final String videoUrl;
  final String description;
  final bool withAnalytics;
  final String? eventType;
  final String? initialTimestamp;

  const EventResult({
    super.key,
    required this.categoryId,
    required this.videoUrl,
    required this.description,
    required this.withAnalytics,
    this.eventType,
    this.initialTimestamp,
  });

  @override
  State<EventResult> createState() => _EventResultState();
}

class _EventResultState extends State<EventResult> {
  late Future<List<Map<String, dynamic>>> _resultsFuture;

  YoutubePlayerController? _youtubeController;
  PodPlayerController? _podController;
  bool isYoutube = false;
  late bool _showStartOrder; // Toggle between Start Order and Results
  int? _initialSeekSeconds;
  bool _didInitialSeek = false;

  String _extractYoutubeVideoId(String url) {
    final direct = YoutubePlayer.convertUrlToId(url) ?? '';
    if (direct.isNotEmpty) return direct;

    // Support youtube embed URLs: /embed/VIDEO_ID?...
    final match = RegExp(
      r'(?:embed/|v/|vi/|watch\?v=)([A-Za-z0-9_-]{6,})',
    ).firstMatch(url);
    if (match != null && match.groupCount >= 1) {
      return match.group(1) ?? '';
    }
    return '';
  }

  @override
  void initState() {
    super.initState();
    _showStartOrder = widget.withAnalytics;
    _resultsFuture = fetchResults();

    if (widget.withAnalytics &&
        widget.initialTimestamp != null &&
        widget.initialTimestamp!.trim().isNotEmpty) {
      _initialSeekSeconds = parseTimestampToSeconds(widget.initialTimestamp!);
    } else {
      _initialSeekSeconds = null;
    }

    if (widget.withAnalytics && widget.videoUrl.isNotEmpty) {
      isYoutube = widget.videoUrl.contains('youtube.com') ||
          widget.videoUrl.contains('youtu.be');
      if (isYoutube) {
        final videoId = _extractYoutubeVideoId(widget.videoUrl);
        if (videoId.isNotEmpty) {
          _youtubeController = YoutubePlayerController(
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
        } else {
          // Couldn't extract ID (e.g., unexpected embed format)
          isYoutube = false;
        }
      }

      if (!isYoutube) {
        _podController = PodPlayerController(
          playVideoFrom: PlayVideoFrom.network(widget.videoUrl),
          podPlayerConfig: const PodPlayerConfig(
            autoPlay: false,
            isLooping: false,
          ),
        )..initialise();
      }
    }

    // For non-YouTube players, try seeking after first frame.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_didInitialSeek &&
          _initialSeekSeconds != null &&
          widget.withAnalytics &&
          widget.videoUrl.isNotEmpty &&
          !isYoutube &&
          _podController != null) {
        seekToTimestamp(_initialSeekSeconds!);
        _didInitialSeek = true;
      }
    });
  }

  @override
  void dispose() {
    if (_youtubeController != null) {
      _youtubeController!.pause();
      _youtubeController!.dispose();
    }
    if (_podController != null) {
      _podController!.pause();
      _podController!.dispose();
    }
    super.dispose();
  }

  Future<List<Map<String, dynamic>>> fetchResults() async {
    final repo = ArchiveRepositoryImpl(
      archiveRemoteDatasource: ArchiveRemoteDatasourceImpl(),
    );
    final result = await repo.getArchiveResults(
      widget.categoryId,
      withAnalytics: widget.withAnalytics,
    );
    return result.fold((failure) => [], (response) {
      final data = response.data;
      if (data is! List) {
        return <Map<String, dynamic>>[];
      }

      final mapped = data
          .map<Map<String, dynamic>>((item) => _normalizeResultItem(item))
          .where((item) => item.isNotEmpty)
          .toList();

      return mapped;
    });
  }

  Map<String, dynamic> _normalizeResultItem(dynamic item) {
    if (item is! Map) {
      return <String, dynamic>{};
    }

    final Map<String, dynamic> map =
        item.map((key, value) => MapEntry(key.toString(), value));
    final normalized = Map<String, dynamic>.from(map);

    normalized['riderName'] =
        map['riderName'] ?? map['rider_name'] ?? normalized['riderName'] ?? '';
    normalized['horseName'] =
        map['horseName'] ?? map['horse_name'] ?? normalized['horseName'] ?? '';
    normalized['penality'] =
        map['penality'] ?? map['penalty'] ?? normalized['penality'] ?? 0;
    normalized['penalty_2'] = map['penalty_2'] ??
        map['penalty2'] ??
        map['penaltyTwo'] ??
        normalized['penalty_2'] ??
        0;
    normalized['duration'] =
        map['duration'] ?? map['time'] ?? normalized['duration'] ?? '';
    normalized['order'] =
        map['order'] ?? map['order_number'] ?? normalized['order'] ?? '';
    normalized['rank'] =
        map['rank'] ?? map['position'] ?? normalized['rank'] ?? '';
    normalized['timestamps'] =
        map['timestamps'] ?? map['timestamp'] ?? normalized['timestamps'] ?? '';
    normalized['percentage'] =
        map['percentage'] ?? map['score'] ?? normalized['percentage'] ?? '';

    return normalized;
  }

  String _formatScore(dynamic value) {
    if (value == null) {
      return '0';
    }
    final raw = value.toString();
    if (raw.isEmpty || raw.toLowerCase() == 'null') {
      return '0';
    }
    final numeric = double.tryParse(raw);
    if (numeric == null) {
      return raw;
    }
    if (numeric == numeric.roundToDouble()) {
      return numeric.toInt().toString();
    }
    final formatted = numeric.toStringAsFixed(2);
    return formatted
        .replaceFirst(RegExp(r'0+$'), '')
        .replaceFirst(RegExp(r'\.$'), '');
  }

  // Parse timestamp string like "1:54" or "3:34" to seconds
  int parseTimestampToSeconds(String timestamp) {
    if (timestamp.isEmpty) return 0;

    final parts = timestamp.split(':');
    if (parts.length == 2) {
      final minutes = int.tryParse(parts[0]) ?? 0;
      final seconds = int.tryParse(parts[1]) ?? 0;
      return minutes * 60 + seconds;
    }
    return 0;
  }

  // Seek video to specific timestamp
  void seekToTimestamp(int seconds) {
    if (!widget.withAnalytics || widget.videoUrl.isEmpty) return;

    if (isYoutube && _youtubeController != null) {
      _youtubeController!.seekTo(Duration(seconds: seconds));
    } else if (!isYoutube &&
        _podController != null &&
        widget.videoUrl.isNotEmpty) {
      _podController!.videoSeekTo(Duration(seconds: seconds));
    }
  }

  Widget buildVideoWidget() {
    if (!widget.withAnalytics) {
      return const SizedBox.shrink();
    }

    if (widget.videoUrl.isEmpty) {
      return Container(
        color: Colors.black,
        child: const Center(
          child: Icon(Icons.videocam_off, color: Colors.white, size: 48),
        ),
      );
    }
    if (isYoutube && _youtubeController != null) {
      final video = YoutubePlayer(
        controller: _youtubeController!,
        showVideoProgressIndicator: true,
        progressColors: const ProgressBarColors(
          playedColor: AppColors.accentGold,
          handleColor: AppColors.secondaryGold,
        ),
        onReady: () {
          if (!_didInitialSeek &&
              _initialSeekSeconds != null &&
              widget.withAnalytics &&
              widget.videoUrl.isNotEmpty) {
            seekToTimestamp(_initialSeekSeconds!);
            _didInitialSeek = true;
          }

          _youtubeController!.addListener(() {
            if (mounted) setState(() {});
          });
        },
        onEnded: (data) {
          _youtubeController!.pause();
        },
        aspectRatio: 16 / 9,
      );

      return video;
    } else if (_podController != null) {
      final video = AspectRatio(
        aspectRatio: 16 / 9,
        child: PodVideoPlayer(
          controller: _podController!,
          podProgressBarConfig: const PodProgressBarConfig(
            padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            playingBarColor: AppColors.accentGold,
            backgroundColor: AppColors.divider,
            bufferedBarColor: AppColors.secondaryText,
          ),
          podPlayerLabels: const PodPlayerLabels(
            play: 'Play',
            pause: 'Pause',
            error: 'Error',
          ),
        ),
      );

      return video;
    } else {
      return Center(
        child: CircularProgressIndicator(color: AppColors.accentGold),
      );
    }
  }

  makePortait() async {
    await SystemChrome.setPreferredOrientations([
      DeviceOrientation.portraitUp,
      DeviceOrientation.portraitDown,
    ]);
  }

  Widget _buildBody() {
    return Column(
      children: [
        _buildFixedHeader(),
        Expanded(child: _buildScrollableResults()),
      ],
    );
  }

  Widget _buildFixedHeader() {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.withAnalytics)
          SizedBox(
            height: 220,
            width: double.infinity,
            child: Stack(
              fit: StackFit.expand,
              children: [
                Positioned.fill(child: buildVideoWidget()),
                Positioned(
                  top: 16,
                  left: 16,
                  child: CircleAvatar(
                    backgroundColor: Colors.black54,
                    child: IconButton(
                      icon: const Icon(Icons.arrow_back,
                          color: AppColors.primaryText),
                      onPressed: () {
                        makePortait();
                        Navigator.of(context).pop();
                      },
                    ),
                  ),
                ),
              ],
            ),
          ),
        Container(
          color: AppColors.primaryBackground,
          width: double.infinity,
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (!widget.withAnalytics)
                Align(
                  alignment: Alignment.centerLeft,
                  child: CircleAvatar(
                    backgroundColor: Colors.black54,
                    child: IconButton(
                      icon: const Icon(Icons.arrow_back,
                          color: AppColors.primaryText),
                      onPressed: () {
                        makePortait();
                        Navigator.of(context).pop();
                      },
                    ),
                  ),
                ),
              if (!widget.withAnalytics) const SizedBox(height: 16),
              if (widget.eventType != null && widget.eventType!.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(bottom: 16),
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: AppColors.accentGold),
                    ),
                    child: Text(
                      (widget.eventType ?? '').toUpperCase(),
                      style: const TextStyle(
                        color: AppColors.accentGold,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 1,
                      ),
                    ),
                  ),
                ),
              Text(
                'Description',
                style: AppTextStyles.headingText.copyWith(fontSize: 16),
              ),
              const SizedBox(height: 8),
              Text(
                widget.description,
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: AppColors.secondaryText,
                ),
              ),
              const SizedBox(height: 16),
              if (widget.withAnalytics) ...[
                Row(
                  children: [
                    GestureDetector(
                      onTap: () => setState(() => _showStartOrder = true),
                      child: Column(
                        children: [
                          Text(
                            'START ORDER',
                            style: TextStyle(
                              color: _showStartOrder
                                  ? AppColors.accentGold
                                  : AppColors.secondaryText,
                              fontWeight: FontWeight.w600,
                              fontSize: 14,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Container(
                            height: 3,
                            width: 100,
                            decoration: BoxDecoration(
                              color: _showStartOrder
                                  ? AppColors.accentGold
                                  : Colors.transparent,
                              borderRadius: BorderRadius.circular(2),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 24),
                    GestureDetector(
                      onTap: () => setState(() => _showStartOrder = false),
                      child: Column(
                        children: [
                          Text(
                            'RESULTS',
                            style: TextStyle(
                              color: !_showStartOrder
                                  ? AppColors.accentGold
                                  : AppColors.secondaryText,
                              fontWeight: FontWeight.w600,
                              fontSize: 14,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Container(
                            height: 3,
                            width: 80,
                            decoration: BoxDecoration(
                              color: !_showStartOrder
                                  ? AppColors.accentGold
                                  : Colors.transparent,
                              borderRadius: BorderRadius.circular(2),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
              ] else ...[
                Text(
                  'Results',
                  style: AppTextStyles.headingText.copyWith(fontSize: 18),
                ),
                const SizedBox(height: 16),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildScrollableResults() {
    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 24),
      child: Stack(
        children: [
          FutureBuilder<List<Map<String, dynamic>>>(
            future: _resultsFuture,
            builder: (context, snapshot) {
              if (snapshot.connectionState == ConnectionState.waiting) {
                return Center(
                  child: CircularProgressIndicator(color: AppColors.accentGold),
                );
              }
              if (!snapshot.hasData || snapshot.data!.isEmpty) {
                return Center(
                  child: Text(
                    'No data found',
                    style: TextStyle(color: AppColors.secondaryText),
                  ),
                );
              }
              final results = List<Map<String, dynamic>>.from(snapshot.data!);
              if (widget.withAnalytics && _showStartOrder) {
                results.sort((a, b) {
                  final orderA = a['order']?.toString() ?? '';
                  final orderB = b['order']?.toString() ?? '';
                  final numA = int.tryParse(orderA) ?? 0;
                  final numB = int.tryParse(orderB) ?? 0;
                  return numA.compareTo(numB);
                });
              } else {
                results.sort((a, b) {
                  final rankA = a['rank']?.toString().trim() ?? '';
                  final rankB = b['rank']?.toString().trim() ?? '';
                  final isSpecial =
                      (String value) => value == 'RET' || value == 'EL';
                  if (isSpecial(rankA) && isSpecial(rankB)) return 0;
                  if (isSpecial(rankA)) return 1;
                  if (isSpecial(rankB)) return -1;
                  final numA = double.tryParse(rankA) ?? double.infinity;
                  final numB = double.tryParse(rankB) ?? double.infinity;
                  final rankComparison = numA.compareTo(numB);
                  if (rankComparison != 0) return rankComparison;
                  if (rankA != rankB) return rankA.compareTo(rankB);
                  final penaltyA = double.tryParse(
                        a['penality']?.toString() ?? '',
                      ) ??
                      0;
                  final penaltyB = double.tryParse(
                        b['penality']?.toString() ?? '',
                      ) ??
                      0;
                  final penaltyComparison = penaltyA.compareTo(penaltyB);
                  if (penaltyComparison != 0) return penaltyComparison;
                  final durationA = double.tryParse(
                        a['duration']?.toString() ?? '',
                      ) ??
                      double.infinity;
                  final durationB = double.tryParse(
                        b['duration']?.toString() ?? '',
                      ) ??
                      double.infinity;
                  return durationA.compareTo(durationB);
                });
              }
              final isDressageForHeader =
                  (widget.eventType ?? '').toLowerCase() == 'dressage';
              final listView =
                  _buildResultsListView(results, isDressageForHeader);
              final resultsContent = _buildResultsContent(
                listView,
                results,
                isDressageForHeader,
              );
              return resultsContent;
            },
          ),
        ],
      ),
    );
  }

  Widget _buildResultsListView(
    List<Map<String, dynamic>> results,
    bool isDressageForHeader,
  ) {
    return ListView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: results.length,
      itemBuilder: (context, index) {
        final result = results[index];
        final timestampString = result['timestamps']?.toString() ?? '';
        final hasTimestamp = timestampString.isNotEmpty;
        final rank = result['rank']?.toString() ?? '';
        final isTimestampInteractive =
            widget.withAnalytics && hasTimestamp && widget.videoUrl.isNotEmpty;
        final canSeekTimestamp = isTimestampInteractive;
        final isDressage = (widget.eventType ?? '').toLowerCase() == 'dressage';
        final penaltyOne = result['penality'];
        final penaltyTwo = result['penalty_2'];
        final penaltyDisplay =
            '${_formatScore(penaltyOne)} - ${_formatScore(penaltyTwo)}';
        final penaltyValue = double.tryParse(penaltyOne?.toString() ?? '') ?? 0;
        final percentageValue = result['percentage'];
        final percentageDisplay =
            percentageValue != null ? _formatScore(percentageValue) : '0';
        final durationText = _formatScore(result['duration']);
        final showDuration = durationText.isNotEmpty && durationText != '0';
        final orderStr = result['order']?.toString().trim() ?? '';
        // START ORDER tab: show starting order on the left; RESULTS tab: show rank.
        final leftColumnText = _showStartOrder
            ? (orderStr.isNotEmpty ? orderStr : '—')
            : (rank.isNotEmpty ? rank : orderStr);
        final isTopPosition =
            !_showStartOrder && (rank == '1' || rank == '2' || rank == '3');
        final isGoldRankOne = !_showStartOrder && rank == '1';
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Container(
            padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.secondarySurface,
                borderRadius: BorderRadius.circular(14),
                boxShadow: isTopPosition
                    ? [
                        BoxShadow(
                          color: AppColors.accentGold.withValues(alpha: 0.1),
                          blurRadius: 8,
                          offset: const Offset(0, 2),
                        ),
                      ]
                    : null,
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SizedBox(
                    width: 36,
                    child: Text(
                      leftColumnText,
                      style: TextStyle(
                        color: isGoldRankOne
                            ? AppColors.accentGold
                            : AppColors.primaryText,
                        fontWeight: FontWeight.bold,
                        fontSize: isGoldRankOne ? 24 : 18,
                      ),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        GestureDetector(
                          onTap: canSeekTimestamp
                              ? () {
                                  final seconds =
                                      parseTimestampToSeconds(timestampString);
                                  seekToTimestamp(seconds);
                                }
                              : null,
                          child: Text(
                            result['riderName'] ?? '',
                            style: TextStyle(
                              color: AppColors.primaryText,
                              fontWeight: FontWeight.w600,
                              fontSize: 16,
                              decoration: canSeekTimestamp
                                  ? TextDecoration.underline
                                  : TextDecoration.none,
                            ),
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          result['horseName'] ?? '',
                          style: const TextStyle(
                            color: AppColors.secondaryText,
                            fontSize: 14,
                            fontStyle: FontStyle.italic,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (!_showStartOrder)
                    SizedBox(
                      width: 50,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          if (isDressage)
                            Text(
                              '$percentageDisplay%',
                              style: const TextStyle(
                                color: AppColors.primaryText,
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                              ),
                            )
                          else
                            Text(
                              penaltyDisplay,
                              style: TextStyle(
                                color: penaltyValue > 0
                                    ? Colors.red
                                    : AppColors.accentGold,
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                              ),
                            ),
                        ],
                      ),
                    ),
                  if (!_showStartOrder) const SizedBox(width: 8),
                  if (!_showStartOrder)
                    SizedBox(
                      width: 48,
                      child: Align(
                        alignment: Alignment.centerRight,
                        child: showDuration && !isDressage
                            ? Text(
                                durationText,
                                style: const TextStyle(
                                  color: AppColors.primaryText,
                                  fontSize: 14,
                                ),
                              )
                            : const SizedBox.shrink(),
                      ),
                    ),
                ],
              ),
            ),
          );
      },
    );
  }

  Widget _buildResultsContent(
    Widget listView,
    List<Map<String, dynamic>> results,
    bool isDressageForHeader,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (_showStartOrder)
          Padding(
            padding: const EdgeInsets.only(bottom: 12, left: 4, right: 4),
            child: Row(
              children: [
                SizedBox(
                  width: 36,
                  child: Text(
                    'ORD',
                    style: TextStyle(
                      color: AppColors.mutedText,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'RIDER & HORSE',
                    style: TextStyle(
                      color: AppColors.mutedText,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
              ],
            ),
          ),
        if (!_showStartOrder)
          Padding(
            padding: const EdgeInsets.only(bottom: 12, left: 4, right: 4),
            child: Row(
              children: [
                SizedBox(
                  width: 36,
                  child: Text(
                    'RK',
                    style: TextStyle(
                      color: AppColors.mutedText,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'RIDER & HORSE',
                    style: TextStyle(
                      color: AppColors.mutedText,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
                SizedBox(
                  width: 50,
                  child: Text(
                    isDressageForHeader ? 'SCORE' : 'PEN',
                    style: TextStyle(
                      color: AppColors.mutedText,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                SizedBox(
                  width: 48,
                  child: Text(
                    'TIME',
                    style: TextStyle(
                      color: AppColors.mutedText,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
              ],
            ),
          ),
        listView,
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: WillPopScope(
        onWillPop: () async {
          makePortait();
          return true;
        },
        child: Scaffold(
          backgroundColor: AppColors.primaryBackground,
          body: _buildBody(),
        ),
      ),
    );
  }
}
