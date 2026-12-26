const catchAsync = require("../helper/catchAsync");
const {
  create_video_analytics_service,
  get_all_video_analytics_service,
  get_video_analytics_by_user_service,
  update_video_analytics_service,
  delete_video_analytics_service,
} = require("../service/video_analytics.service");

const create_video_analytics = catchAsync(async (req) => {
  const videoAnalytics = await create_video_analytics_service(req.body);
  return videoAnalytics;
});

const get_all_video_analytics = catchAsync(async (req) => {
  const videoAnalytics = await get_all_video_analytics_service();
  return videoAnalytics;
});

const get_video_analytics_by_user = catchAsync(async (req) => {
  const videoAnalytics = await get_video_analytics_by_user_service(req.query);
  return videoAnalytics;
});

const update_video_analytics = catchAsync(async (req) => {
  const videoAnalytics = await update_video_analytics_service(req.body);
  return videoAnalytics;
});

const delete_video_analytics = catchAsync(async (req) => {
  const videoAnalytics = await delete_video_analytics_service(req.query.id);
  return videoAnalytics;
});

module.exports = {
  create_video_analytics,
  get_all_video_analytics,
  get_video_analytics_by_user,
  update_video_analytics,
  delete_video_analytics,
};

