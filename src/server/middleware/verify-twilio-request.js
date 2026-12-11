const twilio = require('twilio');
const { config } = require('../config');
const { logger } = require('../logger');

function verifyTwilioRequest(req, res, next) {
  if (!config.twilio.verifySignature) {
    return next();
  }

  const signature = req.headers['x-twilio-signature'];
  if (!signature) {
    logger.warn('Missing Twilio signature header');
    return res.status(403).send('Twilio signature required');
  }

  const requestUrl = `${config.publicBaseUrl.replace(/\/$/, '')}${req.originalUrl}`;
  const params = req.body || {};

  const isValid = twilio.validateRequest(config.twilio.authToken, signature, requestUrl, params);

  if (!isValid) {
    logger.warn({ requestUrl }, 'Invalid Twilio signature');
    return res.status(403).send('Invalid Twilio signature');
  }

  return next();
}

module.exports = {
  verifyTwilioRequest,
};
