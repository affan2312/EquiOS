const config = require('../config');
const phonePeClient = require('../utils/phonepeClient');

const generateRecurringId = (prefix) => {
    const now = Date.now();
    const rand = Math.floor(Math.random() * 1000000);
    return `${prefix}${now}${rand}`;
};

const getRecurringCallbackUrl = () => {
    if (config.phonePe.subscriptionCallbackUrl) {
        return String(config.phonePe.subscriptionCallbackUrl).trim();
    }

    // Fallback to same host as redirectUrl when explicit callback URL is not configured.
    const fallbackPath = '/payment/recurring/subscription-callback';
    try {
        const u = new URL(config.phonePe.redirectUrl);
        return `${u.origin}${fallbackPath}`;
    } catch {
        return fallbackPath;
    }
};

const safeObject = (value) => {
    if (!value || typeof value !== 'object') return {};
    return value;
};

/**
 * Subscription APIs: X-MERCHANT-ID is mandatory only for partner integrations (PhonePe subscription-setup docs).
 * Direct merchants: omit header — use partnerIntegration true + merchantId only when PhonePe confirms partner mode.
 */
const phonePeSubscriptionClientOptions = () => {
    const pp = config.phonePe;
    if (pp.partnerIntegration !== true) {
        return {};
    }
    const id = pp.merchantId && String(pp.merchantId).trim();
    return id ? { merchantId: id } : {};
};

/** 401 on /subscriptions/v2/* is PhonePe rejecting OAuth for Autopay (not your Postman JWT). */
const attachPhonePeAutopay401Hint = (err) => {
    const status = err.statusCode ?? err.response?.status;
    if (status !== 401 || !err.message) return;
    if (String(err.message).includes('Autopay')) return;
    const hint = 'PhonePe Autopay is not enabled for this client/environment or credentials are not mapped for subscriptions. Enable Autopay for this MID and use matching environment credentials (sandbox creds with SANDBOX, prod creds with PROD). Standard checkout can work while subscription APIs still return 401.';
    err.message = `${err.message} — ${hint}`;

    // catchAsync currently prefers err.response.data.message; keep both in sync.
    if (err.response?.data && typeof err.response.data === 'object') {
        err.response.data.message = `${err.response.data.message || 'Authorization failed'} — ${hint}`;
    }
};

/**
 * Align with Autopay Python SDK (Frequency.ON_DEMAND) and REST samples that use "ON_DEMAND".
 * REST param table also lists "ONDEMAND"; we normalize to "ON_DEMAND" for on-demand.
 */
const normalizePhonePeSubscriptionFrequency = (frequency) => {
    const f = String(frequency || 'ON_DEMAND').trim().toUpperCase().replace(/-/g, '_');
    if (f === 'ONDEMAND') return 'ON_DEMAND';
    return f;
};

/**
 * PhonePe Autopay — same contract as SubscriptionClient.setup() / subscription-setup REST API.
 * @see https://developer.phonepe.com/payment-gateway/autopay/api-integration/api-reference/subscription-setup
 * @see https://developer.phonepe.com/payment-gateway/autopay/autopay-backend-sdk/python-sdk-autopay/introduction
 *
 * Amount: by default `amount` is rupees (×100 → paisa). Set `amountIsPaisa: true` to pass paisa like the Python SDK.
 * UPI_COLLECT: send `vpa` (and omit custom `paymentMode`) to mirror build_subscription_setup_upi_collect.
 * UPI_INTENT: iOS default targetApp is PHONEPE; Android default is com.phonepe.app (per REST docs).
 * orderExpireAt / subscriptionExpireAt: epoch milliseconds (Python: time.time()*1000), optional.
 */
const initiatePhonePeSubscriptionSetupService = async (body) => {
    const {
        amount,
        amountIsPaisa,
        merchantOrderId,
        merchantSubscriptionId,
        frequency = 'ON_DEMAND',
        amountType = 'FIXED',
        authWorkflowType = 'TRANSACTION',
        deviceOS = 'ANDROID',
        paymentMode,
        maxAmountInRupees,
        maxAmountIsPaisa,
        subscriptionExpireAt,
        orderExpireAt,
        metaInfo,
        targetApp,
        vpa
    } = body;

    if (amount == null || Number(amount) <= 0) {
        throw new Error('Valid amount is required');
    }
    if (!merchantOrderId) {
        throw new Error('merchantOrderId is required');
    }
    if (!merchantSubscriptionId) {
        throw new Error('merchantSubscriptionId is required');
    }

    const amountPaisa =
        amountIsPaisa === true || amountIsPaisa === 'true'
            ? Math.round(Number(amount))
            : Math.round(Number(amount) * 100);

    let maxPaisa;
    if (maxAmountInRupees != null && maxAmountInRupees !== '') {
        maxPaisa =
            maxAmountIsPaisa === true || maxAmountIsPaisa === 'true'
                ? Math.round(Number(maxAmountInRupees))
                : Math.round(Number(maxAmountInRupees) * 100);
    } else {
        maxPaisa = amountPaisa;
    }

    const isIos = String(deviceOS).toLowerCase() === 'ios';
    /** REST samples use ANDROID; param table lists Android / iOS — use these if PhonePe rejects. */
    const deviceOSStr = isIos ? 'iOS' : 'ANDROID';

    const vpaTrimmed = vpa != null ? String(vpa).trim() : '';
    let resolvedPaymentMode;
    if (paymentMode && typeof paymentMode === 'object') {
        resolvedPaymentMode = paymentMode;
    } else if (vpaTrimmed) {
        resolvedPaymentMode = {
            type: 'UPI_COLLECT',
            vpa: vpaTrimmed
        };
    } else {
        const defaultTargetApp = targetApp || (isIos ? 'PHONEPE' : 'com.phonepe.app');
        resolvedPaymentMode = {
            type: 'UPI_INTENT',
            targetApp: defaultTargetApp
        };
    }

    const callbackUrl = getRecurringCallbackUrl();
    const safeMeta = safeObject(metaInfo);
    const payload = {
        merchantOrderId,
        amount: amountPaisa,
        ...(orderExpireAt != null && orderExpireAt !== ''
            ? { expireAt: Number(orderExpireAt) }
            : {}),
        paymentFlow: {
            type: 'SUBSCRIPTION_SETUP',
            merchantSubscriptionId,
            authWorkflowType,
            amountType,
            maxAmount: maxPaisa,
            frequency: normalizePhonePeSubscriptionFrequency(frequency),
            ...(subscriptionExpireAt != null && subscriptionExpireAt !== ''
                ? { expireAt: Number(subscriptionExpireAt) }
                : {}),
            paymentMode: resolvedPaymentMode
        },
        deviceContext: {
            deviceOS: deviceOSStr
        },
        ...(Object.keys(safeMeta).length > 0 ? { metaInfo: safeMeta } : {})
    };

    let response;
    try {
        response = await phonePeClient.subscriptionSetup(payload, phonePeSubscriptionClientOptions());
    } catch (err) {
        attachPhonePeAutopay401Hint(err);
        throw err;
    }

    const intentOrRedirect = response.intentUrl || response.redirectUrl;

    return {
        success: true,
        code: 'SUBSCRIPTION_SETUP_INITIATED',
        message: 'Subscription mandate setup initiated',
        data: {
            merchantOrderId,
            merchantSubscriptionId,
            phonePe: response,
            intentUrl: intentOrRedirect,
            redirectUrl: intentOrRedirect,
            callbackUrl
        }
    };
};

/**
 * Convenience recurring setup API:
 * - client passes mobile + amount
 * - backend creates merchantOrderId/merchantSubscriptionId
 * - returns intent URL for mandate setup
 */
const initiatePhonePeSubscriptionQuickSetupService = async (body) => {
    const {
        mobile,
        amount,
        frequency = 'ON_DEMAND',
        amountType = 'FIXED',
        authWorkflowType = 'TRANSACTION',
        deviceOS = 'ANDROID',
        targetApp,
        vpa,
        maxAmountInRupees,
        maxAmountIsPaisa,
        amountIsPaisa
    } = body || {};

    if (!mobile) {
        throw new Error('mobile is required');
    }
    if (amount == null || Number(amount) <= 0) {
        throw new Error('Valid amount is required');
    }

    const merchantOrderId = generateRecurringId('MO');
    const merchantSubscriptionId = generateRecurringId('MS');

    return initiatePhonePeSubscriptionSetupService({
        mobile,
        amount,
        amountIsPaisa,
        merchantOrderId,
        merchantSubscriptionId,
        frequency,
        amountType,
        authWorkflowType,
        deviceOS,
        targetApp,
        vpa,
        maxAmountInRupees,
        maxAmountIsPaisa,
        metaInfo: {
            udf1: String(mobile)
        }
    });
};

/**
 * Poll mandate setup result after user completes flow in UPI/bank app.
 */
const verifySubscriptionOrderStatusService = async (merchantOrderId) => {
    if (!merchantOrderId) {
        throw new Error('merchantOrderId is required');
    }

    let orderStatusResponse;
    try {
        orderStatusResponse = await phonePeClient.getSubscriptionOrderStatus(
            merchantOrderId,
            true,
            phonePeSubscriptionClientOptions()
        );
    } catch (err) {
        attachPhonePeAutopay401Hint(err);
        throw err;
    }

    return {
        merchantOrderId,
        phonePe: orderStatusResponse
    };
};

const handlePhonePeSubscriptionCallbackService = async (callbackData, headers) => {
    const authorizationHeader =
        headers['authorization'] ||
        headers['Authorization'] ||
        headers['x-verify'] ||
        headers['X-VERIFY'];

    const responseBodyString =
        typeof callbackData === 'string' ? callbackData : JSON.stringify(callbackData);

    const strict = config.phonePe.strictWebhookValidation === true;
    let validatedCallback;

    try {
        validatedCallback = phonePeClient.validateCallback(
            config.phonePe.username,
            config.phonePe.password,
            authorizationHeader,
            responseBodyString
        );
    } catch (validationError) {
        if (strict) {
            const err = new Error(validationError.message || 'Invalid PhonePe callback signature');
            err.statusCode = 401;
            throw err;
        }
    }

    let parsedData;
    try {
        parsedData = typeof callbackData === 'string' ? JSON.parse(callbackData) : callbackData;
    } catch {
        parsedData = { rawData: callbackData };
    }

    const merchantOrderId =
        validatedCallback?.payload?.merchantOrderId ||
        validatedCallback?.payload?.orderId ||
        parsedData?.payload?.merchantOrderId ||
        parsedData?.payload?.orderId ||
        parsedData?.merchantOrderId ||
        parsedData?.orderId;

    if (!merchantOrderId) {
        const err = new Error('Could not read merchant order id from subscription callback');
        err.statusCode = 400;
        throw err;
    }

    const verified = await verifySubscriptionOrderStatusService(merchantOrderId);

    return {
        validated: !!validatedCallback,
        merchantOrderId,
        callbackUrl: getRecurringCallbackUrl(),
        phonePeStatus: verified.phonePe,
        raw: parsedData
    };
};

module.exports = {
    initiatePhonePeSubscriptionSetupService,
    initiatePhonePeSubscriptionQuickSetupService,
    verifySubscriptionOrderStatusService,
    handlePhonePeSubscriptionCallbackService
};
