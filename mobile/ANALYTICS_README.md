# Analytics Tracking System

This document explains how to use the analytics tracking system implemented in the Equios app.

## Overview

The analytics system tracks user behavior and app usage by sending data to the analytics API endpoint. It automatically tracks page views, user interactions, and custom events.

## API Endpoint

The analytics API is configured in `lib/constants/api_constants.dart`:

```dart
static String trackAnalytics = '$baseUrl/analytics/track';
```

## Components

### 1. AnalyticsService (`lib/utils/analytics_service.dart`)

The core service that handles API calls to track analytics data.

**Key Methods:**
- `trackPageView()` - Track page views with duration
- `trackEvent()` - Track custom events
- `initializeSession()` - Initialize session ID for tracking

### 2. AnalyticsMixin (`lib/utils/analytics_mixin.dart`)

A mixin that can be added to any StatefulWidget to automatically track page views and events.

**Key Methods:**
- `initializeAnalytics(pageName)` - Initialize tracking for a page
- `trackEvent(eventName, additionalData)` - Track events on the current page
- `trackPageView()` - Manually track page view (called automatically on dispose)

### 3. AnalyticsHelper (`lib/utils/analytics_helper.dart`)

A utility class for quick analytics tracking from anywhere in the app.

**Key Methods:**
- `trackEvent(eventName, data)` - Track simple events
- `trackButtonClick(buttonName, pageName, data)` - Track button clicks
- `trackFormSubmission(formName, pageName, data)` - Track form submissions
- `trackNavigation(fromPage, toPage, data)` - Track navigation
- `trackError(errorType, pageName, data)` - Track errors
- `trackFeatureUsage(featureName, pageName, data)` - Track feature usage

## Usage Examples

### 1. Using AnalyticsMixin (Recommended for Screens)

Add the mixin to your screen and initialize analytics in `initState()`:

```dart
import 'package:equios/utils/analytics_mixin.dart';

class MyScreen extends StatefulWidget {
  @override
  State<MyScreen> createState() => _MyScreenState();
}

class _MyScreenState extends State<MyScreen> with AnalyticsMixin {
  @override
  void initState() {
    super.initState();
    initializeAnalytics('MyScreen');
  }

  void _onButtonTap() {
    // Track custom event
    trackEvent('button_clicked', additionalData: {
      'button_name': 'submit_button',
      'user_action': 'form_submission',
    });
  }

  @override
  void dispose() {
    // Page view is automatically tracked on dispose
    super.dispose();
  }
}
```

### 2. Using AnalyticsHelper (For Quick Tracking)

Use the helper for one-off tracking without the mixin:

```dart
import 'package:equios/utils/analytics_helper.dart';

// Track a simple event
AnalyticsHelper.trackEvent('user_action', data: {
  'action_type': 'button_click',
  'button_name': 'login_button',
});

// Track button click
AnalyticsHelper.trackButtonClick('login_button', 'LoginScreen', data: {
  'user_type': 'new_user',
});

// Track form submission
AnalyticsHelper.trackFormSubmission('login_form', 'LoginScreen', data: {
  'form_fields': ['email', 'password'],
});

// Track error
AnalyticsHelper.trackError('network_error', 'LoginScreen', data: {
  'error_code': 500,
  'error_message': 'Server unavailable',
});
```

### 3. Direct API Usage

For advanced usage, use the AnalyticsService directly:

```dart
import 'package:equios/utils/analytics_service.dart';

// Track page view with duration
await AnalyticsService.trackPageView(
  pageName: 'Profile',
  durationSeconds: 120,
);

// Track custom event
await AnalyticsService.trackEvent(
  eventName: 'profile_updated',
  pageName: 'Profile',
  additionalData: {
    'updated_fields': ['name', 'email'],
    'update_source': 'form',
  },
);
```

## Data Structure

The analytics API expects the following data structure:

```json
{
  "user_id": "USER_123",
  "page_name": "Stats",
  "duration_seconds": 120,
  "device_info": {
    "platform": "iOS",
    "model": "iPhone 14",
    "systemVersion": "16.0",
    "appVersion": "1.0.0"
  },
  "session_id": "session_1703123456789_1234",
  "event_name": "button_click",
  "additional_data": {
    "button_name": "submit",
    "form_type": "login"
  }
}
```

## Automatic Tracking

The following events are automatically tracked:

1. **Page Views**: When using `AnalyticsMixin`, page views are automatically tracked with duration
2. **Session Management**: Session IDs are automatically generated and managed
3. **Device Information**: Platform, model, system version, and app version are automatically included
4. **User ID**: Retrieved from shared preferences automatically

## Implementation Status

The following screens have analytics tracking implemented:

- ✅ **Archive Screen** - Tracks search, event clicks, page views
- ✅ **Stats Screen** - Tracks toggle events, page views
- ✅ **Calendar Screen** - Tracks day selection, page views
- ✅ **Profile Screen** - Tracks results loading, delete account actions, version checks
- ✅ **Clubs Screen** - Tracks club clicks, listings loaded
- ✅ **Marketplace Screen** - Tracks toggle events, add listing, new listings
- ✅ **SignIn Screen** - Tracks form submissions, errors, success
- ✅ **Main Screen** - Tracks bottom navigation changes

## Best Practices

1. **Use Descriptive Event Names**: Use clear, descriptive names for events (e.g., `user_login_success` instead of `event1`)
2. **Include Relevant Data**: Add useful context data to events
3. **Track User Actions**: Focus on tracking meaningful user interactions
4. **Error Tracking**: Track errors to identify issues
5. **Performance**: Analytics calls are non-blocking and won't affect app performance

## Testing

To test analytics tracking:

1. Run the app in debug mode
2. Check the console for analytics debug messages
3. Verify API calls are being made to the analytics endpoint
4. Monitor the analytics dashboard for incoming data

## Troubleshooting

- **Analytics not working**: Check network connectivity and API endpoint configuration
- **Missing data**: Ensure user ID is properly set in shared preferences
- **Performance issues**: Analytics calls are asynchronous and won't block the UI

## Future Enhancements

- Add offline analytics caching
- Implement analytics batching for better performance
- Add analytics dashboard integration
- Support for custom analytics providers 