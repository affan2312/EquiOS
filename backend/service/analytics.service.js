const Analytics = require('../model/analytics.model');
const { Op } = require('sequelize');
const sequelize = require('../helper/database');
const User = require('../model/user.model');

/**
 * Track page time for a user
 */
const track_page_time_service = async (payload) => {
  const { user_id, page_name, duration_seconds, device_info, session_id } = payload;
  
  const analytics = await Analytics.create({
    user_id,
    page_name,
    duration_seconds,
    device_info,
    session_id,
    timestamp: new Date()
  });

  return analytics;
};

/**
 * Get user analytics by time period
 */
const get_user_analytics_service = async (payload) => {
  const { userId, period = 'all' } = payload;
  
  let whereClause = { user_id: userId };
  let groupBy = ['page_name'];
  let attributes = [
    'page_name',
    [sequelize.fn('SUM', sequelize.col('duration_seconds')), 'total_seconds'],
    [sequelize.fn('COUNT', sequelize.col('user_page_analytics.id')), 'visit_count']
  ];

  // Add time period filtering
  if (period === 'daily') {
    attributes.push([
      sequelize.fn('DATE', sequelize.col('timestamp')), 
      'date'
    ]);
    groupBy.push(sequelize.fn('DATE', sequelize.col('timestamp')));
    whereClause.timestamp = {
      [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
    };
  } else if (period === 'weekly') {
    attributes.push([
      sequelize.fn('DATE_TRUNC', 'week', sequelize.col('timestamp')), 
      'week_start'
    ]);
    groupBy.push(sequelize.fn('DATE_TRUNC', 'week', sequelize.col('timestamp')));
    whereClause.timestamp = {
      [Op.gte]: new Date(new Date().setDate(new Date().getDate() - 7))
    };
  } else if (period === 'monthly') {
    attributes.push([
      sequelize.fn('DATE_TRUNC', 'month', sequelize.col('timestamp')), 
      'month_start'
    ]);
    groupBy.push(sequelize.fn('DATE_TRUNC', 'month', sequelize.col('timestamp')));
    whereClause.timestamp = {
      [Op.gte]: new Date(new Date().setMonth(new Date().getMonth() - 1))
    };
  }

  const analytics = await Analytics.findAll({
    where: whereClause,
    attributes: attributes,
    group: groupBy,
    order: period === 'all' ? 
      [[sequelize.fn('SUM', sequelize.col('duration_seconds')), 'DESC']] :
      [[attributes[attributes.length - 1][1], 'DESC']],
    raw: true
  });

  // Get user information separately
  const user = await User.findOne({
    where: { id: userId },
    attributes: ['id', 'name', 'email', 'user_type']
  });

  // Get device info for this user
  const deviceInfo = await Analytics.findOne({
    where: { user_id: userId },
    attributes: ['device_info'],
    order: [['timestamp', 'DESC']],
    raw: true
  });

  // Transform the data to include user information
  console.log(user);
  const result = analytics.map(item => {
    return {
      page_name: item.page_name,
      total_seconds: parseInt(item.total_seconds) || 0,
      visit_count: parseInt(item.visit_count) || 0,
      user_info: user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        user_type: user.user_type
      } : null,
      device_info: deviceInfo?.device_info || null,
      ...(period === 'daily' && { date: item.date }),
      ...(period === 'weekly' && { week_start: item.week_start }),
      ...(period === 'monthly' && { month_start: item.month_start })
    };
  });

  return result;
};

/**
 * Get analytics for specific date range
 */
const get_analytics_by_date_range_service = async (payload) => {
  const { userId, startDate, endDate } = payload;
  
  const analytics = await Analytics.findAll({
    where: {
      user_id: userId,
      timestamp: {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      }
    },
    attributes: [
      'page_name',
      [sequelize.fn('SUM', sequelize.col('duration_seconds')), 'total_seconds'],
      [sequelize.fn('COUNT', sequelize.col('user_page_analytics.id')), 'visit_count']
    ],
    group: ['page_name'],
    order: [[sequelize.fn('SUM', sequelize.col('duration_seconds')), 'DESC']],
    raw: true
  });

  // Get user information separately
  const user = await User.findOne({
    where: { id: userId },
    attributes: ['id', 'name', 'email', 'user_type']
  });

  // Get device info for this user
  const deviceInfo = await Analytics.findOne({
    where: { user_id: userId },
    attributes: ['device_info'],
    order: [['timestamp', 'DESC']],
    raw: true
  });

  // Transform the data to include user information
  const result = analytics.map(item => {
    return {
      page_name: item.page_name,
      total_seconds: parseInt(item.total_seconds) || 0,
      visit_count: parseInt(item.visit_count) || 0,
      user_info: user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        user_type: user.user_type
      } : null,
      device_info: deviceInfo?.device_info || null
    };
  });

  return result;
};

/**
 * Get overall app usage statistics
 */
const get_app_usage_stats_service = async (payload) => {
  const { userId } = payload;
  
  // Get user information
  const user = await User.findOne({
    where: { id: userId },
    attributes: ['id', 'name', 'email', 'user_type']
  });
  
  const stats = await Analytics.findOne({
    where: { user_id: userId },
    attributes: [
      [sequelize.fn('SUM', sequelize.col('duration_seconds')), 'total_time'],
      [sequelize.fn('COUNT', sequelize.col('user_page_analytics.id')), 'total_sessions'],
      [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('page_name'))), 'unique_pages']
    ],
    raw: true
  });

  // Get most visited page
  const mostVisited = await Analytics.findOne({
    where: { user_id: userId },
    attributes: [
      'page_name',
      [sequelize.fn('SUM', sequelize.col('duration_seconds')), 'total_seconds']
    ],
    group: ['page_name'],
    order: [[sequelize.fn('SUM', sequelize.col('duration_seconds')), 'DESC']],
    raw: true
  });

  // Get device info for this user
  const deviceInfo = await Analytics.findOne({
    where: { user_id: userId },
    attributes: ['device_info'],
    order: [['timestamp', 'DESC']],
    raw: true
  });

  return {
    total_time: parseInt(stats.total_time) || 0,
    total_sessions: parseInt(stats.total_sessions) || 0,
    unique_pages: parseInt(stats.unique_pages) || 0,
    user_id: userId,
    user_info: user ? {
      id: user.id,
      name: user.name,
      email: user.email,
      user_type: user.user_type
    } : null,
    device_info: deviceInfo?.device_info || null,
    most_visited_page: mostVisited || null
  };
};

/**
 * Get analytics for admin dashboard (all users)
 */
const get_all_users_analytics_service = async (payload) => {
  const { period = 'all' } = payload;
  
  let whereClause = {};
  let groupBy = ['page_name', 'user_page_analytics.user_id'];
  let attributes = [
    'user_id',
    'page_name',
    [sequelize.fn('SUM', sequelize.col('duration_seconds')), 'total_seconds'],
    [sequelize.fn('COUNT', sequelize.col('user_page_analytics.id')), 'visit_count']
  ];

  // Add time period filtering
  if (period === 'daily') {
    attributes.push([
      sequelize.fn('DATE', sequelize.col('timestamp')), 
      'date'
    ]);
    groupBy.push(sequelize.fn('DATE', sequelize.col('timestamp')));
    whereClause.timestamp = {
      [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
    };
  } else if (period === 'weekly') {
    attributes.push([
      sequelize.fn('DATE_TRUNC', 'week', sequelize.col('timestamp')), 
      'week_start'
    ]);
    groupBy.push(sequelize.fn('DATE_TRUNC', 'week', sequelize.col('timestamp')));
    whereClause.timestamp = {
      [Op.gte]: new Date(new Date().setDate(new Date().getDate() - 7))
    };
  } else if (period === 'monthly') {
    attributes.push([
      sequelize.fn('DATE_TRUNC', 'month', sequelize.col('timestamp')), 
      'month_start'
    ]);
    groupBy.push(sequelize.fn('DATE_TRUNC', 'month', sequelize.col('timestamp')));
    whereClause.timestamp = {
      [Op.gte]: new Date(new Date().setMonth(new Date().getMonth() - 1))
    };
  }

  const analytics = await Analytics.findAll({
    where: whereClause,
    attributes: attributes,
    group: groupBy,
    order: [[sequelize.fn('SUM', sequelize.col('duration_seconds')), 'DESC']],
    raw: true
  });

  console.log(analytics);

  // Get unique user IDs from analytics
  const userIds = [...new Set(analytics.map(item => item.user_id))];
  
  // Get user information for all users
  const users = await User.findAll({
    where: { id: userIds },
    attributes: ['id', 'name', 'email', 'user_type', 'user_id']
  });

  // Get device info for all users
  const deviceInfos = await Analytics.findAll({
    where: { user_id: userIds },
    attributes: ['user_id', 'device_info'],
    order: [['timestamp', 'DESC']],
    raw: true
  });

  // Create maps for quick lookup
  const userMap = users.reduce((map, user) => {
    map[user.id] = user;
    return map;
  }, {});

  const deviceMap = deviceInfos.reduce((map, device) => {
    if (!map[device.user_id]) {
      map[device.user_id] = device.device_info;
    }
    return map;
  }, {});

  // Transform the data to include user information
  const result = analytics.map(item => {
    const user = userMap[item.user_id];
    return {
      user_id: item.user_id,
      page_name: item.page_name,
      total_seconds: parseInt(item.total_seconds) || 0,
      visit_count: parseInt(item.visit_count) || 0,
      user_info: user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        user_type: user.user_type
      } : null,
      device_info: deviceMap[item.user_id] || null,
      ...(period === 'daily' && { date: item.date }),
      ...(period === 'weekly' && { week_start: item.week_start }),
      ...(period === 'monthly' && { month_start: item.month_start })
    };
  });

  return result;
};

module.exports = {
  track_page_time_service,
  get_user_analytics_service,
  get_analytics_by_date_range_service,
  get_app_usage_stats_service,
  get_all_users_analytics_service
}; 