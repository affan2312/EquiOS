const catchAsync = require("../helper/catchAsync");
const { get_points_for_all_users_service } = require("../service/points.service");

const get_user_points = catchAsync(async (req) => {
  // The endpoint computes points for ALL riders with `as_sessional_pass=true`.
  const points = await get_points_for_all_users_service(req.query);
  return points;
});

module.exports = { get_user_points };

