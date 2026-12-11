const { URL } = require('url');
const { WebSocketServer } = require('ws');
const { logger } = require('../logger');
const { telnyxVoiceService } = require('../services/telnyx-voice-service');

function registerVoiceMediaGateway(server, {
  path = '/voice-media',
} = {}) {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (req, socket, head) => {
    const { pathname, searchParams } = new URL(req.url, `http://${req.headers.host}`);

    if (pathname !== path) {
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req, searchParams);
    });
  });

  wss.on('connection', (ws, req, searchParams) => {
    const callId = searchParams.get('callId') || searchParams.get('call_id') || req.headers['x-telnyx-call-control-id'];
    const participantId = searchParams.get('participant') || 'unknown';

    logger.info({ callId, participantId }, 'Telnyx media stream connected');

    ws.on('message', (data) => {
      telnyxVoiceService.handleMessage(ws, data);
    });

    ws.on('close', (code, reason) => {
      const reasonText = Buffer.isBuffer(reason) ? reason.toString('utf8') : reason;
      logger.info({ callId, code, reason: reasonText }, 'Telnyx media stream closed');
    });

    ws.on('error', (err) => {
      logger.error({ err, callId }, 'Error on media WebSocket');
    });
  });

  logger.info({ path }, 'Voice media gateway registered');
  return wss;
}

module.exports = {
  registerVoiceMediaGateway,
};
