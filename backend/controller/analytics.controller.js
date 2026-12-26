const catchAsync = require("../helper/catchAsync");
const { 
  track_page_time_service, 
  get_user_analytics_service, 
  get_analytics_by_date_range_service, 
  get_app_usage_stats_service, 
  get_all_users_analytics_service 
} = require("../service/analytics.service");

/**
 * Track page time
 * POST /analytics/track
 */
const track_page_time = catchAsync(async (req) => {
  const { user_id, page_name, duration_seconds, device_info, session_id } = req.body;

  // Validate required fields
  if (!user_id || !page_name || !duration_seconds) {
    throw new Error('user_id, page_name, and duration_seconds are required');
  }

  const result = await track_page_time_service({
    user_id,
    page_name,
    duration_seconds,
    device_info,
    session_id
  });

  return result;
});

/**
 * Get user analytics by period
 * GET /analytics/user/:userId?period=daily|weekly|monthly|all
 */
const get_user_analytics = catchAsync(async (req) => {
  const { userId } = req.params;
  const { period = 'all' } = req.query;

  if (!userId) {
    throw new Error('User ID is required');
  }

  const result = await get_user_analytics_service({ userId, period });
  return result;
});

/**
 * Get analytics by date range
 * GET /analytics/user/:userId/range?startDate=2024-01-01&endDate=2024-01-31
 */
const get_analytics_by_date_range = catchAsync(async (req) => {
  const { userId } = req.params;
  const { startDate, endDate } = req.query;

  if (!userId || !startDate || !endDate) {
    throw new Error('User ID, startDate, and endDate are required');
  }

  const result = await get_analytics_by_date_range_service({ userId, startDate, endDate });
  return result;
});

/**
 * Get app usage statistics for a user
 * GET /analytics/user/:userId/stats
 */
const get_app_usage_stats = catchAsync(async (req) => {
  const { userId } = req.params;

  if (!userId) {
    throw new Error('User ID is required');
  }

  const result = await get_app_usage_stats_service({ userId });
  return result;
});

/**
 * Get all users analytics (for admin dashboard)
 * GET /analytics/all?period=daily|weekly|monthly|all
 */
const get_all_users_analytics = catchAsync(async (req) => {
  const { period = 'all' } = req.query;

  const result = await get_all_users_analytics_service({ period });
  return result;
});

/**
 * Get daily analytics
 * GET /analytics/user/:userId/daily
 */
const get_daily_analytics = catchAsync(async (req) => {
  const { userId } = req.params;

  if (!userId) {
    throw new Error('User ID is required');
  }

  const result = await get_user_analytics_service({ userId, period: 'daily' });
  return result;
});

/**
 * Get weekly analytics
 * GET /analytics/user/:userId/weekly
 */
const get_weekly_analytics = catchAsync(async (req) => {
  const { userId } = req.params;

  if (!userId) {
    throw new Error('User ID is required');
  }

  const result = await get_user_analytics_service({ userId, period: 'weekly' });
  return result;
});

/**
 * Get monthly analytics
 * GET /analytics/user/:userId/monthly
 */
const get_monthly_analytics = catchAsync(async (req) => {
  const { userId } = req.params;

  if (!userId) {
    throw new Error('User ID is required');
  }

  const result = await get_user_analytics_service({ userId, period: 'monthly' });
  return result;
});

module.exports = {
  track_page_time,
  get_user_analytics,
  get_analytics_by_date_range,
  get_app_usage_stats,
  get_all_users_analytics,
  get_daily_analytics,
  get_weekly_analytics,
  get_monthly_analytics
}; 