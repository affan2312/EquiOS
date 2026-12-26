const express = require('express');
const analyticsController = require('../controller/analytics.controller');

const router = express.Router();

router.post('/track', analyticsController.track_page_time);

router.get('/user/:userId', analyticsController.get_user_analytics);

// Get analytics by date range
router.get('/user/:userId/range', analyticsController.get_analytics_by_date_range);

// Get app usage statistics for a user
router.get('/user/:userId/stats', analyticsController.get_app_usage_stats);

// Get all users analytics (for admin dashboard)
router.get('/all', analyticsController.get_all_users_analytics);

// Specific period endpoints
router.get('/user/:userId/daily', analyticsController.get_daily_analytics);
router.get('/user/:userId/weekly', analyticsController.get_weekly_analytics);
router.get('/user/:userId/monthly', analyticsController.get_monthly_analytics);

module.exports = router; 