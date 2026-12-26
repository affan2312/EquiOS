module.exports = {
    database:{
        name: process.env.DB_NAME,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        PORT: Number(process.env.DB_PORT) || 5432,
        dialect: 'postgres'
    },
    jwtSecret:{
        accessTokenSecret: process.env.JWT_ACCESS_SECRET,
        refreshTokenSecret: process.env.JWT_REFRESH_SECRET
    },
    version:{
        ios:{
            min_version:"1.0.53",
            required_version:"1.0.4",
            url:"https://apps.apple.com/in/app/equios/id6746412798"
        },
        android:{
            min_version:"1.0.53",
            required_version:"1.0.4",
            url:"https://play.google.com/store/apps/details?id=com.equios.equios"
        }
    },
    port: Number(process.env.PORT) || 4000,
    googleCloud: {
        projectId: process.env.GCP_PROJECT_ID,
        bucketName: process.env.GCS_BUCKET
    },
    phonePe: {
        clientId: process.env.PHONEPE_CLIENT_ID,
        clientSecret: process.env.PHONEPE_CLIENT_SECRET,
        clientVersion: 1,
        /** PROD | SANDBOX (or UAT / PREPROD → sandbox hosts). Must match where clientId/secret were issued. */
        environment: process.env.PHONEPE_ENV || 'SANDBOX',
        /**
         * Autopay subscription APIs: set true ONLY if PhonePe onboarded you as a partner (aggregator).
         * Direct merchants must use false — sending X-MERCHANT-ID otherwise causes 401 (see subscription-setup docs).
         */
        partnerIntegration: false,
        /** Used only when partnerIntegration is true (X-MERCHANT-ID). Kept here for dev; optional for direct merchants. */
        merchantId: process.env.PHONEPE_MERCHANT_ID,
        redirectUrl: 'https://equios-node-795560498566.asia-south1.run.app/payment/payment-callback',
        username: process.env.PHONEPE_WEBHOOK_USER,
        password: process.env.PHONEPE_WEBHOOK_PASSWORD,
        strictWebhookValidation: true,
        frontendReturnUrl: ''
    }
};




