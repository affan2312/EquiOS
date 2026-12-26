const express = require("express");
const { send_feedback_email, contiinex_email } = require("../controller/website.controller");
const WebsiteRouter = express.Router();

WebsiteRouter.post('/send_feedback_email', send_feedback_email);


module.exports = WebsiteRouter;