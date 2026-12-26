const express = require("express");
const AppUpdateRouter = express.Router();
const { get_current_version } = require("../controller/app_update.controller");

AppUpdateRouter.get('/get_current_version', get_current_version);

module.exports = AppUpdateRouter;