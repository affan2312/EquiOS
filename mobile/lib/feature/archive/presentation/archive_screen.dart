import 'dart:async';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:equios/feature/archive/datasource/archive_datasource.dart';
import 'package:equios/feature/archive/datasource/archive_search_datasource.dart';
import 'package:equios/feature/archive/models/archive_search_result.dart';
import 'package:equios/feature/archive/presentation/event_category.dart';
import 'package:equios/feature/archive/presentation/event_result.dart';
import 'package:equios/feature/archive/repository/archive_repository.dart';
import 'package:equios/feature/archive/repository/archive_search_repository.dart';
import 'package:equios/feature/stats/datasource/stats_datasource.dart';
import 'package:equios/feature/stats/repository/stats_repository.dart';
import 'package:equios/utils/analytics_mixin.dart';
import 'package:equios/widget/main_shell_scope.dart';
import 'package:equios/widget/profile_nav_avatar.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

class _ParticipationRow {
  final String competitionCategory;
  final String categoryId;
  final String riderName;
  final String horseName;
  final String rank;
  final String timestamp;
  final String videoUrl;

  const _ParticipationRow({
    required this.competitionCategory,
    required this.categoryId,
    required this.riderName,
    required this.horseName,
    required this.rank,
    required this.timestamp,
    required this.videoUrl,
  });
}

class _ParticipationEventGroup {
  final String groupKey;
  final String eventName;
  final String eventDate;
  final DateTime? sortDate;
  final List<_ParticipationRow> rows;

  const _ParticipationEventGroup({
    required this.groupKey,
    required this.eventName,
    required this.eventDate,
    required this.sortDate,
    required this.rows,
  });
}

class ArchiveScreen extends StatefulWidget {
  const ArchiveScreen({super.key});

  @override
  State<ArchiveScreen> createState() => _ArchiveScreenState();
}

class _ArchiveScreenState extends State<ArchiveScreen> with AnalyticsMixin {
  late Future<List<Map<String, dynamic>>> _eventsFuture;
  bool _isSearching = false;
  final TextEditingController _searchController = TextEditingController();
  Timer? _debounceTimer;
  static const _debounceDuration = Duration(milliseconds: 400);

  List<ArchiveSearchResult> _searchResults = [];
  bool _isSearchLoading = false;
  String _lastSearchQuery = '';

  String? _expandedSearchKey; // only one top-level accordion expanded
  final Map<String, List<_ParticipationEventGroup>> _horseParticipationCache =
      {};
  final Map<String, List<_ParticipationEventGroup>> _riderParticipationCache =
      {};
  final Map<String, List<Map<String, dynamic>>> _eventCategoriesCache = {};
  final Map<String, List<Map<String, dynamic>>> _eventCategoryResultsCache = {};

  final Set<String> _loadingKeys = {};

  final _archiveSearchRepo = ArchiveSearchRepositoryImpl(
    archiveSearchDatasource: ArchiveSearchDatasourceImpl(
      archiveDatasource: ArchiveRemoteDatasourceImpl(),
      statsDatasource: StatsRemoteDatasourceImpl(),
    ),
  );

  final Map<String, List<Map<String, dynamic>>> _eventIdCategoriesCache = {};
  final Set<String> _eventGroupTapLoading = {};

  @override
  void initState() {
    super.initState();
    initializeAnalytics('Archive');
    _eventsFuture = fetchEvents();
  }

  @override
  void dispose() {
    _debounceTimer?.cancel();
    _searchController.dispose();
    super.dispose();
  }

  Future<List<Map<String, dynamic>>> fetchEvents() async {
    final repo = ArchiveRepositoryImpl(
      archiveRemoteDatasource: ArchiveRemoteDatasourceImpl(),
    );
    final result = await repo.getArchive();
    return result.fold((failure) => [], (response) {
      final data = response.data as List<dynamic>;
      final events = data.cast<Map<String, dynamic>>();
      events.sort((a, b) {
        final dateA = DateTime.parse(a['event_date'] ?? '');
        final dateB = DateTime.parse(b['event_date'] ?? '');
        return dateB.compareTo(dateA);
      });
      return events;
    });
  }

  void _onSearchChanged(String value) {
    _debounceTimer?.cancel();
    if (value.trim().isEmpty) {
      setState(() {
        _searchResults = [];
        _isSearchLoading = false;
        _lastSearchQuery = '';
      });
      return;
    }
    setState(() => _isSearchLoading = true);
    _debounceTimer = Timer(_debounceDuration, () => _performSearch(value));
  }

  Future<void> _performSearch(String query) async {
    if (query.trim().isEmpty) return;
    _lastSearchQuery = query;
    final results = await _archiveSearchRepo.search(query);
    if (mounted && _lastSearchQuery == query) {
      setState(() {
        _searchResults = results;
        _isSearchLoading = false;
        _expandedSearchKey = null; // collapse accordions on new query
      });
      trackEvent('archive_search', additionalData: {
        'query': query,
        'horses_count': results
            .where((r) => r.entityType == ArchiveSearchEntityType.horse)
            .length,
        'riders_count': results
            .where((r) => r.entityType == ArchiveSearchEntityType.rider)
            .length,
        'events_count': results
            .where((r) => r.entityType == ArchiveSearchEntityType.event)
            .length,
      });
    }
  }

  String formatDate(String date) {
    try {
      final dt = DateTime.parse(date);
      return DateFormat('dd MMM yyyy').format(dt);
    } catch (_) {
      return date;
    }
  }

  Future<List<Map<String, dynamic>>> _getAllEvents() async {
    return await _eventsFuture;
  }

  String? _tryFindEventIdForGroup({
    required List<Map<String, dynamic>> events,
    required String eventName,
    required String eventDateLabel,
  }) {
    final targetDate = _tryParseDate(eventDateLabel);
    final nameLower = eventName.trim().toLowerCase();

    for (final e in events) {
      final name = (e['event_name'] ?? '').toString().trim().toLowerCase();
      if (name.isNotEmpty && name != nameLower) continue;

      final rawDate = (e['event_date'] ?? '').toString();
      if (targetDate != null) {
        final parsed = _tryParseDate(rawDate);
        if (parsed == null) continue;
        final sameDay = parsed.year == targetDate.year &&
            parsed.month == targetDate.month &&
            parsed.day == targetDate.day;
        if (sameDay) {
          return (e['id'] ?? '').toString();
        }
      } else {
        if (rawDate == eventDateLabel) {
          return (e['id'] ?? '').toString();
        }
      }
    }
    return null;
  }

  bool _parseWithAnalyticsFlag(dynamic value) {
    if (value == null) return true;
    if (value is bool) return value;
    if (value is num) return value != 0;
    if (value is String) {
      final normalized = value.trim().toLowerCase();
      if (normalized == 'true' || normalized == '1') return true;
      if (normalized == 'false' || normalized == '0') return false;
    }
    return true;
  }

  List<ArchiveSearchResult> _getResultsByType(ArchiveSearchEntityType type) {
    return _searchResults.where((r) => r.entityType == type).toList();
  }

  String _accordionKeyFor(ArchiveSearchResult result) {
    final id = (result.data['id'] ?? result.data['event_id'] ?? '').toString();
    switch (result.entityType) {
      case ArchiveSearchEntityType.horse:
        return 'horse:$id';
      case ArchiveSearchEntityType.rider:
        return 'rider:$id';
      case ArchiveSearchEntityType.event:
        return 'event:$id';
    }
  }

  String _pickString(Map<String, dynamic> map, List<String> keys) {
    for (final k in keys) {
      final v = map[k];
      final extracted = _extractNameValue(v);
      if (extracted.isNotEmpty) return extracted;
    }
    return '';
  }

  String _extractNameValue(dynamic value) {
    if (value == null) return '';
    if (value is String) {
      final s = value.trim();
      if (s.isEmpty || s.toLowerCase() == 'null') return '';
      return s;
    }
    if (value is num || value is bool) {
      return value.toString();
    }
    if (value is Map) {
      final nested = value.cast<String, dynamic>();
      const candidateKeys = [
        'name',
        'title',
        'horseName',
        'horse_name',
        'horseUsed',
        'horse_used',
        'riderName',
        'rider_name',
        'rider_full_name',
        'eventName',
        'event_name',
        'eventTitle',
        'event_title',
        'eventDate',
        'event_date',
        'eventTimestamp',
        'event_timestamp',
        'eventTime',
        'event_time',
      ];

      for (final k in candidateKeys) {
        final nestedValue = nested[k];
        final s = _extractNameValue(nestedValue);
        if (s.isNotEmpty) return s;
      }
      return '';
    }
    // For other dynamic types (lists, complex objects), return empty to avoid
    // rendering "Instance of ..." strings.
    return '';
  }

  DateTime? _tryParseDate(String raw) {
    if (raw.trim().isEmpty) return null;
    try {
      // Handles ISO timestamps and date-only strings
      return DateTime.tryParse(raw) ??
          DateTime.tryParse(raw.replaceAll(' ', 'T'));
    } catch (_) {
      return null;
    }
  }

  _ParticipationRow _normalizeParticipationRow(Map<String, dynamic> item) {
    final rank = _pickString(item, ['rank', 'position', 'place']);
    final category = _pickString(
      item,
      ['categoryName', 'category', 'competition_category', 'event_type'],
    );
    final categoryId = _pickString(item, [
      'category_id',
      'categoryId',
      'category',
    ]);
    final riderName = _pickString(item, [
      'riderName',
      'rider_name',
      'rider',
      'rider_full_name',
    ]);
    final horseName = _pickString(item, [
      'horseName',
      'horse_name',
      'horse',
      'horse_used',
      'horseUsed',
      'horse_used_name',
      'horseUsedName',
      'horse_full_name',
      'horseFullName',
      'horseDisplayName',
      'horse_display_name',
    ]);
    final timestamp = _pickString(item, [
      'timestamps',
      'timestamp',
      'time',
    ]);

    final videoUrl = _pickString(item, [
      'video_url',
      'videoUrl',
    ]);

    return _ParticipationRow(
      competitionCategory: category,
      categoryId: categoryId,
      riderName: riderName,
      horseName: horseName,
      rank: rank,
      timestamp: timestamp,
      videoUrl: videoUrl,
    );
  }

  List<_ParticipationEventGroup> _groupParticipationByEvent(
    List<Map<String, dynamic>> items,
  ) {
    final Map<String, List<_ParticipationRow>> grouped = {};
    final Map<String, DateTime?> sortDates = {};
    final Map<String, String> eventNames = {};
    final Map<String, String> eventDates = {};

    for (final item in items) {
      final eventName = _pickString(item, [
        'eventName',
        'event_name',
        'eventTitle',
        'event_title',
        // Some backends provide only `eventType` for the event label.
        'eventType',
        'event_type',
      ]);
      final eventDateRaw = _pickString(item, [
        'event_date',
        'eventDate',
        'event_timestamp',
        'eventTimestamp',
        'event_time',
        'eventTime',
        'date',
        'start_time',
        'startTime',
        'time',
        'timestamp',
        'timestamps',
        'duration',
      ]);
      final eventDateLabel = eventDateRaw.isNotEmpty
          ? eventDateRaw
          : _pickString(item, [
              'timestamp',
              'timestamps',
              'time',
              'duration',
            ]);
      final sortDate = _tryParseDate(eventDateRaw);

      final groupKey =
          '${eventName.isNotEmpty ? eventName : 'Event'}|$eventDateLabel';
      grouped.putIfAbsent(groupKey, () => []);
      sortDates[groupKey] = sortDate;
      eventNames[groupKey] = eventName.isNotEmpty ? eventName : 'Event';
      eventDates[groupKey] = eventDateLabel;

      grouped[groupKey]!.add(_normalizeParticipationRow(item));
    }

    final groups = grouped.entries.map((e) {
      return _ParticipationEventGroup(
        groupKey: e.key,
        eventName: eventNames[e.key] ?? 'Event',
        eventDate: eventDates[e.key] ?? '',
        sortDate: sortDates[e.key],
        rows: e.value,
      );
    }).toList();

    groups.sort((a, b) {
      final ad = a.sortDate;
      final bd = b.sortDate;
      if (ad == null && bd == null) return b.eventDate.compareTo(a.eventDate);
      if (ad == null) return 1;
      if (bd == null) return -1;
      return bd.compareTo(ad);
    });

    return groups;
  }

  void _toggleExpanded(ArchiveSearchResult result) {
    final key = _accordionKeyFor(result);
    setState(() {
      _expandedSearchKey = (_expandedSearchKey == key) ? null : key;
    });
    if (_expandedSearchKey == key) {
      _ensureParticipationLoaded(result);
    }
  }

  Future<void> _ensureParticipationLoaded(ArchiveSearchResult result) async {
    final key = _accordionKeyFor(result);
    if (_loadingKeys.contains(key)) return;

    switch (result.entityType) {
      case ArchiveSearchEntityType.horse:
        if (_horseParticipationCache.containsKey(key)) return;
        break;
      case ArchiveSearchEntityType.rider:
        if (_riderParticipationCache.containsKey(key)) return;
        break;
      case ArchiveSearchEntityType.event:
        if (_eventCategoriesCache.containsKey(key)) return;
        break;
    }

    setState(() => _loadingKeys.add(key));
    try {
      switch (result.entityType) {
        case ArchiveSearchEntityType.horse:
          await _loadHorseParticipation(result.data, key);
          break;
        case ArchiveSearchEntityType.rider:
          await _loadRiderParticipation(result.data, key);
          break;
        case ArchiveSearchEntityType.event:
          await _loadEventCategories(result.data, key);
          break;
      }
    } finally {
      if (mounted) setState(() => _loadingKeys.remove(key));
    }
  }

  Future<void> _loadHorseParticipation(
      Map<String, dynamic> horse, String key) async {
    final repo = StatsRepositoryImpl(
      statsRemoteDatasource: StatsRemoteDatasourceImpl(),
    );
    final horseId =
        horse['id']?.toString() ?? horse['horse_id']?.toString() ?? '';
    if (horseId.isEmpty) {
      _horseParticipationCache[key] = const [];
      return;
    }

    final response = await repo.getHorseResults(horseId);
    response.fold(
      (failure) => _horseParticipationCache[key] = const [],
      (success) {
        final data = success.data;
        final list = data is List
            ? data
                .whereType<Map>()
                .map((e) => Map<String, dynamic>.from(e))
                .toList()
            : <Map<String, dynamic>>[];
        _horseParticipationCache[key] = _groupParticipationByEvent(list);
      },
    );
  }

  Future<void> _loadRiderParticipation(
      Map<String, dynamic> rider, String key) async {
    final repo = StatsRepositoryImpl(
      statsRemoteDatasource: StatsRemoteDatasourceImpl(),
    );
    final riderIdRaw = rider['id']?.toString() ?? '';
    final riderId = int.tryParse(riderIdRaw);
    if (riderId == null) {
      _riderParticipationCache[key] = const [];
      return;
    }

    final response = await repo.getRiderResults(riderId);
    response.fold(
      (failure) => _riderParticipationCache[key] = const [],
      (success) {
        final data = success.data;
        final list = data is List
            ? data
                .whereType<Map>()
                .map((e) => Map<String, dynamic>.from(e))
                .toList()
            : <Map<String, dynamic>>[];
        _riderParticipationCache[key] = _groupParticipationByEvent(list);
      },
    );
  }

  Future<void> _loadEventCategories(
      Map<String, dynamic> event, String key) async {
    final repo = ArchiveRepositoryImpl(
      archiveRemoteDatasource: ArchiveRemoteDatasourceImpl(),
    );
    final eventId =
        event['id']?.toString() ?? event['event_id']?.toString() ?? '';
    if (eventId.isEmpty) {
      _eventCategoriesCache[key] = const [];
      return;
    }

    final result = await repo.getArchiveCategories(eventId);
    result.fold(
      (failure) => _eventCategoriesCache[key] = const [],
      (success) {
        final data = success.data;
        final list = data is List
            ? data
                .whereType<Map>()
                .map((e) => Map<String, dynamic>.from(e))
                .toList()
            : <Map<String, dynamic>>[];
        _eventCategoriesCache[key] = list;
      },
    );
  }

  String _eventCategoryResultsKey(String eventKey, String categoryId) {
    return 'event_cat:$eventKey:$categoryId';
  }

  Future<void> _ensureEventCategoryResultsLoaded({
    required String eventKey,
    required String categoryId,
  }) async {
    final resultsKey = _eventCategoryResultsKey(eventKey, categoryId);
    if (_eventCategoryResultsCache.containsKey(resultsKey) ||
        _loadingKeys.contains(resultsKey)) {
      return;
    }

    setState(() => _loadingKeys.add(resultsKey));
    try {
      final repo = ArchiveRepositoryImpl(
        archiveRemoteDatasource: ArchiveRemoteDatasourceImpl(),
      );
      final result = await repo.getArchiveResults(categoryId);
      result.fold(
        (failure) => _eventCategoryResultsCache[resultsKey] = const [],
        (success) {
          final data = success.data;
          final list = data is List
              ? data
                  .whereType<Map>()
                  .map((e) => Map<String, dynamic>.from(e))
                  .toList()
              : <Map<String, dynamic>>[];
          _eventCategoryResultsCache[resultsKey] = list;
        },
      );
    } finally {
      if (mounted) setState(() => _loadingKeys.remove(resultsKey));
    }
  }

  Future<List<Map<String, dynamic>>> _fetchEventCategoryResults({
    required String eventKey,
    required String categoryId,
  }) async {
    final resultsKey = _eventCategoryResultsKey(eventKey, categoryId);
    if (_eventCategoryResultsCache.containsKey(resultsKey)) {
      return _eventCategoryResultsCache[resultsKey]!;
    }
    await _ensureEventCategoryResultsLoaded(
      eventKey: eventKey,
      categoryId: categoryId,
    );
    return _eventCategoryResultsCache[resultsKey] ?? const [];
  }

  @override
  Widget build(BuildContext context) {
    final VoidCallback? openProfile =
        MainShellScope.maybeOf(context)?.onOpenProfile;

    // Approximate trailing actions width so [centerTitle] keeps "Events" visually centered
    // (search ~48px + profile ~52px when logged in).
    final double titleBalanceWidth = openProfile != null ? 100.0 : 52.0;

    // Reserve space for [MainScreen]'s overlay hamburger so the search field
    // border does not sit under the menu icon.
    const double searchModeLeadingWidth = 56;

    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      appBar: AppBar(
        elevation: 0,
        backgroundColor: AppColors.primaryBackground,
        automaticallyImplyLeading: false,
        centerTitle: !_isSearching,
        toolbarHeight: _isSearching ? kToolbarHeight + 10 : kToolbarHeight,
        titleSpacing: _isSearching ? 0 : null,
        leadingWidth: _isSearching ? searchModeLeadingWidth : titleBalanceWidth,
        leading: _isSearching
            ? const SizedBox(width: searchModeLeadingWidth)
            : IgnorePointer(
                ignoring: true,
                child: SizedBox(width: titleBalanceWidth),
              ),
        title: _isSearching
            ? Padding(
                padding: const EdgeInsets.fromLTRB(0, 6, 3, 6),
                child: TextFormField(
                  controller: _searchController,
                  autofocus: true,
                  style: const TextStyle(color: AppColors.primaryText),
                  decoration: InputDecoration(
                    hintText: 'Search horses, riders, events...',
                    hintStyle: const TextStyle(color: AppColors.mutedText),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide(color: AppColors.divider),
                    ),
                    filled: true,
                    fillColor: AppColors.cardBackground,
                    suffixIcon: IconButton(
                      icon:
                          const Icon(Icons.close, color: AppColors.primaryText),
                      onPressed: () {
                        setState(() {
                          _isSearching = false;
                          _searchController.clear();
                          _searchResults = [];
                          _isSearchLoading = false;
                        });
                        trackEvent('search_close');
                      },
                    ),
                  ),
                  onChanged: (value) {
                    _onSearchChanged(value);
                    if (value.isNotEmpty) {
                      trackEvent('search_input', additionalData: {
                        'search_term': value,
                        'search_length': value.length,
                      });
                    }
                  },
                ),
              )
            : Text(
                'Events',
                style: AppTextStyles.eventText.copyWith(
                  color: AppColors.accentGold,
                ),
              ),
        // AppBar actions: first item sits next to the title, last is outermost
        // (far right). Order = [search, profile] → search just left of profile.
        actions: !_isSearching
            ? <Widget>[
                IconButton(
                  icon: const Icon(Icons.search, color: AppColors.accentGold),
                  onPressed: () {
                    setState(() => _isSearching = true);
                    trackEvent('search_open');
                  },
                ),
                if (openProfile != null)
                  Padding(
                    padding: const EdgeInsetsDirectional.only(
                      start: 4,
                      end: 8,
                    ),
                    child: Center(
                      child: ProfileNavAvatar(onTap: openProfile),
                    ),
                  ),
              ]
            : null,
      ),
      body: _isSearching ? _buildSearchBody() : _buildEventsBody(),
    );
  }

  Widget _buildSearchBody() {
    if (_isSearchLoading) {
      return const Center(
        child: CircularProgressIndicator(color: AppColors.accentGold),
      );
    }

    if (_searchController.text.trim().isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.search, size: 64, color: AppColors.mutedText),
            const SizedBox(height: 16),
            Text(
              'Search horses, riders, and events',
              style: TextStyle(color: AppColors.secondaryText, fontSize: 16),
            ),
          ],
        ),
      );
    }

    if (_searchResults.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.search_off, size: 64, color: AppColors.mutedText),
            const SizedBox(height: 16),
            Text(
              'No results found for "${_searchController.text}"',
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.secondaryText, fontSize: 16),
            ),
          ],
        ),
      );
    }

    final horses = _getResultsByType(ArchiveSearchEntityType.horse);
    final riders = _getResultsByType(ArchiveSearchEntityType.rider);
    final events = _getResultsByType(ArchiveSearchEntityType.event);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        if (horses.isNotEmpty) ...[
          _buildSectionHeader('Horses'),
          ...horses.map((r) => _buildSearchResultAccordion(r)),
        ],
        if (riders.isNotEmpty) ...[
          _buildSectionHeader('Riders'),
          ...riders.map((r) => _buildSearchResultAccordion(r)),
        ],
        if (events.isNotEmpty) ...[
          _buildSectionHeader('Events'),
          ...events.map((r) => _buildSearchResultAccordion(r)),
        ],
      ],
    );
  }

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.only(top: 16, bottom: 8),
      child: Text(
        title,
        style: AppTextStyles.headingText.copyWith(
          fontSize: 18,
          color: AppColors.accentGold,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  Widget _buildSearchResultAccordion(ArchiveSearchResult result) {
    final key = _accordionKeyFor(result);
    final isExpanded = _expandedSearchKey == key;
    final isLoading = _loadingKeys.contains(key);

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: AppColors.cardBackground,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.divider),
      ),
      child: Column(
        children: [
          InkWell(
            onTap: () => _toggleExpanded(result),
            borderRadius: BorderRadius.circular(12),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildResultAvatar(result),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          result.displayTitle,
                          style:
                              AppTextStyles.headingText.copyWith(fontSize: 16),
                          overflow: TextOverflow.ellipsis,
                        ),
                        if (result.subtitle.isNotEmpty) ...[
                          const SizedBox(height: 4),
                          Text(
                            result.entityType == ArchiveSearchEntityType.event
                                ? formatDate(result.subtitle)
                                : result.subtitle,
                            style: AppTextStyles.secondaryText
                                .copyWith(fontSize: 14),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ],
                    ),
                  ),
                  AnimatedRotation(
                    duration: const Duration(milliseconds: 180),
                    turns: isExpanded ? 0.5 : 0.0,
                    child: const Icon(Icons.expand_more,
                        color: AppColors.accentGold, size: 22),
                  ),
                ],
              ),
            ),
          ),
          AnimatedSize(
            duration: const Duration(milliseconds: 220),
            curve: Curves.easeInOut,
            child: isExpanded
                ? Padding(
                    padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
                    child: isLoading
                        ? const Padding(
                            padding: EdgeInsets.symmetric(vertical: 16),
                            child: Center(
                              child: CircularProgressIndicator(
                                color: AppColors.accentGold,
                              ),
                            ),
                          )
                        : _buildExpandedParticipation(result),
                  )
                : const SizedBox.shrink(),
          ),
        ],
      ),
    );
  }

  Widget _buildResultAvatar(ArchiveSearchResult result) {
    final imageUrl = result.imageUrl;
    final size = 48.0;

    Widget placeholder;
    switch (result.entityType) {
      case ArchiveSearchEntityType.horse:
        placeholder = Icon(Icons.pets, size: size * 0.6, color: Colors.white54);
        break;
      case ArchiveSearchEntityType.rider:
        placeholder =
            Icon(Icons.person, size: size * 0.6, color: Colors.white54);
        break;
      case ArchiveSearchEntityType.event:
        placeholder =
            Icon(Icons.event, size: size * 0.6, color: Colors.white54);
        break;
    }

    return ClipRRect(
      borderRadius: BorderRadius.circular(8),
      child: SizedBox(
        width: size,
        height: size,
        child: imageUrl != null && imageUrl.isNotEmpty
            ? CachedNetworkImage(
                imageUrl: imageUrl,
                fit: BoxFit.cover,
                placeholder: (_, __) => Container(
                  color: AppColors.secondarySurface,
                  child: const Center(
                    child: CircularProgressIndicator(
                      color: AppColors.accentGold,
                      strokeWidth: 2,
                    ),
                  ),
                ),
                errorWidget: (_, __, ___) => Container(
                  color: AppColors.secondarySurface,
                  child: placeholder,
                ),
              )
            : Container(
                color: AppColors.secondarySurface,
                child: placeholder,
              ),
      ),
    );
  }

  Widget _buildExpandedParticipation(ArchiveSearchResult result) {
    final key = _accordionKeyFor(result);
    switch (result.entityType) {
      case ArchiveSearchEntityType.horse:
        final groups = _horseParticipationCache[key] ?? const [];
        return _buildParticipationGroups(groups);
      case ArchiveSearchEntityType.rider:
        final groups = _riderParticipationCache[key] ?? const [];
        return _buildParticipationGroups(groups, isRider: true);
      case ArchiveSearchEntityType.event:
        final categories = _eventCategoriesCache[key] ?? const [];
        return _buildEventInline(
            categories: categories, eventResult: result, eventKey: key);
    }
  }

  Widget _buildParticipationGroups(
    List<_ParticipationEventGroup> groups, {
    bool isRider = false,
  }) {
    if (groups.isEmpty) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 16),
        child: Text(
          'No participation found',
          style: TextStyle(color: AppColors.secondaryText, fontSize: 14),
        ),
      );
    }

    return Column(
      children: groups.map((g) {
        final dateLabel =
            (g.eventDate.isNotEmpty && _tryParseDate(g.eventDate) != null)
                ? formatDate(g.eventDate)
                : g.eventDate;
        return InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: () {
            _openEventResultFromParticipationGroup(g);
          },
          child: Card(
            color: AppColors.secondarySurface,
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(14),
              side: BorderSide(color: AppColors.divider),
            ),
            margin: const EdgeInsets.only(bottom: 10),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    g.eventName,
                    style: AppTextStyles.headingText.copyWith(
                      fontSize: 15,
                      color: AppColors.accentGold,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  if (dateLabel.isNotEmpty) ...[
                    const SizedBox(height: 4),
                    Text(
                      dateLabel,
                      style: AppTextStyles.secondaryText.copyWith(fontSize: 13),
                    ),
                  ],
                  const SizedBox(height: 10),
                  ...g.rows.map((r) {
                    final rankNum =
                        int.tryParse(r.rank.replaceAll(RegExp(r'[^0-9]'), ''));
                    final rankText = r.rank.isNotEmpty ? r.rank : '-';
                    final rankColor = rankNum == 1
                        ? AppColors.accentGold
                        : AppColors.primaryText;

                    final leftText = r.competitionCategory.isNotEmpty
                        ? r.competitionCategory
                        : 'Competition';
                    final secondText = isRider
                        ? (r.horseName.isNotEmpty ? r.horseName : 'Horse')
                        : (r.riderName.isNotEmpty ? r.riderName : 'Rider');

                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          SizedBox(
                            width: 36,
                            child: Text(
                              rankText,
                              style: TextStyle(
                                color: rankColor,
                                fontWeight: FontWeight.bold,
                                fontSize: rankNum == null
                                    ? 14
                                    : (rankNum == 1 ? 18 : 15),
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  leftText,
                                  style: TextStyle(
                                    color: AppColors.primaryText,
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  secondText,
                                  style: AppTextStyles.secondaryText
                                      .copyWith(fontSize: 13),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                if (!isRider && r.horseName.isNotEmpty) ...[
                                  const SizedBox(height: 2),
                                  Text(
                                    r.horseName,
                                    style: AppTextStyles.secondaryText.copyWith(
                                      fontSize: 12,
                                      color: AppColors.mutedText,
                                    ),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  Future<void> _openEventResultFromParticipationGroup(
    _ParticipationEventGroup group,
  ) async {
    if (group.rows.isEmpty) return;
    final groupKey = group.groupKey;

    if (_eventGroupTapLoading.contains(groupKey)) return;

    final chosenRow = group.rows.firstWhere(
      (r) => r.timestamp.trim().isNotEmpty,
      orElse: () => group.rows.first,
    );

    final categoryId = (chosenRow.categoryId.trim().isNotEmpty
        ? chosenRow.categoryId.trim()
        : group.rows.first.categoryId.trim());
    if (categoryId.isEmpty) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Category id missing')),
        );
      }
      return;
    }

    setState(() => _eventGroupTapLoading.add(groupKey));

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => const Center(
        child: CircularProgressIndicator(color: AppColors.accentGold),
      ),
    );

    try {
      // Use `categoryId` directly. Avoid fragile `eventId` lookup issues.
      // Also fetch category meta (video/description/eventType) from the same
      // category results endpoint, so the EventResult page can play video.
      final repo = ArchiveRepositoryImpl(
        archiveRemoteDatasource: ArchiveRemoteDatasourceImpl(),
      );
      final response = await repo.getArchiveResults(
        categoryId,
        withAnalytics: true,
      );

      // Use the video_url coming from the horse/rider participation payload
      // (when present). Fall back to the category-meta endpoint otherwise.
      String videoUrl = chosenRow.videoUrl;
      String description = '';
      String? eventType = group.eventName;

      response.fold(
        (failure) {
          // keep defaults
        },
        (success) {
          final data = success.data;
          if (data is List && data.isNotEmpty && data.first is Map) {
            final first = data.first as Map;
            if (videoUrl.isEmpty) {
              videoUrl =
                  (first['video_url'] ?? first['videoUrl'] ?? '').toString();
            }
            description =
                (first['description'] ?? first['event_description'] ?? '')
                    .toString();
            final apiEventType =
                (first['eventType'] ?? first['event_type'] ?? '').toString();
            if (apiEventType.isNotEmpty &&
                apiEventType.toLowerCase() != 'null') {
              eventType = apiEventType;
            }
          }
        },
      );

      if (!mounted) return;
      Navigator.of(context).pop(); // close loader

      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => EventResult(
            categoryId: categoryId,
            videoUrl: videoUrl,
            description: description,
            withAnalytics: true,
            eventType: eventType,
            initialTimestamp: chosenRow.timestamp.trim().isNotEmpty
                ? chosenRow.timestamp.trim()
                : null,
          ),
        ),
      );
    } catch (_) {
      if (mounted) {
        Navigator.of(context).pop();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to open results')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _eventGroupTapLoading.remove(groupKey));
      }
    }
  }

  Widget _buildEventInline({
    required List<Map<String, dynamic>> categories,
    required ArchiveSearchResult eventResult,
    required String eventKey,
  }) {
    if (categories.isEmpty) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 16),
        child: Text(
          'No categories found',
          style: TextStyle(color: AppColors.secondaryText, fontSize: 14),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ...categories.map((c) {
          final categoryId = c['id']?.toString() ?? '';
          final title = c['category']?.toString() ?? '';
          final subtitle = c['event_type']?.toString() ?? '';
          final videoUrl = c['video_url']?.toString() ?? '';
          final description = c['description']?.toString() ?? '';
          final eventType = c['event_type']?.toString();
          final withAnalytics = _parseWithAnalyticsFlag(
            c['with_analystics'] ?? c['with_analytics'],
          );

          return Container(
            margin: const EdgeInsets.only(bottom: 10),
            decoration: BoxDecoration(
              color: AppColors.secondarySurface,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: AppColors.divider),
            ),
            child: Theme(
              data:
                  Theme.of(context).copyWith(dividerColor: Colors.transparent),
              child: ExpansionTile(
                tilePadding:
                    const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                backgroundColor: Colors.transparent,
                collapsedBackgroundColor: Colors.transparent,
                title: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title.isNotEmpty ? title : 'Competition',
                      style: AppTextStyles.headingText.copyWith(
                        fontSize: 15,
                        color: AppColors.primaryText,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    if (subtitle.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        subtitle,
                        style:
                            AppTextStyles.secondaryText.copyWith(fontSize: 13),
                      ),
                    ],
                  ],
                ),
                trailing:
                    const Icon(Icons.expand_more, color: AppColors.accentGold),
                childrenPadding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
                children: [
                  FutureBuilder<List<Map<String, dynamic>>>(
                    future: categoryId.isEmpty
                        ? Future.value(const <Map<String, dynamic>>[])
                        : _fetchEventCategoryResults(
                            eventKey: eventKey,
                            categoryId: categoryId,
                          ),
                    builder: (context, snapshot) {
                      if (snapshot.connectionState == ConnectionState.waiting) {
                        return const Padding(
                          padding: EdgeInsets.symmetric(vertical: 16),
                          child: Center(
                            child: CircularProgressIndicator(
                              color: AppColors.accentGold,
                            ),
                          ),
                        );
                      }
                      if (!snapshot.hasData || snapshot.data!.isEmpty) {
                        return const Padding(
                          padding: EdgeInsets.only(bottom: 8),
                          child: Text(
                            'No participation found',
                            style: TextStyle(
                              color: AppColors.secondaryText,
                              fontSize: 14,
                            ),
                          ),
                        );
                      }

                      final results = snapshot.data!;
                      final rows = results
                          .map((r) => _normalizeParticipationRow(r))
                          .toList();

                      return Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: rows.map((row) {
                          final rankNum = int.tryParse(
                            row.rank.replaceAll(RegExp(r'[^0-9]'), ''),
                          );
                          final rankText = row.rank.isNotEmpty ? row.rank : '-';
                          final rankColor = rankNum == 1
                              ? AppColors.accentGold
                              : AppColors.primaryText;

                          return InkWell(
                            borderRadius: BorderRadius.circular(12),
                            onTap: () {
                              final ts = row.timestamp.trim();
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => EventResult(
                                    categoryId: categoryId,
                                    videoUrl: videoUrl,
                                    description: description,
                                    withAnalytics: withAnalytics,
                                    eventType: eventType,
                                    initialTimestamp:
                                        ts.isNotEmpty ? ts : null,
                                  ),
                                ),
                              );
                            },
                            child: Padding(
                              padding: const EdgeInsets.only(bottom: 10),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  SizedBox(
                                    width: 40,
                                    child: Text(
                                      rankText,
                                      style: TextStyle(
                                        color: rankColor,
                                        fontWeight: FontWeight.bold,
                                        fontSize: rankNum == null
                                            ? 14
                                            : (rankNum == 1 ? 18 : 15),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          row.riderName.isNotEmpty
                                              ? row.riderName
                                              : 'Rider',
                                          style: AppTextStyles.secondaryText
                                              .copyWith(
                                            fontSize: 14,
                                            color: AppColors.primaryText,
                                            fontWeight: FontWeight.w600,
                                          ),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          row.horseName.isNotEmpty
                                              ? row.horseName
                                              : 'Horse',
                                          style: AppTextStyles.secondaryText
                                              .copyWith(
                                            fontSize: 13,
                                          ),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                        if (row.timestamp.isNotEmpty) ...[
                                          const SizedBox(height: 4),
                                          Text(
                                            row.timestamp,
                                            style: AppTextStyles.secondaryText
                                                .copyWith(
                                              fontSize: 12,
                                              color: AppColors.mutedText,
                                            ),
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          );
                        }).toList(),
                      );
                    },
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  Widget _buildEventsBody() {
    return FutureBuilder<List<Map<String, dynamic>>>(
      future: _eventsFuture,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return Center(
            child: CircularProgressIndicator(color: AppColors.accentGold),
          );
        }

        final events = snapshot.data ?? [];
        if (events.isEmpty) {
          return Center(
            child: Text(
              'No events found',
              style: TextStyle(color: AppColors.secondaryText),
            ),
          );
        }

        return ListView.builder(
          padding: const EdgeInsets.all(8),
          itemCount: events.length,
          itemBuilder: (context, index) {
            final event = events[index];
            return GestureDetector(
              onTap: () {
                trackEvent('event_click', additionalData: {
                  'event_id': event['id'].toString(),
                  'event_name': event['event_name'] ?? '',
                  'event_date': event['event_date'] ?? '',
                });
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (context) => EventCategory(
                      eventId: event['id']?.toString() ?? '',
                      eventDate: formatDate(event['event_date'] ?? ''),
                      eventName: event['event_name'] ?? '',
                    ),
                  ),
                );
              },
              child: Container(
                margin: const EdgeInsets.symmetric(vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.cardBackground,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    ClipRRect(
                      borderRadius: const BorderRadius.vertical(
                        top: Radius.circular(16),
                      ),
                      child: CachedNetworkImage(
                        imageUrl: event['image'] ?? '',
                        height: 220,
                        width: double.infinity,
                        fit: BoxFit.cover,
                        placeholder: (context, url) => Container(
                          height: 220,
                          width: double.infinity,
                          color: Colors.white,
                          child: const Center(
                            child: CircularProgressIndicator(),
                          ),
                        ),
                        errorWidget: (context, url, error) => Container(
                          height: 150,
                          width: double.infinity,
                          color: Colors.grey[900],
                          child: const Icon(
                            Icons.broken_image,
                            color: Colors.white38,
                            size: 48,
                          ),
                        ),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            formatDate(event['event_date'] ?? ''),
                            style: AppTextStyles.secondaryText,
                          ),
                          const SizedBox(height: 8),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Expanded(
                                child: Text(
                                  event['event_name'] ?? '',
                                  style: AppTextStyles.headingText,
                                  overflow: TextOverflow.ellipsis,
                                  maxLines: 1,
                                ),
                              ),
                              const Icon(
                                Icons.arrow_outward,
                                color: AppColors.accentGold,
                              ),
                            ],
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
      },
    );
  }
}
