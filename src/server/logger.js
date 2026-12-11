const pino = require('pino');
const { config } = require('./config');

const logger = pino({
  level: process.env.LOG_LEVEL || (config.isProduction ? 'info' : 'debug'),
  base: {
    app: 'chiron-backend',
    env: config.env,
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'config.telnyx.apiKey',
      'config.telnyx.webhookSecret',
      'config.supabase.serviceRoleKey',
      'config.supabase.anonKey',
      'config.admin.secret',
      'config.invites.tokenSalt',
    ],
    remove: true,
  },
});

module.exports = {
  logger,
};
