const test = require('node:test');
const assert = require('node:assert/strict');
const WebSocket = require('ws');
const { TelnyxVoiceService } = require('../services/telnyx-voice-service');

class FakeASRService {
  constructor() {
    this.invocations = 0;
  }

  async transcribePcmBuffer(buffer) {
    this.invocations += 1;
    assert.ok(buffer.length > 0, 'ASR should receive audio data');
    return 'i would like to book a table';
  }
}

class FakeTTSService {
  constructor() {
    this.invocations = 0;
  }

  async synthesize(text) {
    this.invocations += 1;
    assert.equal(text, 'Test response');
    return {
      audioBuffer: Buffer.alloc(320, 0),
      sampleRate: 8000,
      format: 'pcm16',
    };
  }
}

const createConversationService = () => {
  const messages = [];
  return {
    sessionStore: {
      getOrCreateSession: () => ({ id: 'session-1', context: {}, messages: [] }),
      deleteSession: () => {},
    },
    async processTextMessage({ message }) {
      messages.push(message);
      return {
        responseText: 'Test response',
        sessionId: 'session-1',
      };
    },
  };
};

test('TelnyxVoiceService streams TTS audio after ASR transcript', async () => {
  const asr = new FakeASRService();
  const tts = new FakeTTSService();
  const conversation = createConversationService();
  const service = new TelnyxVoiceService({ asrService: asr, ttsService: tts, conversationSvc: conversation });

  service.minFramesForTranscript = 1;

  const sentMessages = [];
  const ws = {
    readyState: WebSocket.OPEN,
    send(message) {
      sentMessages.push(JSON.parse(message));
    },
  };

  service.handleMessage(
    ws,
    JSON.stringify({
      event: 'start',
      start: {
        streamSid: 'SM123',
        callSid: 'CA123',
        call: {
          from: '+15551234567',
        },
      },
    }),
  );

  const frame = Buffer.alloc(320, 0).toString('base64');

  service.handleMessage(
    ws,
    JSON.stringify({
      event: 'media',
      streamSid: 'SM123',
      media: {
        payload: frame,
      },
    }),
  );

  await new Promise((resolve) => setTimeout(resolve, 100));

  assert.ok(asr.invocations >= 1, 'ASR should be invoked');
  assert.ok(tts.invocations >= 1, 'TTS should be invoked');
  assert.ok(sentMessages.some((msg) => msg.event === 'clear'));
  assert.ok(sentMessages.some((msg) => msg.event === 'media'));
  assert.ok(sentMessages.some((msg) => msg.event === 'mark'));
});
