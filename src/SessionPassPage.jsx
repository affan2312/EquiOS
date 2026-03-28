import React, { useState } from 'react';
import { checkUserSessionPass, initiateSessionPassPayment } from './utils/apiServices';

function extractSessionData(result) {
    const body = result?.data;
    const inner = body?.data ?? body;
    return {
        validUser: inner?.validUser === true,
        as_sessional_pass: inner?.as_sessional_pass === true,
    };
}

/** Handles `{ data: { data: { redirectUrl } } }` from payment initiate response. */
function extractPaymentRedirectUrl(result) {
    const root = result?.data;
    const mid = root?.data ?? root;
    const payload = mid?.data ?? mid;
    const url = payload?.redirectUrl;
    return typeof url === 'string' && url.length > 0 ? url : null;
}

export default function SessionPassPage() {
    const [id, setId] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageKind, setMessageKind] = useState('info');

    const show = (text, kind = 'info') => {
        setMessage(text);
        setMessageKind(kind);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmed = id.trim();
        if (!trimmed) {
            show('Please enter an ID.', 'warn');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const res = await checkUserSessionPass(trimmed);
            const { validUser, as_sessional_pass } = extractSessionData(res);

            if (!validUser) {
                show('User not found', 'error');
                return;
            }

            if (as_sessional_pass) {
                show('User already as sessional pass', 'ok');
                return;
            }

            const payRes = await initiateSessionPassPayment(trimmed);
            const redirectUrl = extractPaymentRedirectUrl(payRes);
            if (redirectUrl) {
                window.location.assign(redirectUrl);
                return;
            }
            show('Payment started but no redirect URL was returned.', 'warn');
        } catch (err) {
            show(err?.error || 'Something went wrong', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="session-pass">
            <h1>Session pass</h1>
            <form onSubmit={handleSubmit} className="session-pass__form">
                <label htmlFor="user-id">User ID</label>
                <input
                    id="user-id"
                    name="id"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    disabled={loading}
                    autoComplete="off"
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Please wait…' : 'Submit'}
                </button>
            </form>
            {message ? (
                <p
                    className={`session-pass__msg session-pass__msg--${messageKind}`}
                    role="status"
                >
                    {message}
                </p>
            ) : null}
        </main>
    );
}
