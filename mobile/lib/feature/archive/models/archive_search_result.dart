/// Unified search result model for centralized archive search.
/// Supports Horses, Riders, and Events with normalized data.
enum ArchiveSearchEntityType { horse, rider, event }

class ArchiveSearchResult {
  final ArchiveSearchEntityType entityType;
  final Map<String, dynamic> data;

  const ArchiveSearchResult({
    required this.entityType,
    required this.data,
  });

  String get displayTitle {
    switch (entityType) {
      case ArchiveSearchEntityType.horse:
        return data['name']?.toString() ?? '';
      case ArchiveSearchEntityType.rider:
        return data['name']?.toString() ?? '';
      case ArchiveSearchEntityType.event:
        return data['event_name']?.toString() ?? '';
    }
  }

  String get subtitle {
    switch (entityType) {
      case ArchiveSearchEntityType.horse:
        final breed = (data['breed'] ?? '-').toString();
        final gender = (data['gender'] ?? '').toString().trim();
        final horseId = (data['horse_id'] ?? '').toString().trim();
        if (breed != '-' || gender.isNotEmpty) {
          return gender.isNotEmpty ? '$breed, $gender' : breed;
        }
        return horseId;
      case ArchiveSearchEntityType.rider:
        return data['user_id']?.toString() ?? '';
      case ArchiveSearchEntityType.event:
        return data['event_date']?.toString() ?? '';
    }
  }

  String? get imageUrl {
    switch (entityType) {
      case ArchiveSearchEntityType.horse:
        return data['image']?.toString();
      case ArchiveSearchEntityType.rider:
        return data['profile_picture']?.toString();
      case ArchiveSearchEntityType.event:
        return data['image']?.toString();
    }
  }

  String get entityTypeLabel {
    switch (entityType) {
      case ArchiveSearchEntityType.horse:
        return 'Horse';
      case ArchiveSearchEntityType.rider:
        return 'Rider';
      case ArchiveSearchEntityType.event:
        return 'Event';
    }
  }
}
