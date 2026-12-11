const axios = require('axios');
const { config } = require('../config');
const { logger } = require('../logger');

class TTSService {
  constructor() {
    this.provider = config.tts.provider;
  }

  async synthesize(text, { sessionId } = {}) {
    if (!text) {
      throw new Error('TTS text cannot be empty');
    }

    switch (this.provider) {
      case 'sesame':
        return this.synthesizeWithSesame(text, { sessionId });
      default:
        throw new Error(`Unsupported TTS provider: ${this.provider}`);
    }
  }

  async synthesizeWithSesame(text, { sessionId } = {}) {
    if (!config.tts.apiKey) {
      throw new Error('Sesame API key missing for TTS');
    }

    try {
      const response = await axios.post(
        config.tts.apiUrl,
        {
          text,
          voice: config.tts.voice,
          format: 'pcm16',
          sample_rate: config.tts.sampleRate,
        },
        {
          headers: {
            Authorization: `Bearer ${config.tts.apiKey}`,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
        },
      );

      return {
        audioBuffer: Buffer.from(response.data),
        sampleRate: config.tts.sampleRate,
        format: 'pcm16',
      };
    } catch (error) {
      logger.error({ err: error, sessionId }, 'Sesame TTS synthesis failed');
      throw error;
    }
  }
}

module.exports = {
  TTSService,
};
