const catchAsync = require("../helper/catchAsync");
const {
  create_session_pass_service,
  get_session_passes_service,
  get_session_pass_by_id_service,
  update_session_pass_service,
  delete_session_pass_service,
} = require("../service/session_pass.service");

const create_session_pass = catchAsync(async (req) => {
  return create_session_pass_service(req.body);
});

const get_session_passes = catchAsync(async (req) => {
  return get_session_passes_service(req.query);
});

const get_session_pass = catchAsync(async (req) => {
  const id = req.query.id || req.params.id;
  return get_session_pass_by_id_service(id);
});

const update_session_pass = catchAsync(async (req) => {
  return update_session_pass_service(req.body);
});

const delete_session_pass = catchAsync(async (req) => {
  const id = req.query.id ?? req.body?.id;
  return delete_session_pass_service({ id });
});

module.exports = {
  create_session_pass,
  get_session_passes,
  get_session_pass,
  update_session_pass,
  delete_session_pass,
};
