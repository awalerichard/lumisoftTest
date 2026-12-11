const { GoogleGenerativeAI } = require('@google/generative-ai');

const DEFAULT_MODEL = 'gemini-2.0-flash-exp';

// Utility to convert OpenAI-style message array to Gemini prompt
const toGeminiContent = (messages) =>
  messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }],
  }));

class GeminiProvider {
  constructor(config) {
    if (!config.geminiApiKey) {
      throw new Error('Gemini API key is missing');
    }

    this.client = new GoogleGenerativeAI(config.geminiApiKey);
    this.defaultModel = config.geminiModel || DEFAULT_MODEL;
  }

  getModel(modelName, systemInstruction) {
    const config = { model: modelName || this.defaultModel };
    
    // Only add systemInstruction if provided (for chat, not for simple generation)
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }
    
    return this.client.getGenerativeModel(config);
  }

  async classifyIntent({ prompt, message }) {
    const model = this.getModel();
    const content = `${prompt}\n\nUser: ${message}\nIntent:`;
    const result = await model.generateContent(content);
    return result?.response?.text()?.trim();
  }

  async extractEntities({ prompt, message }) {
    const model = this.getModel();
    const content = `${prompt}\n\nUser: ${message}\nExtracted JSON:`;
    const result = await model.generateContent(content);
    return result?.response?.text()?.trim();
  }

  async generateResponse({ systemPrompt, conversationMessages, temperature = 0.7 }) {
    const model = this.getModel(null, systemPrompt);
    const messages = toGeminiContent(conversationMessages);

    const chat = model.startChat({
      history: messages.slice(0, Math.max(messages.length - 1, 0)),
      generationConfig: {
        temperature,
      },
    });

    const lastMessage = messages[messages.length - 1] || { parts: [{ text: '' }] };
    const result = await chat.sendMessage(lastMessage.parts[0].text);
    return result?.response?.text()?.trim();
  }
}

module.exports = {
  GeminiProvider,
};
