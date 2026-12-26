const { Router } = require('express');
const { create_marketplace_listing, get_marketplace_listing, update_marketplace_listing, delete_marketplace_listing } = require('../controller/marketplace.controller');

const MarketplaceRouter = Router();

MarketplaceRouter.post('/create_marketplace_listing', create_marketplace_listing);
MarketplaceRouter.get('/get_marketplace_listing', get_marketplace_listing);
MarketplaceRouter.patch('/update_marketplace_listing', update_marketplace_listing);
MarketplaceRouter.delete('/delete_marketplace_listing', delete_marketplace_listing);

module.exports = MarketplaceRouter;