const catchAsync = require("../helper/catchAsync");

const { user_check_service, user_register_service, get_riders_service, update_password_service, forgot_password_service, admin_login_service } = require("../service/auth.service");

const user_check = catchAsync(  async (req) => {
    const user = await user_check_service(req.body);
    return user;
})

const user_register = catchAsync(async (req) => {
    const user = await user_register_service(req.body);
    return user;
})

const get_riders = catchAsync(async (req) => {
    const riders = await get_riders_service(req.body);
    return riders;
})

const update_password = catchAsync(async (req) => {
    const user = await update_password_service(req.body);
    return user;
})

const forgot_password = catchAsync(async (req) => {
    const user = await forgot_password_service(req.body);
    return user;
})

const admin_login = catchAsync(async (req) => {
    const user = await admin_login_service(req.body);
    return user;
})

module.exports = {
    user_check,
    user_register,
    get_riders,
    update_password,
    forgot_password,
    admin_login
}