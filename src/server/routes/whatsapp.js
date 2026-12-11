const { Router } = require('express');
const asyncHandler = require('express-async-handler');
const { whatsappService, WhatsAppService } = require('../services/whatsapp-service');
const { conversationService } = require('../services/conversation-service');
const { logger } = require('../logger');

const router = Router();

function extractMessageText(message) {
  if (!message) {
    return null;
  }

  if (message.type === 'text') {
    return message.text?.body;
  }

  if (message.type === 'interactive') {
    const interactive = message.interactive;
    if (interactive?.type === 'button_reply') {
      return interactive.button_reply?.title || interactive.button_reply?.id;
    }
    if (interactive?.type === 'list_reply') {
      return interactive.list_reply?.title || interactive.list_reply?.id;
    }
  }

  return null;
}

router.get(
  '/whatsapp',
  (req, res) => {
    const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': verifyToken } = req.query;

    if (mode === 'subscribe' && challenge) {
      if (verifyToken && verifyToken === whatsappService.config.verifyToken) {
        return res.status(200).send(challenge);
      }

      return res.status(403).send('Verification token mismatch');
    }

    return res.status(400).send('Bad request');
  },
);

router.post(
  '/whatsapp',
  asyncHandler(async (req, res) => {
    const signature = req.headers['x-hub-signature-256'];
    const rawBody = req.rawBody || JSON.stringify(req.body);

    if (whatsappService.config.verifyToken && !signature) {
      logger.warn('Missing WhatsApp signature header');
      return res.status(403).send('Signature required');
    }

    if (signature && !whatsappService.verifyWebhookSignature(rawBody, signature)) {
      logger.warn('WhatsApp signature verification failed');
      return res.status(403).send('Invalid signature');
    }

    const messages = whatsappService.processWebhookPayload(req.body);

    for (const message of messages) {
      try {
        const from = message.from;
        const contactId = WhatsAppService.formatPhoneNumber(from);
        const text = extractMessageText(message);

        if (!text) {
          logger.info({ messageId: message.id }, 'Unsupported WhatsApp message type');
          continue;
        }

        const result = await conversationService.processTextMessage({
          channel: 'whatsapp',
          contactId,
          message: text,
          metadata: {
            messageId: message.id,
            waId: message?.from,
          },
        });

        await whatsappService.markAsRead(message.id);
        await whatsappService.sendMessage(contactId, result.responseText);
      } catch (error) {
        logger.error({ err: error, messageId: message?.id }, 'Failed to handle WhatsApp message');
      }
    }

    return res.status(200).send('EVENT_RECEIVED');
  }),
);

module.exports = router;
