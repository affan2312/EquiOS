const express = require("express");
const notificationController = require("../controller/notification.controller");

const router = express.Router();

router.post("/send", notificationController.send_notification);

module.exports = router;
