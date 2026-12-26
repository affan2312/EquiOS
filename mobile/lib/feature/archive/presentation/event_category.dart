import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/archive/repository/archive_repository.dart';
import 'package:equios/feature/archive/datasource/archive_datasource.dart';
import 'package:equios/feature/archive/presentation/event_result.dart';

class EventCategory extends StatefulWidget {
  final String eventId;
  final String eventDate;
  final String eventName;
  const EventCategory({
    super.key,
    required this.eventId,
    required this.eventDate,
    required this.eventName,
  });

  @override
  State<EventCategory> createState() => _EventCategoryState();
}

class _EventCategoryState extends State<EventCategory> {
  late Future<List<Map<String, dynamic>>> _categoriesFuture;

  @override
  void initState() {
    super.initState();
    _categoriesFuture = fetchCategories();
  }

  bool _parseWithAnalyticsFlag(dynamic value) {
    if (value == null) return true;
    if (value is bool) return value;
    if (value is num) return value != 0;
    if (value is String) {
      final normalized = value.trim().toLowerCase();
      if (normalized == 'true' || normalized == '1') {
        return true;
      }
      if (normalized == 'false' || normalized == '0') {
        return false;
      }
    }
    return true;
  }

  Future<List<Map<String, dynamic>>> fetchCategories() async {
    final repo = ArchiveRepositoryImpl(
      archiveRemoteDatasource: ArchiveRemoteDatasourceImpl(),
    );
    final result = await repo.getArchiveCategories(widget.eventId);
    return result.fold((failure) => [], (response) {
      final data = response.data as List<dynamic>;
      final categories = data.cast<Map<String, dynamic>>();

      // Sort categories based on height values, handling different formats
      categories.sort((a, b) {
        String categoryA = a['category'].toString();
        String categoryB = b['category'].toString();

        // Try to parse numeric values if they exist
        try {
          double heightA = double.parse(categoryA.replaceAll('m', ''));
          double heightB = double.parse(categoryB.replaceAll('m', ''));
          return heightB.compareTo(heightA);
        } catch (e) {
          // If parsing fails, sort alphabetically
          return categoryA.compareTo(categoryB);
        }
      });

      return categories;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryBackground,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              widget.eventDate,
              style: AppTextStyles.secondaryText,
            ),
            Text(
              widget.eventName,
              style: AppTextStyles.headingText.copyWith(
                color: AppColors.accentGold,
              ),
            ),
          ],
        ),
      ),
      body: FutureBuilder<List<Map<String, dynamic>>>(
        future: _categoriesFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return Center(
            child: CircularProgressIndicator(color: AppColors.accentGold),
          );
          }
          if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return Center(
              child: Text(
                'No categories found',
                style: TextStyle(color: AppColors.secondaryText),
              ),
            );
          }
          final categories = snapshot.data!;
          return ListView.builder(
            padding: const EdgeInsets.all(8),
            itemCount: categories.length,
            itemBuilder: (context, index) {
              final category = categories[index];
              return Container(
                margin: const EdgeInsets.symmetric(vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.cardBackground,
                  border: Border.all(
                    color: AppColors.divider,
                  ),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: ListTile(
                  title: Text(
                    '${category['category']}',
                    style: AppTextStyles.headingText.copyWith(
                      fontSize: 19,
                    ),
                  ),
                  subtitle: Text(
                    category['event_type'] ?? '',
                    style: AppTextStyles.secondaryText,
                  ),
                  trailing: const Icon(
                    Icons.arrow_outward,
                    color: AppColors.accentGold,
                  ),
                  onTap: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => EventResult(
                          categoryId: category['id'].toString(),
                          videoUrl: category['video_url'] ?? '',
                          description: category['description'] ?? '',
                          withAnalytics: _parseWithAnalyticsFlag(
                            category['with_analystics'],
                          ),
                          eventType: category['event_type']?.toString(),
                        ),
                      ),
                    );
                  },
                ),
              );
            },
          );
        },
      ),
    );
  }
}
