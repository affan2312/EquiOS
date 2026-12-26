const catchAsync = require("../helper/catchAsync");
const config = require("../config");
const {
    initiatePhonePePaymentService,
    verifyOrderStatusService,
    handlePhonePeBrowserReturnService,
    handlePhonePeCallbackService
} = require("../service/payment.service");
const {
    renderPaymentReturnPage,
    renderPaymentReturnErrorPage
} = require("../helper/paymentReturnHtml");

const initiatePhonePePayment = catchAsync(async (req) => {
    return initiatePhonePePaymentService(req.body);
});

const verifyOrderStatus = catchAsync(async (req) => {
    const { merchantOrderId } = req.params;
    return verifyOrderStatusService(merchantOrderId);
});

/**
 * Browser redirect from PhonePe uses GET. We verify with getOrderStatus (source of truth) and render UI from API fields.
 */
const paymentReturnGet = async (req, res) => {
    try {
        const result = await handlePhonePeBrowserReturnService(req);

        if (config.phonePe.frontendReturnUrl) {
            const u = new URL(config.phonePe.frontendReturnUrl);
            u.searchParams.set("merchantOrderId", result.merchantOrderId);
            u.searchParams.set("outcome", result.ui.outcome);
            return res.redirect(302, u.toString());
        }

        return res.status(200).type("html").send(renderPaymentReturnPage(result));
    } catch (error) {
        const code = error.statusCode || 500;
        return res
            .status(code)
            .type("html")
            .send(renderPaymentReturnErrorPage(error.message || "Payment return failed"));
    }
};

/**
 * Server-to-server webhook (JSON body + Authorization). Responds with JSON (not HTML).
 */
const handlePhonePeCallback = async (req, res) => {
    try {
        const result = await handlePhonePeCallbackService(req.body, req.headers);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        const code = error.statusCode || 500;
        return res.status(code).json({
            success: false,
            message: error.message || "Callback processing failed"
        });
    }
};

module.exports = {
    initiatePhonePePayment,
    verifyOrderStatus,
    paymentReturnGet,
    handlePhonePeCallback
};
