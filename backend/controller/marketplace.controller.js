const catchAsync = require("../helper/catchAsync");
const { create_marketplace_listing_service, get_marketplace_listing_service, update_marketplace_listing_service, delete_marketplace_listing_service } = require("../service/marketplace.service");

const create_marketplace_listing = catchAsync(async (req) => {
    const marketplace_listing = await create_marketplace_listing_service(req.body);
    return marketplace_listing;
});

const get_marketplace_listing = catchAsync(async (req) => {
    const marketplace_listing = await get_marketplace_listing_service(req.query);
    return marketplace_listing;
});

const update_marketplace_listing = catchAsync(async (req) => {
    const marketplace_listing = await update_marketplace_listing_service(req.body);
    return marketplace_listing;
});

const delete_marketplace_listing = catchAsync(async (req) => {
    const marketplace_listing = await delete_marketplace_listing_service(req.query.id);
    return marketplace_listing;
});

module.exports = {
    create_marketplace_listing,
    get_marketplace_listing,
    update_marketplace_listing,
    delete_marketplace_listing
}