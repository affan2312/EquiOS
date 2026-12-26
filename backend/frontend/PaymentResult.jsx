import { useEffect, useState } from 'react';

/**
 * Dynamic payment result screen: all labels come from API (`data.ui`).
 * Set `apiBase` to your Node server origin, e.g. import.meta.env.VITE_API_URL
 */
export function PaymentResult({ apiBase = '', merchantOrderId: merchantOrderIdProp }) {
    const [merchantOrderId] = useState(() => {
        if (merchantOrderIdProp) return merchantOrderIdProp;
        const q = new URLSearchParams(window.location.search);
        return q.get('merchantOrderId') || '';
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [payload, setPayload] = useState(null);

    useEffect(() => {
        if (!merchantOrderId) {
            setLoading(false);
            setError(new Error('Missing merchantOrderId'));
            return;
        }

        const base = apiBase.replace(/\/$/, '');
        const url = `${base}/payment/order-status/${encodeURIComponent(merchantOrderId)}`;

        const load = () =>
            fetch(url, { headers: { Accept: 'application/json' } })
                .then((r) => r.json().then((body) => ({ ok: r.ok, body })))
                .then(({ ok, body }) => {
                    if (!ok || !body.success) {
                        throw new Error(body.message || 'Status request failed');
                    }
                    setPayload(body.data);
                    setError(null);
                    if (body.data?.ui?.outcome === 'PENDING') {
                        setTimeout(load, 4000);
                    }
                })
                .catch((e) => setError(e));

        setLoading(true);
        load().finally(() => setLoading(false));
    }, [apiBase, merchantOrderId]);

    if (loading && !payload) {
        return <p role="status">Loading payment status…</p>;
    }

    if (error) {
        return (
            <div>
                <h1>Payment</h1>
                <p role="alert">{error.message}</p>
            </div>
        );
    }

    if (!payload) {
        return null;
    }

    const { ui } = payload;

    return (
        <div>
            <h1>{ui?.title}</h1>
            <p>{ui?.message}</p>
            <p>
                <small>Order: {payload.merchantOrderId}</small>
            </p>
            {ui?.canRetry ? (
                <button type="button" onClick={() => window.history.back()}>
                    Try again
                </button>
            ) : null}
        </div>
    );
}
