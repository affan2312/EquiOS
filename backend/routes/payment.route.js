const express = require('express');
const {
    initiatePhonePePayment,
    verifyOrderStatus,
    paymentReturnGet,
    handlePhonePeCallback
} = require('../controller/payment.controller');

const paymentRoute = express.Router();

paymentRoute.post('/initiate-payment', initiatePhonePePayment);
paymentRoute.get('/payment-callback', paymentReturnGet);
paymentRoute.post('/payment-callback', handlePhonePeCallback);
paymentRoute.get('/order-status/:merchantOrderId', verifyOrderStatus);

module.exports = paymentRoute;
