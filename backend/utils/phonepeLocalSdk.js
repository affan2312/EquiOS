const axios = require('axios');
const crypto = require('crypto');

const Env = {
    SANDBOX: 'SANDBOX',
    PRODUCTION: 'PRODUCTION'
};

const BASE_URLS = {
    [Env.PRODUCTION]: {
        pgHostUrl: 'https://api.phonepe.com/apis/pg',
        oauthHostUrl: 'https://api.phonepe.com/apis/identity-manager'
    },
    [Env.SANDBOX]: {
        pgHostUrl: 'https://api-preprod.phonepe.com/apis/pg-sandbox',
        oauthHostUrl: 'https://api-preprod.phonepe.com/apis/pg-sandbox'
    }
};

const formatAxiosError = (error, context) => {
    const status = error?.response?.status;
    const body = error?.response?.data;
    const bodyMessage =
        (body && (body.message || body.error_description || body.error || body.code)) || '';
    const composed = `[phonepe:${context}] status=${status || 'NA'} message=${bodyMessage || error.message}`;
    const wrapped = new Error(composed);
    wrapped.response = error.response;
    wrapped.statusCode = status;
    wrapped.cause = error;
    return wrapped;
};

const assertSupportedEnv = (env) => {
    if (env !== Env.PRODUCTION && env !== Env.SANDBOX) {
        throw new Error(`PhonePe env must be PRODUCTION or SANDBOX. Received: ${env}`);
    }
};

class StandardCheckoutPayRequest {
    constructor(merchantOrderId, amount, redirectUrl, metaInfo, message, expireAfter) {
        this.merchantOrderId = merchantOrderId;
        this.amount = amount;
        this.metaInfo = metaInfo;
        this.expireAfter = expireAfter;
        this.paymentFlow = {
            type: 'PG_CHECKOUT',
            message,
            merchantUrls: {
                redirectUrl
            }
        };
    }

    static builder() {
        return new StandardCheckoutPayRequestBuilder();
    }
}

class StandardCheckoutPayRequestBuilder {
    merchantOrderId(value) {
        this._merchantOrderId = value;
        return this;
    }

    amount(value) {
        this._amount = value;
        return this;
    }

    redirectUrl(value) {
        this._redirectUrl = value;
        return this;
    }

    metaInfo(value) {
        this._metaInfo = value;
        return this;
    }

    message(value) {
        this._message = value;
        return this;
    }

    expireAfter(value) {
        this._expireAfter = value;
        return this;
    }

    build() {
        return new StandardCheckoutPayRequest(
            this._merchantOrderId,
            this._amount,
            this._redirectUrl,
            this._metaInfo,
            this._message,
            this._expireAfter
        );
    }
}

class StandardCheckoutClient {
    constructor(clientId, clientSecret, clientVersion, env) {
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.clientVersion = clientVersion;
        assertSupportedEnv(env);
        this.env = env;
        this.baseUrls = BASE_URLS[this.env];
        /** Full Authorization header value: `O-Bearer <access_token>` */
        this.oauthAuthPlain = null;
        /** Optional second token from OAuth response; some PG routes accept it when plain fails */
        this.oauthAuthEncrypted = null;
        this.oauthTokenReloadAt = 0;
    }

    static getInstance(clientId, clientSecret, clientVersion, env) {
        if (!StandardCheckoutClient._instance) {
            StandardCheckoutClient._instance = new StandardCheckoutClient(
                clientId,
                clientSecret,
                clientVersion,
                env
            );
            return StandardCheckoutClient._instance;
        }

        const nextFingerprint = `${clientId}:${clientSecret}:${clientVersion}:${env}`;
        const current = StandardCheckoutClient._instance;
        const currentFingerprint = `${current.clientId}:${current.clientSecret}:${current.clientVersion}:${current.env}`;
        if (nextFingerprint !== currentFingerprint) {
            throw new Error(
                `StandardCheckoutClient is already initialized with a different config.`
            );
        }
        return StandardCheckoutClient._instance;
    }

    async pay(payRequest) {
        return this._request('POST', '/checkout/v2/pay', payRequest);
    }

    async getOrderStatus(merchantOrderId, details = false) {
        const path = `/checkout/v2/order/${encodeURIComponent(merchantOrderId)}/status`;
        return this._request('GET', path, undefined, { details: String(!!details) });
    }

    /**
     * PhonePe Autopay — mandate / subscription setup (recurring).
     * @see https://developer.phonepe.com/payment-gateway/autopay/api-integration/api-reference/subscription-setup
     */
    async subscriptionSetup(payload, options = {}) {
        const extraHeaders = {};
        if (options.merchantId) {
            extraHeaders['X-MERCHANT-ID'] = options.merchantId;
        }
        return this._requestSubscriptionWithAuthFallback(
            'POST',
            '/subscriptions/v2/setup',
            payload,
            undefined,
            extraHeaders
        );
    }

    /**
     * PhonePe Autopay — subscription setup order status (after user completes mandate in app).
     */
    async getSubscriptionOrderStatus(merchantOrderId, details = true, options = {}) {
        const path = `/subscriptions/v2/order/${encodeURIComponent(merchantOrderId)}/status`;
        const extraHeaders = {};
        if (options.merchantId) {
            extraHeaders['X-MERCHANT-ID'] = options.merchantId;
        }
        return this._requestSubscriptionWithAuthFallback(
            'GET',
            path,
            undefined,
            { details: String(!!details) },
            extraHeaders
        );
    }

    /**
     * Subscriptions: on 401, force new OAuth then retry; if still 401, try encrypted_access_token when present.
     */
    async _requestSubscriptionWithAuthFallback(method, path, data, queryParams, extraHeaders) {
        const run = (reqOpts) =>
            this._request(method, path, data, queryParams, extraHeaders, reqOpts);

        try {
            return await run({});
        } catch (err) {
            const status = err.statusCode || err.response?.status;
            if (status !== 401) {
                throw err;
            }
        }

        try {
            return await run({ oauthForceRefresh: true });
        } catch (err) {
            const status = err.statusCode || err.response?.status;
            if (status !== 401 || !this.oauthAuthEncrypted) {
                throw err;
            }
        }

        return run({ oauthForceRefresh: true, oauthPreferEncrypted: true });
    }

    validateCallback(username, password, authorization, responseBody) {
        const expected = crypto
            .createHash('sha256')
            .update(`${username}:${password}`)
            .digest('hex');

        if (expected !== authorization) {
            throw new Error('Invalid Callback');
        }

        return typeof responseBody === 'string' ? JSON.parse(responseBody) : responseBody;
    }

    async _request(method, path, data, queryParams, extraHeaders = {}, reqOpts = {}) {
        const oauthHeader = await this._getOAuthHeader({
            forceRefresh: reqOpts.oauthForceRefresh === true,
            preferEncrypted: reqOpts.oauthPreferEncrypted === true
        });
        const url = new URL(`${this.baseUrls.pgHostUrl}${path}`);
        if (queryParams) {
            Object.entries(queryParams).forEach(([k, v]) => url.searchParams.set(k, v));
        }

        try {
            const response = await axios({
                method,
                url: url.toString(),
                data,
                headers: {
                    Accept: 'application/json',
                    Authorization: oauthHeader,
                    'Content-Type': 'application/json',
                    'x-source': 'API',
                    'x-source-version': 'V2',
                    'x-source-platform': 'BACKEND_NODE_SDK',
                    'x-source-platform-version': '2.0.1',
                    ...extraHeaders
                }
            });

            return response.data;
        } catch (error) {
            throw formatAxiosError(error, `api ${method} ${path}`);
        }
    }

    async _getOAuthHeader(opts = {}) {
        const now = Math.floor(Date.now() / 1000);
        const forceRefresh = opts.forceRefresh === true;
        const preferEncrypted = opts.preferEncrypted === true;

        if (!forceRefresh && this.oauthAuthPlain && now < this.oauthTokenReloadAt) {
            if (preferEncrypted && this.oauthAuthEncrypted) {
                return this.oauthAuthEncrypted;
            }
            return this.oauthAuthPlain;
        }

        const form = new URLSearchParams();
        form.set('client_id', this.clientId);
        form.set('client_secret', this.clientSecret);
        form.set('client_version', String(this.clientVersion));
        form.set('grant_type', 'client_credentials');

        let tokenRes;
        try {
            tokenRes = await axios.post(
                `${this.baseUrls.oauthHostUrl}/v1/oauth/token`,
                form.toString(),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        Accept: 'application/json'
                    }
                }
            );
        } catch (error) {
            throw formatAxiosError(error, 'oauth token');
        }

        const tokenData = tokenRes.data || {};
        const tokenType = tokenData.tokenType || tokenData.token_type;
        const accessToken = tokenData.accessToken || tokenData.access_token;
        const encryptedAccess =
            tokenData.encryptedAccessToken || tokenData.encrypted_access_token;

        let issuedAt = Number(tokenData.issuedAt ?? tokenData.issued_at ?? now);
        let expiresAt = Number(tokenData.expiresAt ?? tokenData.expires_at ?? now);
        if (issuedAt > 1e12) {
            issuedAt = Math.floor(issuedAt / 1000);
        }
        if (expiresAt > 1e12) {
            expiresAt = Math.floor(expiresAt / 1000);
        }
        const reloadAt = Math.floor(issuedAt + (expiresAt - issuedAt) / 2);

        if (!tokenType || !accessToken) {
            const err = new Error('[phonepe:oauth token] Missing token fields in response');
            err.response = { data: tokenData };
            err.statusCode = 500;
            throw err;
        }

        this.oauthAuthPlain = `${tokenType} ${accessToken}`;
        this.oauthAuthEncrypted = encryptedAccess ? `${tokenType} ${encryptedAccess}` : null;
        this.oauthTokenReloadAt = reloadAt > now ? reloadAt : now + 300;

        if (preferEncrypted && this.oauthAuthEncrypted) {
            return this.oauthAuthEncrypted;
        }
        return this.oauthAuthPlain;
    }
}

module.exports = {
    StandardCheckoutClient,
    Env,
    StandardCheckoutPayRequest
};
