import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:table_calendar/table_calendar.dart';
import 'package:equios/feature/calendar/repository/calendar_repository.dart';
import 'package:equios/feature/calendar/datasource/calendar_dartsource.dart';
import 'package:equios/feature/calendar/presentation/all_events_screen.dart';
import 'package:equios/utils/analytics_mixin.dart';

class CalendarScreen extends StatefulWidget {
  const CalendarScreen({super.key});

  @override
  State<CalendarScreen> createState() => _CalendarScreenState();
}

class _CalendarScreenState extends State<CalendarScreen> with AnalyticsMixin {
  late Future<List<dynamic>> _eventsFuture;
  DateTime _focusedDay = DateTime.now();
  DateTime? _selectedDay;
  List<dynamic> _events = [];
  List<dynamic> _selectedEvents = [];
  Map<String, dynamic>? _selectedEventForPopup;

  @override
  void initState() {
    super.initState();
    initializeAnalytics('Calendar');
    _eventsFuture = fetchEvents();
  }

  Future<List<dynamic>> fetchEvents() async {
    final repo = CalendarRepositoryImpl(
      calendarRemoteDatasource: CalendarRemoteDatasourceImpl(),
    );
    final result = await repo.getCalendar();
    if (result.isRight) {
      return result.right.data as List<dynamic>;
    }
    return [];
  }

  void _onDaySelected(DateTime selectedDay, DateTime focusedDay) {
    setState(() {
      _selectedDay = selectedDay;
      _focusedDay = focusedDay;
      _selectedEvents = _events
          .where(
            (e) =>
                DateTime.parse(e['date']).year == selectedDay.year &&
                DateTime.parse(e['date']).month == selectedDay.month &&
                DateTime.parse(e['date']).day == selectedDay.day,
          )
          .toList();
      // Show event popup directly when date has events
      if (_selectedEvents.isNotEmpty) {
        _selectedEventForPopup =
            _selectedEvents.first as Map<String, dynamic>;
      } else {
        _selectedEventForPopup = null;
      }
    });
    trackEvent('calendar_day_selected', additionalData: {
      'selected_date': selectedDay.toIso8601String(),
      'events_count': _selectedEvents.length,
    });
  }

  String _formatDatePopup(String dateStr) {
    final date = DateTime.parse(dateStr);
    final months = [
      '',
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
    ];
    String suffix(int d) {
      if (d >= 11 && d <= 13) return 'th';
      switch (d % 10) {
        case 1:
          return 'st';
        case 2:
          return 'nd';
        case 3:
          return 'rd';
        default:
          return 'th';
      }
    }

    return '${date.day}${suffix(date.day)} ${months[date.month]} ${date.year}';
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<dynamic>>(
      future: _eventsFuture,
      builder: (context, snapshot) {
        if (!snapshot.hasData) {
          return Scaffold(
            backgroundColor: AppColors.primaryBackground,
            body: Center(
              child: CircularProgressIndicator(color: AppColors.accentGold),
            ),
          );
        }
        _events = snapshot.data!;
        // Restrict events to the currently displayed month only
        final monthEvents = _events.where((e) {
          final d = DateTime.tryParse(e['date'] ?? '');
          return d != null &&
              d.year == _focusedDay.year &&
              d.month == _focusedDay.month;
        }).toList()
          ..sort((a, b) {
            final dateA = DateTime.parse(a['date']);
            final dateB = DateTime.parse(b['date']);
            return dateA.compareTo(dateB);
          });

        return Scaffold(
          backgroundColor: AppColors.primaryBackground,
          body: SafeArea(
            child: Stack(
              children: [
                // Main content
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Header
                    Padding(
                      padding: const EdgeInsets.fromLTRB(24, 24, 24, 0),
                      child: Center(
                        child: Text(
                          'Calendar',
                          style: AppTextStyles.headingText.copyWith(
                            fontSize: 24,
                            color: AppColors.accentGold,
                          ),
                        ),
                      ),
                    ),
                    // Month title - large serif, centered
                    Center(
                      child: Padding(
                        padding: const EdgeInsets.only(top: 8, bottom: 16),
                        child: Text(
                          _getMonthYear(_focusedDay),
                          style: GoogleFonts.inter(
                            fontSize: 28,
                            fontWeight: FontWeight.w600,
                            color: AppColors.primaryText,
                          ),
                        ),
                      ),
                    ),
                    // Calendar
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      child: TableCalendar(
                        firstDay: DateTime.utc(2020, 1, 1),
                        lastDay: DateTime.utc(2030, 12, 31),
                        focusedDay: _focusedDay,
                        selectedDayPredicate: (day) =>
                            isSameDay(_selectedDay, day),
                        eventLoader: (day) => _events
                            .where(
                              (e) =>
                                  DateTime.parse(e['date']).year == day.year &&
                                  DateTime.parse(e['date']).month ==
                                      day.month &&
                                  DateTime.parse(e['date']).day == day.day,
                            )
                            .toList(),
                        onDaySelected: _onDaySelected,
                        onPageChanged: (focusedDay) {
                          setState(() {
                            _focusedDay = focusedDay;
                            _selectedEventForPopup = null;
                          });
                        },
                        calendarStyle: CalendarStyle(
                          todayDecoration: BoxDecoration(
                            color: AppColors.secondarySurface,
                            shape: BoxShape.circle,
                          ),
                          selectedDecoration: BoxDecoration(
                            color: AppColors.accentGold,
                            shape: BoxShape.circle,
                            boxShadow: [
                              BoxShadow(
                                color: AppColors.accentGold.withOpacity(0.3),
                                blurRadius: 8,
                              ),
                            ],
                          ),
                          markerDecoration: BoxDecoration(
                            color: AppColors.accentGold,
                            shape: BoxShape.circle,
                          ),
                          markersMaxCount: 3,
                          defaultTextStyle: const TextStyle(
                            color: AppColors.primaryText,
                          ),
                          weekendTextStyle: const TextStyle(
                            color: AppColors.secondaryText,
                          ),
                          outsideTextStyle: const TextStyle(
                            color: AppColors.mutedText,
                          ),
                        ),
                        headerStyle: HeaderStyle(
                          titleTextStyle: GoogleFonts.inter(
                            color: AppColors.primaryText,
                            fontWeight: FontWeight.w600,
                            fontSize: 18,
                          ),
                          formatButtonVisible: false,
                          leftChevronIcon: const Icon(
                            Icons.chevron_left,
                            color: AppColors.primaryText,
                          ),
                          rightChevronIcon: const Icon(
                            Icons.chevron_right,
                            color: AppColors.primaryText,
                          ),
                        ),
                        daysOfWeekStyle: const DaysOfWeekStyle(
                          weekdayStyle:
                              TextStyle(color: AppColors.secondaryText),
                          weekendStyle: TextStyle(color: AppColors.mutedText),
                        ),
                        calendarBuilders: CalendarBuilders(
                          markerBuilder: (context, date, events) {
                            if (events.isNotEmpty) {
                              return Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: List.generate(
                                  events.length > 3 ? 3 : events.length,
                                  (index) => Container(
                                    margin: const EdgeInsets.symmetric(
                                      horizontal: 0.5,
                                    ),
                                    width: 6,
                                    height: 6,
                                    decoration: const BoxDecoration(
                                      color: AppColors.accentGold,
                                      shape: BoxShape.circle,
                                    ),
                                  ),
                                ),
                              );
                            }
                            return const SizedBox();
                          },
                        ),
                      ),
                    ),
                    // Events for current month section
                    Padding(
                      padding: const EdgeInsets.fromLTRB(24, 16, 24, 0),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Events',
                            style: AppTextStyles.headingText.copyWith(
                              fontSize: 24,
                              color: AppColors.accentGold,
                            ),
                          ),
                          GestureDetector(
                            onTap: () {
                              Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (context) => AllEventsScreen(
                                    events: List.from(_events),
                                  ),
                                ),
                              );
                            },
                            child: Text(
                              'SEE ALL',
                              style: AppTextStyles.secondaryText.copyWith(
                                color: AppColors.accentGold,
                                fontSize: 12,
                                letterSpacing: 1,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    Expanded(
                      child: monthEvents.isEmpty
                          ? Padding(
                              padding: const EdgeInsets.all(24),
                              child: Text(
                                'No events this month',
                                style: AppTextStyles.thinTextStyle.copyWith(
                                  color: AppColors.mutedText,
                                ),
                              ),
                            )
                          : ListView.builder(
                              padding:
                                  const EdgeInsets.fromLTRB(24, 16, 24, 24),
                              itemCount: monthEvents.length,
                              itemBuilder: (context, index) {
                                final event = monthEvents[index]
                                    as Map<String, dynamic>;
                                final date = DateTime.parse(event['date']);
                                return _buildUpcomingEventRow(event, date);
                              },
                            ),
                    ),
                  ],
                ),
                // Popup overlay
                if (_selectedEventForPopup != null)
                  Container(
                    color: Colors.black.withOpacity(0.5),
                    child: Center(
                      child: _buildEventPopup(event: _selectedEventForPopup),
                    ),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }

  String _getMonthYear(DateTime date) {
    const months = [
      '',
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return '${months[date.month]} ${date.year}';
  }

  Widget _buildUpcomingEventRow(
    Map<String, dynamic> event,
    DateTime date,
  ) {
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
          // Date block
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
          // Event details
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

  Widget _buildEventPopup({Map<String, dynamic>? event}) {
    int currentIndex = -1;
    if (_selectedEventForPopup != null && event != null) {
      for (int i = 0; i < _selectedEvents.length; i++) {
        final e = _selectedEvents[i] as Map<String, dynamic>;
        if (e['date'] == event['date'] &&
            e['title'] == event['title'] &&
            (e['time'] ?? '') == (event['time'] ?? '')) {
          currentIndex = i;
          break;
        }
      }
    }
    final hasMultiple = _selectedEvents.length > 1;
    final canGoPrev = hasMultiple && currentIndex > 0;
    final canGoNext = hasMultiple && currentIndex >= 0 &&
        currentIndex < _selectedEvents.length - 1;

    return Center(
      child: Dialog(
        backgroundColor: AppColors.cardBackground,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: AppColors.divider),
        ),
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      if (canGoPrev)
                        IconButton(
                          icon: const Icon(
                            Icons.chevron_left,
                            color: AppColors.accentGold,
                            size: 28,
                          ),
                          onPressed: () {
                            setState(() {
                              _selectedEventForPopup =
                                  _selectedEvents[currentIndex - 1]
                                      as Map<String, dynamic>;
                            });
                          },
                        ),
                      if (canGoNext)
                        IconButton(
                          icon: const Icon(
                            Icons.chevron_right,
                            color: AppColors.accentGold,
                            size: 28,
                          ),
                          onPressed: () {
                            setState(() {
                              _selectedEventForPopup =
                                  _selectedEvents[currentIndex + 1]
                                      as Map<String, dynamic>;
                            });
                          },
                        ),
                    ],
                  ),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      SvgPicture.asset(
                        "assets/svg/check.svg",
                        colorFilter: const ColorFilter.mode(
                          AppColors.accentGold,
                          BlendMode.srcIn,
                        ),
                      ),
                      IconButton(
                    icon: const Icon(
                      Icons.close,
                      color: AppColors.primaryText,
                      size: 28,
                    ),
                    onPressed: () {
                      setState(() {
                        _selectedEventForPopup = null;
                      });
                    },
                  ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Text(
                event?['title'],
                style: AppTextStyles.headingText.copyWith(fontSize: 21),
              ),
              const SizedBox(height: 4),
              Text(
                _formatDatePopup(event?['date']),
                style: AppTextStyles.thinTextStyle.copyWith(
                  color: AppColors.mutedText,
                  fontSize: 15,
                ),
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  const Icon(
                    Icons.location_on,
                    color: AppColors.accentGold,
                    size: 18,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    event?['venue'],
                    style: AppTextStyles.thinTextStyle.copyWith(
                      color: AppColors.secondaryText,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              ...(event?['description']
                      .toString()
                      .split(';')
                      .where((line) => line.trim().isNotEmpty)
                      .map(
                        (line) => Padding(
                          padding: const EdgeInsets.only(bottom: 4.0),
                          child: Text(
                            line.trim(),
                            style: AppTextStyles.secondaryText.copyWith(
                              fontSize: 15,
                              color: AppColors.secondaryText,
                            ),
                          ),
                        ),
                      )
                      .toList() ??
                  []),
            ],
          ),
        ),
      ),
    );
  }
}
