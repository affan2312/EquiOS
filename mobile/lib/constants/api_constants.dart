class ApiConstants {
  static String baseUrl = 'https://api.equios.co';
  static String videoAnalyticsBaseUrl =
      'https://equios-env-2.ashypond-9e3c4190.centralindia.azurecontainerapps.io';
  static String login = '$baseUrl/auth/user_check';
  static String register = '$baseUrl/auth/user_register';
  static String updatePassword = '$baseUrl/auth/update_password';
  static String forgotPassword = '$baseUrl/auth/forgot_password';
  static String getRiders = '$baseUrl/auth/get_riders';
  static String getAllClubs = '$baseUrl/club/get_all_clubs';
  static String updateUser = '$baseUrl/user/update_user';
  static String findUnlinkedUserByName(String search) =>
      '$baseUrl/user/find_unlinked_user_by_name?search=${Uri.encodeQueryComponent(search)}';
  static String getHorses = '$baseUrl/user/get_horses';
  static String uploadFile = '$baseUrl/user/upload_file';
  static String uploadRiderVideo = '$videoAnalyticsBaseUrl/upload/rider';
  static String uploadHorseVideo = '$videoAnalyticsBaseUrl/upload/horse';
  static String getUserAnalytics(String userId) =>
      '$baseUrl/video_analytics/get_by_user?user_id=$userId';
  // static String saveAnalytics = '$baseUrl/video_analytics/create';
  static String getHorseResults = '$baseUrl/event/get_eventResultByHorseId';
  static String getRiderResults = '$baseUrl/event/get_eventResultByHorseId';
  static String getAllEvents = '$baseUrl/event/getAllEvents';
  static String getClubEvents = '$baseUrl/event/get_eventByClubId';
  static String getEventCategories =
      '$baseUrl/event/get_eventCategoryByEventId';
  static String getEventCategoriesWithoutAnaltics =
      '$baseUrl/event/get_eventResultByRiderId_without_analysis';
  static String getEventResults = '$baseUrl/event/get_eventResultByEventId';
  static String getCalendar = '$baseUrl/event/get_calendar';
  static String deleteUser = '$baseUrl/user/remove_user';
  static String updateAppVersion = '$baseUrl/app_update/get_current_version';
  static String uploadImage = '$baseUrl/user/upload_file';
  static String getMarketplaceListing =
      '$baseUrl/marketplace/get_marketplace_listing';
  static String createMarketplaceListing =
      '$baseUrl/marketplace/create_marketplace_listing';
  static String deleteMarketplaceListing =
      '$baseUrl/marketplace/delete_marketplace_listing';
  static String trackAnalytics = '$baseUrl/analytics/track';
}
