const { StandardCheckoutClient, Env } = require('./phonepeLocalSdk');
const config = require('../config');

const clientId = config.phonePe.clientId;
const clientSecret = config.phonePe.clientSecret;
const clientVersion = Number(config.phonePe.clientVersion) || 1;

/** Match credentials to host: sandbox keys → pg-sandbox; prod keys → api.phonepe.com */
const rawEnv = String(config.phonePe.environment || 'PROD').toUpperCase();
const env =
    rawEnv === 'SANDBOX' || rawEnv === 'UAT' || rawEnv === 'PREPROD'
        ? Env.SANDBOX
        : Env.PRODUCTION;

const phonePeClient = StandardCheckoutClient.getInstance(clientId, clientSecret, clientVersion, env);
console.log(`PhonePe client initialized (${env})`);

module.exports = phonePeClient;
