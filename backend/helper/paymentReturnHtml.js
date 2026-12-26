const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

/**
 * One HTML shell: content is driven only by `payload` from the API (no fixed success/fail copy in markup).
 * payload shape: { ui: { outcome, title, message, canRetry }, merchantOrderId, phonePe: {...} }
 */
const renderPaymentReturnPage = (payload) => {
    const bootRaw = JSON.stringify(payload).replace(/</g, '\\u003c');
    const ui = payload.ui || {};
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(ui.title || 'Payment')}</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #f4f6f8; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .card { background: #fff; padding: 2rem; border-radius: 12px; max-width: 420px; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
    h1 { margin: 0 0 0.5rem; font-size: 1.35rem; }
    p { color: #444; line-height: 1.5; margin: 0 0 1rem; }
    .meta { font-size: 0.85rem; color: #666; word-break: break-all; }
    .actions { margin-top: 1.25rem; display: flex; gap: 0.75rem; flex-wrap: wrap; }
    a, button {
      display: inline-block; padding: 0.6rem 1rem; border-radius: 8px; text-decoration: none;
      font-size: 0.95rem; cursor: pointer; border: none;
    }
    .primary { background: #2563eb; color: #fff; }
    .ghost { background: #e5e7eb; color: #111; }
    #status { min-height: 1.5rem; }
  </style>
</head>
<body>
  <div class="card">
    <h1 id="title">${escapeHtml(ui.title || '')}</h1>
    <p id="message">${escapeHtml(ui.message || '')}</p>
    <div id="status" class="meta" aria-live="polite"></div>
    <p class="meta">Order: <span id="orderId">${escapeHtml(payload.merchantOrderId || '')}</span></p>
    <p class="meta">PhonePe state: <span id="phonePeState">${escapeHtml(
        (payload.phonePe && payload.phonePe.state) || ''
    )}</span></p>
    <p class="meta">Latest paymentDetails[0] state: <span id="latestPaymentState">${escapeHtml(
        payload.phonePe && payload.phonePe.paymentDetails && payload.phonePe.paymentDetails[0]
            ? payload.phonePe.paymentDetails[0].state
            : ''
    )}</span></p>
    <div class="actions" id="actions"></div>
  </div>
  <script id="boot" type="application/json">${bootRaw}</script>
  <script>
    (function () {
      var bootEl = document.getElementById('boot');
      var payload = {};
      try { payload = JSON.parse(bootEl.textContent || '{}'); } catch (e) {}
      var mid = payload.merchantOrderId;
      var statusEl = document.getElementById('status');
      var actions = document.getElementById('actions');

      if (payload.ui && payload.ui.outcome === 'SUCCESS') {
        var passType = payload.ui.passType;
        statusEl.textContent =
            passType === 'session_pass'
                ? 'Session Pass activated.'
                : passType === 'plus_pass'
                    ? 'Plus activated.'
                    : 'Payment completed.';
      }

      function poll() {
        if (!mid) return;
        statusEl.textContent = 'Refreshing status…';
        fetch('/payment/order-status/' + encodeURIComponent(mid), { headers: { 'Accept': 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (body) {
            if (!body.success || !body.data) return;
            var d = body.data;
            document.getElementById('title').textContent = d.ui.title || '';
            document.getElementById('message').textContent = d.ui.message || '';
            if (d.ui.outcome === 'PENDING') {
              statusEl.textContent = 'Still pending — will poll again.';
              setTimeout(poll, 4000);
            } else {
              statusEl.textContent = 'Last status: ' + (d.phonePe && d.phonePe.state ? d.phonePe.state : '');
            }
            if (d.phonePe && d.phonePe.state) {
              document.getElementById('phonePeState').textContent = d.phonePe.state;
            }
            if (d.phonePe && d.phonePe.paymentDetails && d.phonePe.paymentDetails[0] && d.phonePe.paymentDetails[0].state) {
              document.getElementById('latestPaymentState').textContent = d.phonePe.paymentDetails[0].state;
            }
          })
          .catch(function () { statusEl.textContent = 'Could not refresh status.'; });
      }

      if (payload.ui && payload.ui.outcome === 'PENDING') {
        poll();
      }

      if (payload.ui && payload.ui.canRetry) {
        var retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'ghost';
        retry.textContent = 'Try again';
        retry.onclick = function () { window.history.back(); };
        actions.appendChild(retry);
      }
      var home = document.createElement('a');
      home.href = (payload.ui && payload.ui.ctaHref) ? payload.ui.ctaHref : '/';
      home.className = 'primary';
      home.textContent = (payload.ui && payload.ui.ctaText) ? payload.ui.ctaText : 'Go to app';
      actions.appendChild(home);
    })();
  </script>
</body>
</html>`;
};

const renderPaymentReturnErrorPage = (message) => {
    const safe = escapeHtml(message);
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Payment</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #f4f6f8; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .card { background: #fff; padding: 2rem; border-radius: 12px; max-width: 420px; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
    p { color: #b91c1c; }
    a { color: #2563eb; }
  </style>
</head>
<body>
  <div class="card">
    <h1 id="title">Something went wrong</h1>
    <p>${safe}</p>
    <p><a href="/">Return home</a></p>
  </div>
</body>
</html>`;
};

module.exports = {
    renderPaymentReturnPage,
    renderPaymentReturnErrorPage
};
