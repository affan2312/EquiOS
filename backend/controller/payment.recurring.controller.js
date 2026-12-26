const catchAsync = require("../helper/catchAsync");
const {
    initiatePhonePeSubscriptionSetupService,
    initiatePhonePeSubscriptionQuickSetupService,
    verifySubscriptionOrderStatusService,
    handlePhonePeSubscriptionCallbackService
} = require("../service/payment.recurring.service");

/** Recurring / Autopay mandate setup (UPI intent by default; override `paymentMode` for other flows per PhonePe docs). */
const initiatePhonePeSubscriptionSetup = catchAsync(async (req) => {
    return initiatePhonePeSubscriptionSetupService(req.body);
});

const verifySubscriptionOrderStatus = catchAsync(async (req) => {
    const { merchantOrderId } = req.params;
    return verifySubscriptionOrderStatusService(merchantOrderId);
});

const initiatePhonePeSubscriptionQuickSetup = catchAsync(async (req) => {
    return initiatePhonePeSubscriptionQuickSetupService(req.body);
});

const handleSubscriptionCallback = async (req, res) => {
    try {
        const result = await handlePhonePeSubscriptionCallbackService(req.body, req.headers);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        const code = error.statusCode || 500;
        return res.status(code).json({
            success: false,
            message: error.message || "Subscription callback processing failed"
        });
    }
};

module.exports = {
    initiatePhonePeSubscriptionSetup,
    initiatePhonePeSubscriptionQuickSetup,
    verifySubscriptionOrderStatus,
    handleSubscriptionCallback
};
