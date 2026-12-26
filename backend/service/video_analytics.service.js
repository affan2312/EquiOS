const VideoAnalytics = require("../model/video_analytics.model");

const create_video_analytics_service = async (body) => {
  
  
 

  const videoAnalytics = await VideoAnalytics.create(body);
  
  return videoAnalytics;
};

const get_all_video_analytics_service = async () => {
  const videoAnalytics = await VideoAnalytics.findAll({
    order: [['created_at', 'DESC']]
  });
  return videoAnalytics;
};

const get_video_analytics_by_user_service = async (query) => {
  const videoAnalytics = await VideoAnalytics.findAll({
    where: { user_id: query.user_id },
    order: [['created_at', 'DESC']]
  });
  return videoAnalytics;
};

const update_video_analytics_service = async (body) => {
  const { user_id, ai_response } = body;
  
  if (!user_id) {
    throw new Error("user_id is required");
  }

  const videoAnalytics = await VideoAnalytics.findOne({
    where: { user_id: user_id }
  });

  if (!videoAnalytics) {
    throw new Error("Video analytics not found for this user");
  }

  const updated = await VideoAnalytics.update(
    { ai_response },
    { where: { user_id: user_id } }
  );

  return updated;
};

const delete_video_analytics_service = async (id) => {
  const videoAnalytics = await VideoAnalytics.destroy({
    where: { id: id }
  });
  
  if (!videoAnalytics) {
    throw new Error("Video analytics not found");
  }
  
  return videoAnalytics;
};

module.exports = {
  create_video_analytics_service,
  get_all_video_analytics_service,
  get_video_analytics_by_user_service,
  update_video_analytics_service,
  delete_video_analytics_service,
};

