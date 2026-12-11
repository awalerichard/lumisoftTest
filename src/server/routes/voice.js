const { Router } = require('express');
const asyncHandler = require('express-async-handler');
const { twilioVoiceService } = require('../services/twilio-voice-service');
const { verifyTwilioRequest } = require('../middleware/verify-twilio-request');
const { logger } = require('../logger');

const router = Router();

router.post(
  '/voice',
  verifyTwilioRequest,
  asyncHandler(async (req, res) => {
    const { From, To, CallSid } = req.body;
    logger.info({ From, To, CallSid }, 'Received Twilio voice webhook');

    const twiml = twilioVoiceService.buildStreamTwiml({
      from: From,
      to: To,
      callSid: CallSid,
    });

    res.type('text/xml');
    res.send(twiml);
  }),
);

router.post(
  '/voice/status',
  verifyTwilioRequest,
  asyncHandler(async (req, res) => {
    logger.info({ body: req.body }, 'Twilio voice status callback received');
    res.status(200).json({ status: 'ok' });
  }),
);

module.exports = router;
