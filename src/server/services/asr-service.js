const OpenAI = require('openai');
const { toFile } = require('openai/uploads');
const { config } = require('../config');
const { logger } = require('../logger');
const { pcmToWavBuffer } = require('../utils/audio');

class ASRService {
  constructor() {
    this.provider = config.asr.provider;
    this.sampleRate = config.asr.sampleRate;
    this.languageCode = config.asr.languageCode;

    if (this.provider === 'openai' && config.ai.openai.apiKey) {
      this.openai = new OpenAI({ apiKey: config.ai.openai.apiKey });
    }
  }

  async transcribePcmBuffer(pcmBuffer) {
    if (!pcmBuffer || pcmBuffer.length === 0) {
      return null;
    }

    switch (this.provider) {
      case 'openai':
        return this.transcribeWithOpenAI(pcmBuffer);
      default:
        throw new Error(`Unsupported ASR provider: ${this.provider}`);
    }
  }

  async transcribeWithOpenAI(pcmBuffer) {
    if (!this.openai) {
      throw new Error('OpenAI client not initialized for ASR');
    }

    const wavBuffer = pcmToWavBuffer(pcmBuffer, {
      sampleRate: this.sampleRate,
      channels: 1,
      bitsPerSample: 16,
    });

    try {
      const file = await toFile(wavBuffer, `telnyx-chunk-${Date.now()}.wav`);
      const response = await this.openai.audio.transcriptions.create({
        file,
        model: config.asr.model || 'gpt-4o-mini-transcribe',
        language: this.languageCode,
      });

      return (response?.text || '').trim();
    } catch (error) {
      logger.error({ err: error }, 'ASR transcription failed');
      throw error;
    }
  }
}

module.exports = {
  ASRService,
};
