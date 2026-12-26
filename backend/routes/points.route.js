const express = require("express");
const { get_user_points } = require("../controller/points.controller");
const { get_session_passes } = require("../controller/session_pass.controller");

const PointsRouter = express.Router();

// Returns points breakdown (Children/Junior/Open) for all riders with session pass.
PointsRouter.get("/get_user_points", get_session_passes);

module.exports = PointsRouter;

