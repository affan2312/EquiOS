const express = require("express");
const {
  create_session_pass,
  get_session_passes,
  get_session_pass,
  update_session_pass,
  delete_session_pass,
} = require("../controller/session_pass.controller");

const SessionPassRouter = express.Router();

SessionPassRouter.post("/create_session_pass", create_session_pass);
SessionPassRouter.get("/get_session_passes", get_session_passes);
SessionPassRouter.get("/get_session_pass/:id", get_session_pass);
SessionPassRouter.get("/get_session_pass", get_session_pass);
SessionPassRouter.put("/update_session_pass", update_session_pass);
SessionPassRouter.delete("/delete_session_pass", delete_session_pass);

module.exports = SessionPassRouter;
