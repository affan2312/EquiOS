import 'package:equios/feature/archive/datasource/archive_datasource.dart';
import 'package:equios/feature/archive/models/archive_search_result.dart';
import 'package:equios/feature/stats/datasource/stats_datasource.dart';

/// Fetches horses, riders, and events for centralized search.
abstract class ArchiveSearchDatasource {
  Future<List<ArchiveSearchResult>> searchAll(String query);
}

class ArchiveSearchDatasourceImpl extends ArchiveSearchDatasource {
  final ArchiveRemoteDatasource archiveDatasource;
  final StatsRemoteDatasource statsDatasource;

  ArchiveSearchDatasourceImpl({
    required this.archiveDatasource,
    required this.statsDatasource,
  });

  @override
  Future<List<ArchiveSearchResult>> searchAll(String query) async {
    final normalizedQuery = query.trim().toLowerCase();
    if (normalizedQuery.isEmpty) {
      return [];
    }

    final results = <ArchiveSearchResult>[];

    // Fetch all entities in parallel
    final horsesFuture = statsDatasource.getHorses();
    final ridersFuture = statsDatasource.getRiders();
    final eventsFuture = archiveDatasource.getArchive();

    final horsesResponse = await horsesFuture;
    final ridersResponse = await ridersFuture;
    final eventsResponse = await eventsFuture;

    // Filter and add horses (priority 1)
    if (horsesResponse.success == true && horsesResponse.data != null) {
      final horses = horsesResponse.data is List
          ? (horsesResponse.data as List).cast<Map<String, dynamic>>()
          : <Map<String, dynamic>>[];
      for (final horse in horses) {
        if (_matchesHorse(horse, normalizedQuery)) {
          results.add(ArchiveSearchResult(
            entityType: ArchiveSearchEntityType.horse,
            data: horse,
          ));
        }
      }
    }

    // Filter and add riders (priority 2)
    if (ridersResponse.success == true && ridersResponse.data != null) {
      final riders = ridersResponse.data is List
          ? (ridersResponse.data as List).cast<Map<String, dynamic>>()
          : <Map<String, dynamic>>[];
      for (final rider in riders) {
        if (_matchesRider(rider, normalizedQuery)) {
          results.add(ArchiveSearchResult(
            entityType: ArchiveSearchEntityType.rider,
            data: rider,
          ));
        }
      }
    }

    // Filter and add events (priority 3)
    if (eventsResponse.success == true && eventsResponse.data != null) {
      final events = eventsResponse.data is List
          ? (eventsResponse.data as List).cast<Map<String, dynamic>>()
          : <Map<String, dynamic>>[];
      for (final event in events) {
        if (_matchesEvent(event, normalizedQuery)) {
          results.add(ArchiveSearchResult(
            entityType: ArchiveSearchEntityType.event,
            data: event,
          ));
        }
      }
    }

    return results;
  }

  bool _matchesHorse(Map<String, dynamic> horse, String query) {
    final name = (horse['name'] ?? '').toString().toLowerCase();
    final horseId = (horse['horse_id'] ?? '').toString().toLowerCase();
    final breed = (horse['breed'] ?? '').toString().toLowerCase();
    final gender = (horse['gender'] ?? '').toString().toLowerCase();
    return name.contains(query) ||
        horseId.contains(query) ||
        breed.contains(query) ||
        gender.contains(query);
  }

  bool _matchesRider(Map<String, dynamic> rider, String query) {
    final name = (rider['name'] ?? '').toString().toLowerCase();
    final userId = (rider['user_id'] ?? '').toString().toLowerCase();
    return name.contains(query) || userId.contains(query);
  }

  bool _matchesEvent(Map<String, dynamic> event, String query) {
    final eventName = (event['event_name'] ?? '').toString().toLowerCase();
    final eventDate = (event['event_date'] ?? '').toString().toLowerCase();
    return eventName.contains(query) || eventDate.contains(query);
  }
}
