const catchAsync = require("../helper/catchAsync");
const { send_notification_service } = require("../service/notification.service");

/**
 * POST /notification/send
 * Body: { fcmToken, title, body }
 */
const send_notification = catchAsync(async (req) => {
  const { fcmToken, title, body } = req.body;
  return await send_notification_service({ fcmToken, title, body });
});

module.exports = {
  send_notification,
};
