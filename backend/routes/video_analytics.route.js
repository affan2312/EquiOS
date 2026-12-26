const express = require("express");
const {
  create_video_analytics,
  get_all_video_analytics,
  get_video_analytics_by_user,
  update_video_analytics,
  delete_video_analytics,
} = require("../controller/video_analytics.controller");

const VideoAnalyticsRouter = express.Router();

VideoAnalyticsRouter.post('/create', create_video_analytics);
VideoAnalyticsRouter.get('/get_all', get_all_video_analytics);
VideoAnalyticsRouter.get('/get_by_user', get_video_analytics_by_user);
VideoAnalyticsRouter.put('/update', update_video_analytics);
VideoAnalyticsRouter.delete('/delete', delete_video_analytics);

module.exports = VideoAnalyticsRouter;

