const { admin, ensureFirebaseInitialized } = require("../config/firebaseAdmin");

/**
 * Send an FCM notification to a single device.
 * @param {{ fcmToken: string, title: string, body: string }} payload
 */
const send_notification_service = async (payload) => {
  const { fcmToken, title, body } = payload;

  if (!fcmToken || !title || !body) {
    const err = new Error("fcmToken, title, and body are required");
    err.statusCode = 400;
    throw err;
  }

  ensureFirebaseInitialized();

  const message = {
    token: fcmToken,
    notification: {
      title,
      body,
    },
    android: {
      notification: {
        sound: "default",
      },
    },
    apns: {
      payload: {
        aps: {
          sound: "default",
        },
      },
    },
  };

  const messageId = await admin.messaging().send(message);
  return { messageId };
};

module.exports = {
  send_notification_service,
};
