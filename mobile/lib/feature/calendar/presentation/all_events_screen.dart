import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Screen showing all calendar events in chronological order.
class AllEventsScreen extends StatelessWidget {
  final List<dynamic> events;

  const AllEventsScreen({
    super.key,
    required this.events,
  });

  @override
  Widget build(BuildContext context) {
    final sortedEvents = List<Map<String, dynamic>>.from(
      events.map((e) => e as Map<String, dynamic>),
    )..sort((a, b) {
        final dateA = DateTime.parse(a['date'] ?? '');
        final dateB = DateTime.parse(b['date'] ?? '');
        return dateA.compareTo(dateB);
      });

    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      appBar: AppBar(
        backgroundColor: AppColors.primaryBackground,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          color: AppColors.accentGold,
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Text(
          'All Events',
          style: AppTextStyles.headingText.copyWith(
            fontSize: 22,
            color: AppColors.accentGold,
          ),
        ),
        centerTitle: true,
      ),
      body: sortedEvents.isEmpty
          ? Center(
              child: Text(
                'No events',
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: AppColors.mutedText,
                ),
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
              itemCount: sortedEvents.length,
              itemBuilder: (context, index) {
                final event = sortedEvents[index];
                final date = DateTime.tryParse(event['date'] ?? '');
                if (date == null) return const SizedBox.shrink();
                return _buildEventRow(event, date);
              },
            ),
    );
  }

  Widget _buildEventRow(Map<String, dynamic> event, DateTime date) {
    const months = [
      '',
      'JAN',
      'FEB',
      'MAR',
      'APR',
      'MAY',
      'JUN',
      'JUL',
      'AUG',
      'SEP',
      'OCT',
      'NOV',
      'DEC',
    ];
    final title = event['title'] ?? '';
    final discipline = event['discipline'] ?? event['event_type'] ?? 'Event';
    final venue = event['venue'] ?? event['location'] ?? '';

    return Container(
      padding: const EdgeInsets.symmetric(vertical: 16),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(color: AppColors.divider),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Column(
            children: [
              Text(
                date.day.toString(),
                style: GoogleFonts.inter(
                  fontSize: 28,
                  fontWeight: FontWeight.w600,
                  color: AppColors.primaryText,
                ),
              ),
              Text(
                months[date.month],
                style: AppTextStyles.thinTextStyle.copyWith(
                  fontSize: 12,
                  color: AppColors.mutedText,
                ),
              ),
            ],
          ),
          const SizedBox(width: 20),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: GoogleFonts.inter(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primaryText,
                  ),
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    Icon(
                      Icons.emoji_events,
                      size: 14,
                      color: AppColors.accentGold,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      discipline,
                      style: AppTextStyles.thinTextStyle.copyWith(
                        fontSize: 13,
                        color: AppColors.secondaryText,
                      ),
                    ),
                  ],
                ),
                if (venue.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Icon(
                        Icons.location_on,
                        size: 14,
                        color: AppColors.accentGold,
                      ),
                      const SizedBox(width: 6),
                      Text(
                        venue,
                        style: AppTextStyles.thinTextStyle.copyWith(
                          fontSize: 13,
                          color: AppColors.mutedText,
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          Text(
            '${months[date.month]} ${date.day}',
            style: AppTextStyles.thinTextStyle.copyWith(
              fontSize: 12,
              color: AppColors.mutedText,
            ),
          ),
        ],
      ),
    );
  }
}
