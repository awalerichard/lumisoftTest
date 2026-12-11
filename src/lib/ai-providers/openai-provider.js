const { OpenAI } = require('openai');

class OpenAIProvider {
  constructor(config) {
    this.client = new OpenAI({
      apiKey: config.openaiApiKey,
    });
    this.defaultModel = config.openaiModel || 'gpt-4o-mini';
  }

  async classifyIntent({ prompt, message }) {
    const response = await this.client.chat.completions.create({
      model: this.defaultModel,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: message },
      ],
      temperature: 0.1,
    });

    return response.choices[0]?.message?.content?.trim();
  }

  async extractEntities({ prompt, message }) {
    const response = await this.client.chat.completions.create({
      model: this.defaultModel,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: message },
      ],
      temperature: 0.1,
    });

    return response.choices[0]?.message?.content?.trim();
  }

  async generateResponse({ systemPrompt, conversationMessages, temperature = 0.7, maxTokens = 500 }) {
    const response = await this.client.chat.completions.create({
      model: this.defaultModel,
      messages: [
        { role: 'system', content: systemPrompt },
        ...conversationMessages,
      ],
      temperature,
      max_tokens: maxTokens,
    });

    return response.choices[0]?.message?.content?.trim();
  }
}

module.exports = {
  OpenAIProvider,
};
