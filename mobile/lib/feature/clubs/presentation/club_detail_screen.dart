import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/clubs/repository/clubs_datasource.dart';
import 'package:equios/feature/clubs/datasource/clubs_datasource.dart';
import 'package:equios/feature/archive/presentation/event_category.dart';
import 'package:url_launcher/url_launcher.dart';

class ClubDetailScreen extends StatefulWidget {
  final String clubId;
  final String name;
  final String location;
  final String image;
  final String website;
  final String email;
  final String about;
  const ClubDetailScreen({
    super.key,
    required this.clubId,
    required this.name,
    required this.location,
    required this.image,
    required this.website,
    required this.email,
    required this.about,
  });

  @override
  State<ClubDetailScreen> createState() => _ClubDetailScreenState();
}

class _ClubDetailScreenState extends State<ClubDetailScreen> {
  List<dynamic> events = [];
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    fetchEvents();
  }

  void fetchEvents() async {
    final repo = ClubsRepositoryImpl(
      clubsRemoteDatasource: ClubsRemoteDatasourceImpl(),
    );
    final result = await repo.getClubEvents(widget.clubId);
    result.fold((failure) => setState(() => isLoading = false), (response) {
      setState(() {
        final sortedEvents = (response.data ?? []).toList()
          ..sort((a, b) {
            final dateA =
                DateTime.tryParse(a['event_date'] ?? '') ?? DateTime(0);
            final dateB =
                DateTime.tryParse(b['event_date'] ?? '') ?? DateTime(0);
            return dateB.compareTo(dateA);
          });
        events = sortedEvents;
        isLoading = false;
      });
    });
  }

  String formatDate(String date) {
    final d = DateTime.tryParse(date);
    if (d == null) return date;
    return '${d.day.toString().padLeft(2, '0')} ${_monthName(d.month)} ${d.year}';
  }

  String formatYear(String date) {
    final d = DateTime.tryParse(date);
    if (d == null) return '';
    return d.year.toString();
  }

  String _monthName(int m) => [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ][m - 1];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primaryBackground,
      body: SafeArea(
        child: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 450),
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                // Hero section with overlay gradient
                Stack(
                  clipBehavior: Clip.none,
                  children: [
                    SizedBox(
                      height: 240,
                      width: MediaQuery.of(context).size.width,
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          widget.image.isNotEmpty
                              ? Image.network(
                                  widget.image,
                                  fit: BoxFit.cover,
                                )
                              : Container(color: AppColors.secondarySurface),
                          // Overlay gradient from transparent to black
                          DecoratedBox(
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                                colors: [
                                  Colors.transparent,
                                  Colors.black.withOpacity(0.6),
                                  AppColors.primaryBackground,
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    Positioned(
                      top: 16,
                      left: 16,
                      child: CircleAvatar(
                        backgroundColor: Colors.black54,
                        child: IconButton(
                          icon: const Icon(
                            Icons.arrow_back,
                            color: AppColors.primaryText,
                          ),
                          onPressed: () => Navigator.of(context).pop(),
                        ),
                      ),
                    ),
                    Positioned(
                      top: 16,
                      right: 16,
                      child: IconButton(
                        icon: const Icon(
                          Icons.share,
                          color: AppColors.primaryText,
                        ),
                        onPressed: () {},
                      ),
                    ),
                    // Circular logo with gold border
                    Positioned(
                      bottom: -36,
                      left: 0,
                      right: 0,
                      child: Center(
                        child: Container(
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: AppColors.accentGold,
                              width: 3,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: AppColors.accentGold.withOpacity(0.2),
                                blurRadius: 12,
                                spreadRadius: 0,
                              ),
                            ],
                          ),
                          child: CircleAvatar(
                            radius: 40,
                            backgroundColor: AppColors.cardBackground,
                            backgroundImage: widget.image.isNotEmpty
                                ? NetworkImage(widget.image)
                                : null,
                            child: widget.image.isEmpty
                                ? Icon(
                                    Icons.image,
                                    size: 36,
                                    color: AppColors.mutedText,
                                  )
                                : null,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 52),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24),
                  child: Column(
                    children: [
                      // Club name - large serif title
                      Text(
                        widget.name,
                        textAlign: TextAlign.center,
                        style: AppTextStyles.headingText.copyWith(
                          fontSize: 26,
                        ),
                      ),
                      const SizedBox(height: 8),
                      // Location - small gold subtitle
                      Text(
                        widget.location.toUpperCase(),
                        textAlign: TextAlign.center,
                        style: AppTextStyles.secondaryText.copyWith(
                          color: AppColors.accentGold,
                          fontSize: 12,
                          letterSpacing: 1.5,
                        ),
                      ),
                      const SizedBox(height: 28),
                      // Club Summary
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Container(
                            width: 40,
                            height: 1,
                            color: AppColors.accentGold,
                          ),
                          Padding(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 16,
                            ),
                            child: Text(
                              'CLUB SUMMARY',
                              style: AppTextStyles.secondaryText.copyWith(
                                color: AppColors.mutedText,
                                fontSize: 11,
                                letterSpacing: 1.5,
                              ),
                            ),
                          ),
                          Container(
                            width: 40,
                            height: 1,
                            color: AppColors.accentGold,
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Text(
                        widget.about,
                        textAlign: TextAlign.center,
                        style: AppTextStyles.thinTextStyle.copyWith(
                          fontSize: 14,
                          color: AppColors.secondaryText,
                        ),
                      ),
                      const SizedBox(height: 28),
                      // Website & Contact
                      if (widget.website.isNotEmpty) ...[
                        Text(
                          'Website',
                          style: AppTextStyles.thinTextStyle.copyWith(
                            fontSize: 16,
                          ),
                        ),
                        InkWell(
                          onTap: () async {
                            final Uri url = Uri.parse(widget.website);
                            if (await canLaunchUrl(url)) {
                              await launchUrl(url);
                            }
                          },
                          child: Row(
                            children: [
                              Text(
                                widget.website,
                                style: const TextStyle(
                                  color: AppColors.accentGold,
                                  fontSize: 15,
                                ),
                              ),
                              const SizedBox(width: 4),
                              const Icon(
                                Icons.arrow_outward,
                                color: AppColors.accentGold,
                                size: 18,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                      ],
                      if (widget.email.isNotEmpty) ...[
                        Text(
                          'Contact',
                          style: AppTextStyles.thinTextStyle.copyWith(
                            fontSize: 16,
                          ),
                        ),
                        Row(
                          children: [
                            Text(
                              widget.email,
                              style: AppTextStyles.headingText.copyWith(
                                fontSize: 16,
                              ),
                            ),
                            const SizedBox(width: 4),
                            const Icon(
                              Icons.arrow_outward,
                              color: AppColors.accentGold,
                              size: 18,
                            ),
                          ],
                        ),
                        const SizedBox(height: 28),
                      ],
                      // Past Events
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Past Events',
                            style: AppTextStyles.headingText.copyWith(
                              color: AppColors.accentGold,
                            ),
                          ),
                          if (events.isNotEmpty)
                            GestureDetector(
                              onTap: () {},
                              child: Text(
                                'VIEW ARCHIVE',
                                style: AppTextStyles.secondaryText.copyWith(
                                  color: AppColors.accentGold,
                                  fontSize: 12,
                                  letterSpacing: 1,
                                ),
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      isLoading
                          ? const Center(
                              child: Padding(
                                padding: EdgeInsets.all(24.0),
                                child: CircularProgressIndicator(
                                  color: AppColors.accentGold,
                                ),
                              ),
                            )
                          : events.isEmpty
                              ? Text(
                                  'No events found',
                                  style: TextStyle(color: AppColors.mutedText),
                                )
                              : SizedBox(
                                  height: 200,
                                  child: ListView.separated(
                                    scrollDirection: Axis.horizontal,
                                    itemCount: events.length,
                                    separatorBuilder: (_, __) =>
                                        const SizedBox(width: 16),
                                    itemBuilder: (context, index) {
                                      return _pastEventCard(events[index]);
                                    },
                                  ),
                                ),
                      const SizedBox(height: 24),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _pastEventCard(dynamic event) {
    final year = formatYear(event['event_date'] ?? '');
    return SizedBox(
      width: 180,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => EventCategory(
                  eventId: event['id'].toString(),
                  eventDate: formatDate(event['event_date'] ?? ''),
                  eventName: event['event_name'] ?? '',
                ),
              ),
            );
          },
          child: Container(
            decoration: BoxDecoration(
              color: AppColors.cardBackground,
              borderRadius: BorderRadius.circular(14),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.3),
                  blurRadius: 8,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(
                    top: Radius.circular(14),
                  ),
                  child: Stack(
                    children: [
                      AspectRatio(
                        aspectRatio: 1.5,
                        child: event['image'] != null &&
                                event['image'].toString().isNotEmpty
                            ? Image.network(
                                event['image'],
                                fit: BoxFit.cover,
                              )
                            : Container(color: AppColors.secondarySurface),
                      ),
                      Positioned(
                        top: 8,
                        left: 8,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.accentGold,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            year,
                            style: const TextStyle(
                              color: Colors.black,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        event['event_name'] ?? '',
                        style: AppTextStyles.headingText.copyWith(
                          fontSize: 14,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${event['event_type'] ?? 'EVENT'} • ${formatDate(event['event_date'] ?? '')}',
                        style: AppTextStyles.thinTextStyle.copyWith(
                          fontSize: 11,
                          color: AppColors.mutedText,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
