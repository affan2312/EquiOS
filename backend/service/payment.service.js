const { StandardCheckoutPayRequest } = require('../utils/phonepeLocalSdk');
const config = require('../config');
const { normalizePhonePeOutcome } = require('../helper/phonePeOutcome');
const Transaction = require('../model/transaction.model');
const User = require('../model/user.model');
const phonePeClient = require('../utils/phonepeClient');

const generateTransactionId = (prefix = 'TXN') => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    return `${prefix}_${timestamp}_${random}`;
};

/** Ensures PhonePe can send the user back with our merchant order id in the query string. */
const appendMerchantOrderIdToRedirectUrl = (baseUrl, merchantOrderId) => {
    try {
        const u = new URL(baseUrl);
        u.searchParams.set('merchantOrderId', merchantOrderId);
        return u.toString();
    } catch {
        const sep = baseUrl.includes('?') ? '&' : '?';
        return `${baseUrl}${sep}merchantOrderId=${encodeURIComponent(merchantOrderId)}`;
    }
};

const extractMerchantOrderIdFromQuery = (query) => {
    if (!query || typeof query !== 'object') return null;
    return (
        query.merchantOrderId ||
        query.merchant_order_id ||
        query.orderId ||
        query.order_id ||
        null
    );
};

const mapOutcomeToDbStatus = (outcome) => {
    if (outcome === 'SUCCESS') return 'SUCCESS';
    if (outcome === 'FAILED') return 'FAILED';
    if (outcome === 'PENDING') return 'PENDING';
    return 'UNKNOWN';
};

const formatDateOnly = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

/**
 * After PhonePe verification: persist order status on `equios_transaction` (by `transaction_number` = merchantOrderId).
 * On SUCCESS, set `as_sessional_pass` for the user linked by `transaction.user_id` (equios_user.id).
 */
const syncTransactionAndUserSessionPass = async (merchantOrderId, uiOutcome) => {
    if (!merchantOrderId) return;

    const row = await Transaction.findOne({
        where: { transaction_number: merchantOrderId }
    });

    if (!row) {
        console.warn('[payment] No equios_transaction row for merchantOrderId:', merchantOrderId);
        return { passType: null };
    }

    const status = mapOutcomeToDbStatus(uiOutcome);
    await row.update({ status });

    let passType = null;
    if (uiOutcome === 'SUCCESS' && row.user_id != null && row.purpose === 'session_pass') {
        const now = new Date();
        const sessionalPassEnd = new Date(now);
        sessionalPassEnd.setFullYear(sessionalPassEnd.getFullYear() + 1);
        const [n] = await User.update(
            {
                as_sessional_pass: true,
                sessional_plus_date: formatDateOnly(now),
                sessional_pass_end_date: formatDateOnly(sessionalPassEnd)
            },
            { where: { id: row.user_id } }
        );
        if (n === 0) {
            console.warn('[payment] User not found for transaction user_id:', row.user_id);
        }
        passType = 'session_pass';
    }
    else if (uiOutcome === 'SUCCESS' && row.user_id != null && row.purpose === 'plus_pass') {
        const now = new Date();
        const asPlusEnd = new Date(now);
        asPlusEnd.setDate(asPlusEnd.getDate() + 30);
        const [n] = await User.update(
            {
                as_plus: true,
                as_plus_date: formatDateOnly(now),
                as_plus_end_date: formatDateOnly(asPlusEnd)
            },
            { where: { id: row.user_id } }
        );
        if (n === 0) {
            console.warn('[payment] User not found for transaction user_id:', row.user_id);
        }
        passType = 'plus_pass';
    }

    return { passType };
};

const initiatePhonePePaymentService = async (paymentData) => {
    try {
        const {
            amount,
            mobile,
            transactionId,
            id,
            purpose,
            redirectUrl
        } = paymentData;

        if (!purpose) {
            throw new Error('Purpose is required');
        }

        let finalAmount;
        if (purpose === 'session_pass') {
            finalAmount = 7500;
        } else if (purpose === 'plus_pass') {
            finalAmount = 500;
        } else {
            finalAmount = amount;
        }

        if (!finalAmount || finalAmount <= 0) {
            throw new Error('Valid amount is required');
        }

        if (!mobile) {
            throw new Error('Mobile number is required');
        }

        const finalTransactionId = transactionId || generateTransactionId();

        const baseRedirect = redirectUrl || config.phonePe.redirectUrl;
        const redirectWithOrderId = appendMerchantOrderIdToRedirectUrl(baseRedirect, finalTransactionId);

        const request = StandardCheckoutPayRequest.builder()
            .merchantOrderId(finalTransactionId)
            .amount(finalAmount * 100)
            .redirectUrl(redirectWithOrderId)
            .build();

        const response = await phonePeClient.pay(request);

        const checkoutUrl = response.redirectUrl || response.redirect_url;

        await Transaction.create({
            transaction_number: finalTransactionId,
            amount: finalAmount,
            status: 'PENDING',
            purpose: purpose,
            user_id: id
        });

        if (checkoutUrl) {
            return {
                success: true,
                code: 'PAYMENT_INITIATED',
                message: 'Payment initiated successfully',
                data: {
                    merchantOrderId: finalTransactionId,
                    merchantUserId: id,
                    redirectUrl: checkoutUrl,
                    amount: finalAmount,
                    mobile: mobile,
                    returnUrlUsed: redirectWithOrderId
                }
            };
        }

        throw new Error('Could not generate payment link');
    } catch (error) {
        if (!error.message) {
            error.message = 'Payment initiation failed';
        }
        throw error;
    }
};

/**
 * Source of truth: PhonePe getOrderStatus(merchantOrderId).
 */
const verifyOrderStatusService = async (merchantOrderId) => {
    if (!merchantOrderId) {
        throw new Error('merchantOrderId is required');
    }

    const orderStatusResponse = await phonePeClient.getOrderStatus(merchantOrderId, true);

    const latest = orderStatusResponse.paymentDetails && orderStatusResponse.paymentDetails[0];
    const ui = normalizePhonePeOutcome(orderStatusResponse.state, latest && latest.state);

    const syncResult = await syncTransactionAndUserSessionPass(merchantOrderId, ui.outcome);
    const passType = syncResult?.passType;
    // const ctaHref = config.phonePe.frontendReturnUrl || '/';

    if (ui.outcome === 'SUCCESS') {
        if (passType === 'session_pass') {
            ui.title = 'Session Pass successful';
            ui.message = 'Your session pass is now active. Please navigate to the app to continue.';
            // ui.ctaText = 'Please navigate to app';
            // ui.ctaHref = ctaHref;
        } else if (passType === 'plus_pass') {
            ui.title = 'Plus successful';
            ui.message = 'Your Plus is now active. Please navigate to the app to continue.';
            // ui.ctaText = 'Please navigate to app';
            // ui.ctaHref = ctaHref;
        } else {
            // ui.ctaText = 'Please navigate to app';
            // ui.ctaHref = ctaHref;
        }
    }

    return {
        merchantOrderId,
        phonePe: {
            orderId: orderStatusResponse.orderId,
            state: orderStatusResponse.state,
            amount: orderStatusResponse.amount,
            errorCode: orderStatusResponse.errorCode,
            detailedErrorCode: orderStatusResponse.detailedErrorCode,
            paymentDetails: orderStatusResponse.paymentDetails
        },
        ui: {
            outcome: ui.outcome,
            title: ui.title,
            message: ui.message,
            canRetry: ui.canRetry,
            ctaText: ui.ctaText,
            ctaHref: ui.ctaHref,
            passType
        }
    };
};

const handlePhonePeBrowserReturnService = async (req) => {
    const merchantOrderId = extractMerchantOrderIdFromQuery(req.query);

    if (!merchantOrderId) {
        const err = new Error(
            'Missing merchantOrderId in return URL. Ensure redirectUrl includes ?merchantOrderId=... (appended on initiate).'
        );
        err.statusCode = 400;
        throw err;
    }

    return verifyOrderStatusService(merchantOrderId);
};

const handlePhonePeCallbackService = async (callbackData, headers) => {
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
        const usernameConfigured = config.phonePe.username;
        const passwordConfigured = config.phonePe.password;

        validatedCallback = phonePeClient.validateCallback(
            usernameConfigured,
            passwordConfigured,
            authorizationHeader,
            responseBodyString
        );
    } catch (validationError) {
        console.error('Callback validation failed:', validationError);
        if (strict) {
            const err = new Error(validationError.message || 'Invalid PhonePe callback signature');
            err.statusCode = 401;
            throw err;
        }
    }

    let parsedData;
    try {
        parsedData = typeof callbackData === 'string' ? JSON.parse(callbackData) : callbackData;
    } catch (parseError) {
        parsedData = { rawData: callbackData };
    }

    let state;

    if (validatedCallback) {
        state = validatedCallback.payload?.state;
    } else {
        state =
            parsedData.payload?.state ||
            parsedData.state ||
            parsedData.status;
    }

    const merchantOrderId =
        validatedCallback?.payload?.merchantOrderId ||
        parsedData.payload?.merchantOrderId ||
        validatedCallback?.payload?.orderId ||
        parsedData.payload?.orderId ||
        parsedData.merchantOrderId ||
        parsedData.orderId;

    if (!merchantOrderId) {
        const err = new Error('Could not read merchant order id from callback');
        err.statusCode = 400;
        throw err;
    }

    const orderStatusResponse = await phonePeClient.getOrderStatus(merchantOrderId, true);
    const latest = orderStatusResponse.paymentDetails && orderStatusResponse.paymentDetails[0];
    const ui = normalizePhonePeOutcome(orderStatusResponse.state, latest && latest.state);

    const syncResult = await syncTransactionAndUserSessionPass(merchantOrderId, ui.outcome);
    const passType = syncResult?.passType;
    const ctaHref = config.phonePe.frontendReturnUrl || '/';

    if (ui.outcome === 'SUCCESS') {
        if (passType === 'session_pass') {
            ui.title = 'Session Pass successful';
            ui.message = 'Your session pass is now active. Please navigate to the app to continue.';
            ui.ctaText = 'Please navigate to app';
            ui.ctaHref = ctaHref;
        } else if (passType === 'plus_pass') {
            ui.title = 'Plus successful';
            ui.message = 'Your Plus is now active. Please navigate to the app to continue.';
            ui.ctaText = 'Please navigate to app';
            ui.ctaHref = ctaHref;
        } else {
            ui.ctaText = 'Please navigate to app';
            ui.ctaHref = ctaHref;
        }
    }

    return {
        merchantOrderId,
        webhookState: state,
        validated: !!validatedCallback,
        phonePe: {
            orderId: orderStatusResponse.orderId,
            state: orderStatusResponse.state,
            amount: orderStatusResponse.amount,
            paymentDetails: orderStatusResponse.paymentDetails
        },
        ui: {
            outcome: ui.outcome,
            title: ui.title,
            message: ui.message,
            canRetry: ui.canRetry,
            ctaText: ui.ctaText,
            ctaHref: ui.ctaHref,
            passType
        }
    };
};

module.exports = {
    initiatePhonePePaymentService,
    verifyOrderStatusService,
    handlePhonePeBrowserReturnService,
    handlePhonePeCallbackService
};
