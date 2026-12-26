const express = require('express');
const {
    initiatePhonePeSubscriptionSetup,
    initiatePhonePeSubscriptionQuickSetup,
    verifySubscriptionOrderStatus,
    handleSubscriptionCallback
} = require('../controller/payment.recurring.controller');

const recurringPaymentRoute = express.Router();

/** PhonePe Autopay — mandate for recurring UPI/card (separate from one-time checkout). */
recurringPaymentRoute.post('/subscription-setup', initiatePhonePeSubscriptionSetup);
/** Simple API: pass `mobile` + `amount`, backend creates merchant ids and returns intentUrl. */
recurringPaymentRoute.post('/subscription-setup/simple', initiatePhonePeSubscriptionQuickSetup);
recurringPaymentRoute.get('/subscription-order-status/:merchantOrderId', verifySubscriptionOrderStatus);
/** Configure this URL in PhonePe dashboard webhook settings for subscription callbacks. */
recurringPaymentRoute.post('/subscription-callback', handleSubscriptionCallback);

module.exports = recurringPaymentRoute;
