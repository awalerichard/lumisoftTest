const { OpenAIProvider } = require('./ai-providers/openai-provider');
const { GeminiProvider } = require('./ai-providers/gemini-provider');

class DisabledAIProvider {
  constructor(reason) {
    this.reason = reason || 'AI provider not configured';
  }

  async classifyIntent() {
    return 'general';
  }

  async extractEntities() {
    return '{}';
  }

  async generateResponse() {
    return `AI is not configured. ${this.reason}`;
  }
}

class ChironAgent {
  constructor(config) {
    this.config = config;
    this.providerKey = (config.aiProvider || 'openai').toLowerCase();
    this.provider = this.initializeProvider();
  }

  initializeProvider() {
    try {
      const hasGemini = Boolean(this.config.geminiApiKey);
      const hasOpenAI = Boolean(this.config.openaiApiKey);

      if (this.providerKey === 'gemini') {
        if (hasGemini) {
          return new GeminiProvider({
            geminiApiKey: this.config.geminiApiKey,
            geminiModel: this.config.geminiModel,
          });
        }

        if (hasOpenAI) {
          return new OpenAIProvider({
            openaiApiKey: this.config.openaiApiKey,
            openaiModel: this.config.openaiModel,
          });
        }

        return new DisabledAIProvider('Set GEMINI_API_KEY or OPENAI_API_KEY.');
      }

      if (hasOpenAI) {
        return new OpenAIProvider({
          openaiApiKey: this.config.openaiApiKey,
          openaiModel: this.config.openaiModel,
        });
      }

      if (hasGemini) {
        return new GeminiProvider({
          geminiApiKey: this.config.geminiApiKey,
          geminiModel: this.config.geminiModel,
        });
      }

      return new DisabledAIProvider('Set OPENAI_API_KEY or GEMINI_API_KEY.');
    } catch (error) {
      const hasOpenAI = Boolean(this.config.openaiApiKey);
      const hasGemini = Boolean(this.config.geminiApiKey);

      if (hasOpenAI) {
        return new OpenAIProvider({
          openaiApiKey: this.config.openaiApiKey,
          openaiModel: this.config.openaiModel,
        });
      }

      if (hasGemini) {
        return new GeminiProvider({
          geminiApiKey: this.config.geminiApiKey,
          geminiModel: this.config.geminiModel,
        });
      }

      return new DisabledAIProvider('AI provider failed to initialize and no API keys are configured.');
    }
  }

  /**
   * Process an incoming message and generate a response
   */
  async processMessage(message, conversation) {
    try {
      // Extract intent and entities from the message
      const intent = await this.extractIntent(message, conversation.context);
      const entities = await this.extractEntities(message, intent);

      // Update conversation context
      const updatedContext = {
        ...conversation.context,
        intent,
        extractedInfo: {
          ...conversation.context.extractedInfo,
          ...entities,
        },
      };

      // Generate response based on intent
      const response = await this.generateResponse(message, updatedContext, conversation.messages);

      return {
        response,
        updatedContext,
      };
    } catch (error) {
      console.error('Error processing message:', error);
      return {
        response: "I apologize, but I'm experiencing technical difficulties. Please try again or contact us directly.",
        updatedContext: conversation.context,
      };
    }
  }

  /**
   * Extract intent from user message
   */
  async extractIntent(message, context) {
    const systemPrompt = `You are an intent classifier for a restaurant booking agent. 
    Analyze the user message and determine the primary intent.
    
    Possible intents:
    - booking: User wants to make, modify, or cancel a reservation
    - inquiry: User has questions about the restaurant (hours, location, menu, etc.)
    - review: User wants to leave feedback or a review
    - complaint: User has a complaint or issue to report
    - general: General conversation or unclear intent
    
    Respond with only the intent name.`;

    try {
      const rawIntent = await this.provider.classifyIntent({
        prompt: systemPrompt,
        message,
      });

      const intent = rawIntent?.split('\n')[0]?.trim();
      return ['booking', 'inquiry', 'review', 'complaint', 'general'].includes(intent) 
        ? intent 
        : 'general';
    } catch (error) {
      console.error('Error extracting intent:', error);
      return 'general';
    }
  }

  /**
   * Extract entities from user message
   */
  async extractEntities(message, intent) {
    if (intent !== 'booking') {
      return {};
    }

    const systemPrompt = `Extract booking information from the user message. 
    Look for: date, time, party size, customer name, contact info, special requests.
    
    Return a JSON object with any found information. Use null for missing information.
    For dates, convert to YYYY-MM-DD format. For times, use 24-hour format (HH:MM).
    
    Example: {"date": "2024-01-15", "time": "19:00", "partySize": 4, "customerName": "John Smith"}`;

    try {
      const content = await this.provider.extractEntities({
        prompt: systemPrompt,
        message,
      });

      if (!content) {
        return {};
      }

      const cleanContent = content
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      return JSON.parse(cleanContent);
    } catch (error) {
      console.error('Error extracting entities:', error);
      return {};
    }
  }

  /**
   * Generate appropriate response based on context
   */
  async generateResponse(message, context, conversationHistory) {
    const systemPrompt = this.buildSystemPrompt(context.intent);
    const conversationMessages = this.buildConversationMessages(conversationHistory, message);

    try {
      const response = await this.provider.generateResponse({
        systemPrompt,
        conversationMessages,
        temperature: 0.7,
        maxTokens: 500,
      });

      return response || 
        "I'm here to help! How can I assist you today?";
    } catch (error) {
      console.error('Error generating response:', error);
      return "I apologize for the confusion. How can I help you with your dining needs today?";
    }
  }

  /**
   * Build system prompt based on intent and restaurant info
   */
  buildSystemPrompt(intent) {
    const restaurantInfo = this.config.restaurantInfo || {};
    const cuisine = Array.isArray(restaurantInfo.cuisine) ? restaurantInfo.cuisine.join(', ') : 'Various cuisines';
    const hours = restaurantInfo.hours ? JSON.stringify(restaurantInfo.hours) : '{}';

    const basePrompt = `You are Chiron, an AI assistant for ${restaurantInfo.name}. 
    
    Restaurant Information:
    - Name: ${restaurantInfo.name}
    - Address: ${restaurantInfo.address}
    - Phone: ${restaurantInfo.phone}
    - Email: ${restaurantInfo.email}
    - Cuisine: ${cuisine}
    - Description: ${restaurantInfo.description}
    - Price Range: ${restaurantInfo.priceRange}
    - Hours: ${hours}
    
    You are helpful, professional, and knowledgeable about the restaurant. 
    Always be warm and welcoming in your responses.`;

    switch (intent) {
      case 'booking':
        return basePrompt + `\n\nYou are helping with reservations. Guide users through the booking process:
        1. Gather: date, time, party size, contact information
        2. Check availability (assume available for now)
        3. Confirm details and create reservation
        4. Provide confirmation details
        
        Be conversational but efficient in gathering required information.`;
        
      case 'inquiry':
        return basePrompt + `\n\nYou are answering questions about the restaurant. 
        Provide accurate information about menu, hours, location, amenities, etc.
        If you don't know something specific, offer to connect them with staff.`;
        
      case 'review':
        return basePrompt + `\n\nYou are collecting customer feedback and reviews.
        Thank them for their feedback, ask specific questions about their experience,
        and let them know how their feedback helps improve service.`;
        
      case 'complaint':
        return basePrompt + `\n\nYou are handling a customer complaint or issue.
        Be empathetic, apologetic, and solution-focused. Offer to escalate to management
        if needed. Always prioritize customer satisfaction.`;
        
      default:
        return basePrompt + `\n\nEngage in friendly conversation while being ready to help
        with reservations, questions, or any other restaurant-related needs.`;
    }
  }

  /**
   * Build conversation messages for API call
   */
  buildConversationMessages(history, currentMessage) {
    const messages = history
      .slice(-10) // Keep last 10 messages for context
      .map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

    messages.push({ role: 'user', content: currentMessage });
    return messages;
  }

  /**
   * Check availability for a booking
   */
  async checkAvailability(date, time, partySize) {
    // TODO: Implement actual availability checking logic
    // This would typically check against a database of existing bookings
    // and restaurant capacity/hours
    
    // For now, return true (always available)
    return true;
  }

  /**
   * Create a new booking
   */
  async createBooking(bookingData) {
    // TODO: Implement actual booking creation logic
    // This would save to database and send confirmations
    
    const booking = {
      ...bookingData,
      id: `booking_${Date.now()}`,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return booking;
  }

  /**
   * Get restaurant information
   */
  getRestaurantInfo() {
    return this.config.restaurantInfo;
  }
}

module.exports = {
  ChironAgent,
};