const Marketplace = require("../model/marketplace.model");

const create_marketplace_listing_service = async (data) => {
    const marketplace_listing = await Marketplace.create(data);
    return marketplace_listing;
}

const get_marketplace_listing_service = async (data) => {
    const marketplace_listing = await Marketplace.findAll(data);
    return marketplace_listing;
}

const update_marketplace_listing_service = async (data) => {
    const marketplace_listing = await Marketplace.update(data, { where: { id: data.id } });
    return marketplace_listing;
}

const delete_marketplace_listing_service = async (id) => {
    const marketplace_listing = await Marketplace.destroy({ where: { id: id } });
    return marketplace_listing;
}

module.exports = {
    create_marketplace_listing_service,
    get_marketplace_listing_service,
    update_marketplace_listing_service,
    delete_marketplace_listing_service
}