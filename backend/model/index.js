const User = require('./user.model');
const Analytics = require('./analytics.model');
const SessionPass = require('./session_pass.model');

// Initialize associations
const models = {
  User,
  Analytics,
  SessionPass,
};

// Call associate functions if they exist
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = models; 