const admin = require("firebase-admin");
const path = require("path");

function ensureFirebaseInitialized() {
  if (admin.apps.length > 0) {
    return;
  }
  const serviceAccountPath =
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH ||
    path.join(__dirname, "..", "google-services.json");
  // Service account JSON (same shape as Firebase Admin SDK key file)
  const serviceAccount = require(serviceAccountPath);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

module.exports = { admin, ensureFirebaseInitialized };
