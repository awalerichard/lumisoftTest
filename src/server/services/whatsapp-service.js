const { WhatsAppService } = require('../../lib/whatsapp-service');
const { config } = require('../config');

const whatsappService = new WhatsAppService({
  accessToken: config.whatsapp.accessToken,
  verifyToken: config.whatsapp.verifyToken,
});

module.exports = {
  whatsappService,
  WhatsAppService,
};
