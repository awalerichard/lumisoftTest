const { ChironAgent } = require('../../lib/chiron-agent');
const { config } = require('../config');
const { logger } = require('../logger');
const { sessionStore } = require('../state/session-store');
const { defaultRestaurantInfo } = require('./restaurant-service');

class ConversationService {
  constructor({ sessionStore }) {
    this.sessionStore = sessionStore;
    this.agent = new ChironAgent({
      aiProvider: config.ai.provider,
      openaiApiKey: config.ai.openai.apiKey,
      openaiModel: config.ai.openai.model,
      geminiApiKey: config.ai.gemini.apiKey,
      geminiModel: config.ai.gemini.model,
      restaurantInfo: defaultRestaurantInfo,
    });
  }

  async processTextMessage({ channel, contactId, message, metadata = {} }) {
    if (!message || !message.trim()) {
      throw new Error('Message cannot be empty');
    }

    const session = this.sessionStore.getOrCreateSession({ channel, contactId, metadata });

    this.sessionStore.appendMessage(channel, contactId, { role: 'user', content: message, timestamp: Date.now() });

    const conversation = {
      context: session.context || {},
      messages: session.messages,
    };

    try {
      const { response, updatedContext } = await this.agent.processMessage(message, conversation);

      this.sessionStore.appendMessage(channel, contactId, {
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
      });
      this.sessionStore.updateContext(channel, contactId, updatedContext);

      return {
        sessionId: session.id,
        contactId,
        channel,
        responseText: response,
        context: updatedContext,
      };
    } catch (error) {
      logger.error({ err: error, contactId, channel }, 'Failed to process message');
      throw error;
    }
  }

  resetSession(channel, contactId) {
    this.sessionStore.deleteSession(channel, contactId);
    logger.debug({ contactId, channel }, 'Session reset');
  }

}

const conversationService = new ConversationService({ sessionStore });

module.exports = {
  ConversationService,
  conversationService,
};
