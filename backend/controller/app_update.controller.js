const catchAsync = require("../helper/catchAsync");
const { get_current_version_service } = require("../service/app_update.controller");

const get_current_version = catchAsync(async (req) => {
    const version = await get_current_version_service();
    return version;
})

module.exports = {
    get_current_version
}