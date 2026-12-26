/**
 * Map PhonePe order / payment states to a small stable set for UI + DB.
 * PhonePe returns values like checkout.order.completed (see SDK + docs).
 */
const normalizePhonePeOutcome = (orderState, latestPaymentDetailState) => {
    const o = (orderState || '').toString().toLowerCase();
    const l = (latestPaymentDetailState || '').toString().toLowerCase();

    // Prefer mapping based on order-level state first.
    // PhonePe can return either structured values (checkout.order.completed) or generic values (COMPLETED/SUCCESS/FAILED/PENDING),
    // and the latest paymentDetails[0].state can sometimes differ.

    // FAILED-like
    if (
        o.includes('checkout.order.failed') ||
        o.includes('checkout.transaction.attempt.failed') ||
        o.includes('payment_failed') ||
        o.includes('payment_error') ||
        o.includes('failed') ||
        o.includes('error') ||
        o.includes('cancelled') ||
        o.includes('canceled') ||
        o.includes('fail')
    ) {
        return {
            outcome: 'FAILED',
            title: 'Payment failed',
            message: 'The payment could not be completed. You can try again.',
            canRetry: true
        };
    }

    // SUCCESS-like
    if (
        o.includes('checkout.order.completed') ||
        o.includes('payment_success') ||
        o.includes('payment_successful') ||
        o.includes('completed') ||
        o.includes('success')
    ) {
        return {
            outcome: 'SUCCESS',
            title: 'Payment successful',
            message: 'Your payment was completed.',
            canRetry: false
        };
    }

    // PENDING-like
    if (
        o.includes('pending') ||
        o.includes('created') ||
        o.includes('in_progress') ||
        o.includes('in progress') ||
        o.includes('processing')
    ) {
        return {
            outcome: 'PENDING',
            title: 'Payment pending',
            message: 'We are waiting for confirmation from PhonePe. Check again in a moment.',
            canRetry: false
        };
    }

    // If order state is unknown/empty, fallback to latest payment detail.
    if (l.includes('payment_failed') || l.includes('payment_error') || l.includes('failed') || l.includes('error')) {
        return {
            outcome: 'FAILED',
            title: 'Payment failed',
            message: 'The payment could not be completed. You can try again.',
            canRetry: true
        };
    }
    if (l.includes('payment_success') || l.includes('payment_successful') || l.includes('success') || l.includes('completed')) {
        return {
            outcome: 'SUCCESS',
            title: 'Payment successful',
            message: 'Your payment was completed.',
            canRetry: false
        };
    }
    if (l.includes('pending') || l.includes('created') || l.includes('in_progress') || l.includes('processing')) {
        return {
            outcome: 'PENDING',
            title: 'Payment pending',
            message: 'We are waiting for confirmation from PhonePe. Check again in a moment.',
            canRetry: false
        };
    }

    return {
        outcome: 'UNKNOWN',
        title: 'Payment status',
        message: 'We could not determine the final status. Verify using order status or contact support.',
        canRetry: true
    };
};

module.exports = {
    normalizePhonePeOutcome
};
