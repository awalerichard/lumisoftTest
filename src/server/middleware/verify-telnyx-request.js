const { config } = require('../config');
const { logger } = require('../logger');

let telnyxClient = null;

function getTelnyxClient() {
  if (telnyxClient) return telnyxClient;
  const apiKey = process.env.TELNYX_API_KEY;
  if (!apiKey) {
    logger.warn('TELNYX_API_KEY missing; skipping Telnyx signature verification');
    return null;
  }
  // Lazy-require only when we actually need to verify
  telnyxClient = require('telnyx')(apiKey);
  return telnyxClient;
}

function verifyTelnyxRequest(req, res, next) {
  if (!config.telnyx.verifySignature || !config.telnyx.webhookSecret) {
    return next();
  }

  const telnyx = getTelnyxClient();
  if (!telnyx) {
    return next();
  }

  const signature = req.headers['telnyx-signature-ed25519'];
  const timestamp = req.headers['telnyx-timestamp'];

  if (!signature || !timestamp) {
    logger.warn('Missing Telnyx signature headers');
    return res.status(403).send('Telnyx signature required');
  }

  try {
    telnyx.webhooks.constructEvent(
      req.rawBody || '',
      signature,
      timestamp,
      config.telnyx.webhookSecret,
    );
  } catch (error) {
    logger.warn({ err: error?.message || error }, 'Invalid Telnyx signature');
    return res.status(403).send('Invalid Telnyx signature');
  }

  return next();
}

module.exports = {
  verifyTelnyxRequest,
};
