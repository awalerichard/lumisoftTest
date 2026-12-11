const WebSocket = require('ws');
const { v4: uuid } = require('uuid');
const { logger } = require('../logger');
const { config } = require('../config');
const { decodeTelnyxMediaPayload } = require('../utils/audio');
const { ASRService } = require('./asr-service');
const { TTSService } = require('./tts-service');
const { conversationService } = require('./conversation-service');
const { sessionStore } = require('../state/session-store');

class TelnyxVoiceService {
  constructor({ asrService = new ASRService(), ttsService = new TTSService(), conversationSvc = conversationService } = {}) {
    this.sessions = new Map();
    this.asrService = asrService;
    this.ttsService = ttsService;
    this.conversationService = conversationSvc;
    this.minFramesForTranscript = 50; // ~1s of audio @ 20ms frames
    this.sampleRate = config.telnyx.mediaSampleRate || 8000;
  }

  normalizeContactId(from, fallback) {
    if (from) {
      return from.replace(/\D/g, '') || fallback;
    }
    return fallback;
  }

  handleMessage(ws, rawMessage) {
    let payload;

    try {
      payload = JSON.parse(rawMessage.toString());
    } catch (error) {
      logger.error({ err: error }, 'Failed to parse Telnyx media message');
      return;
    }

    const eventType = payload.event || payload.event_type;

    switch (eventType) {
      case 'start':
      case 'media.start':
        this.handleStart(ws, payload);
        break;
      case 'media':
      case 'media.frame':
        this.handleMedia(payload);
        break;
      case 'stop':
      case 'media.stop':
        this.handleStop(payload);
        break;
      case 'mark':
        logger.debug({ mark: payload?.mark, streamId: payload?.stream_id }, 'Received Telnyx mark event');
        break;
      default:
        logger.warn({ event: eventType }, 'Unhandled Telnyx event');
    }
  }

  handleStart(ws, payload) {
    const start = payload.start || payload.data || {};
    const streamId = start.streamSid || start.stream_id || start.streamid || start.call_id || uuid();
    const callId = start.callSid || start.call_id || start.call_control_id || start.call_leg_id || streamId;
    const fromNumber = start?.call?.from || start?.from || payload.from;
    const contactId = this.normalizeContactId(fromNumber, callId);

    if (!streamId) {
      logger.error('Missing streamId in Telnyx start payload');
      return;
    }

    this.sessions.set(streamId, {
      streamId,
      callId,
      contactId,
      ws,
      buffers: [],
      frameCount: 0,
      isTranscribing: false,
      isStreamingAudio: false,
      playbackTimeouts: [],
      metadata: {
        from: fromNumber,
        sampleRate: this.sampleRate,
      },
    });

    this.conversationService.sessionStore.getOrCreateSession({
      channel: 'voice',
      contactId,
      metadata: { callId },
    });

    logger.info({ streamId, callId, contactId }, 'Started Telnyx media stream session');
  }

  async handleMedia(payload) {
    const streamId = payload.streamSid || payload.stream_id || payload.streamid || payload.call_id;
    const session = this.sessions.get(streamId);
    if (!session) {
      logger.warn({ streamId }, 'Received media for unknown Telnyx session');
      return;
    }

    const mediaPayload = payload.media?.payload || payload.data?.payload || payload.payload;
    const pcmChunk = decodeTelnyxMediaPayload(mediaPayload);
    if (!pcmChunk || pcmChunk.length === 0) {
      return;
    }

    if (session.isStreamingAudio) {
      this.stopPlayback(session, 'barge-in');
    }

    session.buffers.push(pcmChunk);
    session.frameCount += 1;

    if (!session.isTranscribing && session.frameCount >= this.minFramesForTranscript) {
      await this.processUserAudio(session);
    }
  }

  async processUserAudio(session) {
    session.isTranscribing = true;

    const pcmBuffer = Buffer.concat(session.buffers);
    session.buffers = [];
    session.frameCount = 0;

    try {
      const transcript = await this.asrService.transcribePcmBuffer(pcmBuffer);

      if (!transcript) {
        logger.debug({ callId: session.callId }, 'ASR returned empty transcript');
        session.isTranscribing = false;
        return;
      }

      logger.info({ transcript, callId: session.callId }, 'User transcript ready');

      const result = await this.conversationService.processTextMessage({
        channel: 'voice',
        contactId: session.contactId,
        message: transcript,
        metadata: {
          callId: session.callId,
        },
      });

      await this.streamAssistantResponse(session, result.responseText);
    } catch (error) {
      logger.error({ err: error, callId: session.callId }, 'Failed to process user audio');
    } finally {
      session.isTranscribing = false;
    }
  }

  async streamAssistantResponse(session, text) {
    if (!text || !session.ws || session.ws.readyState !== WebSocket.OPEN) {
      return;
    }

    try {
      const { audioBuffer } = await this.ttsService.synthesize(text, { sessionId: session.callId });
      if (!audioBuffer || audioBuffer.length === 0) {
        logger.warn({ callId: session.callId }, 'TTS produced empty audio buffer');
        return;
      }

      this.sendClearEvent(session);
      session.isStreamingAudio = true;

      const frameSize = 320; // 20ms of 16-bit PCM at 8kHz
      const totalFrames = Math.ceil(audioBuffer.length / frameSize);

      for (let i = 0; i < totalFrames; i += 1) {
        const chunk = audioBuffer.slice(i * frameSize, (i + 1) * frameSize);
        const payload = chunk.toString('base64');

        const timeout = setTimeout(() => {
          if (session.ws.readyState === WebSocket.OPEN) {
            session.ws.send(
              JSON.stringify({
                event: 'media',
                stream_id: session.streamId,
                media: {
                  payload,
                },
              }),
            );
          }
        }, i * 20);

        session.playbackTimeouts.push(timeout);
      }

      const finalTimeout = setTimeout(() => {
        session.isStreamingAudio = false;
        if (session.ws.readyState === WebSocket.OPEN) {
          session.ws.send(
            JSON.stringify({
              event: 'mark',
              stream_id: session.streamId,
              mark: {
                name: 'assistant_complete',
              },
            }),
          );
        }
        session.playbackTimeouts = [];
      }, totalFrames * 20 + 20);

      session.playbackTimeouts.push(finalTimeout);
    } catch (error) {
      logger.error({ err: error, callId: session.callId }, 'Failed to stream assistant response');
      session.isStreamingAudio = false;
    }
  }

  sendClearEvent(session) {
    if (!session.ws || session.ws.readyState !== WebSocket.OPEN) {
      return;
    }

    session.ws.send(
      JSON.stringify({
        event: 'clear',
        stream_id: session.streamId,
      }),
    );

    this.cancelPlaybackTimeouts(session);
  }

  stopPlayback(session, reason = 'interrupted') {
    this.sendClearEvent(session);
    session.isStreamingAudio = false;
    logger.debug({ callId: session.callId, reason }, 'Stopped playback');
  }

  cancelPlaybackTimeouts(session) {
    session.playbackTimeouts.forEach((timeout) => clearTimeout(timeout));
    session.playbackTimeouts = [];
  }

  handleStop(payload) {
    const streamId = payload.streamSid || payload.stream_id || payload.streamid || payload.call_id;
    const session = this.sessions.get(streamId);
    if (!session) {
      return;
    }

    this.cancelPlaybackTimeouts(session);
    sessionStore.deleteSession('voice', session.contactId);
    this.sessions.delete(streamId);

    logger.info({ streamId, callId: session.callId }, 'Telnyx stream stopped');
  }
}

const telnyxVoiceService = new TelnyxVoiceService();

module.exports = {
  TelnyxVoiceService,
  telnyxVoiceService,
};
