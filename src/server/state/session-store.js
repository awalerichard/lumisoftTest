const { v4: uuid } = require('uuid');
const { config } = require('../config');
const { logger } = require('../logger');

class SessionStore {
  constructor({ ttlMs, maxHistory }) {
    this.sessions = new Map();
    this.ttlMs = ttlMs;
    this.maxHistory = maxHistory;

    setInterval(() => this.cleanup(), Math.max(60_000, ttlMs / 2)).unref();
  }

  key(channel, contactId) {
    if (!channel || !contactId) {
      throw new Error('Session key requires channel and contactId');
    }
    return `${channel}:${contactId}`;
  }

  startSession({ channel, contactId, metadata = {} }) {
    const id = uuid();
    const session = {
      id,
      channel,
      contactId,
      metadata,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      context: {},
      messages: [],
    };

    this.sessions.set(this.key(channel, contactId), session);
    return session;
  }

  getSession(channel, contactId) {
    const key = this.key(channel, contactId);
    const session = this.sessions.get(key);
    if (!session) {
      return null;
    }

    session.updatedAt = Date.now();
    return session;
  }

  getOrCreateSession(args) {
    const { channel, contactId } = args;
    let session = this.getSession(channel, contactId);
    if (!session) {
      session = this.startSession(args);
    }
    return session;
  }

  appendMessage(channel, contactId, message) {
    const session = this.getOrCreateSession({ channel, contactId });
    const history = session.messages.concat(message);
    session.messages = history.slice(-this.maxHistory);
    session.updatedAt = Date.now();
    return session;
  }

  updateContext(channel, contactId, context) {
    const session = this.getOrCreateSession({ channel, contactId });
    session.context = { ...session.context, ...context };
    session.updatedAt = Date.now();
    return session;
  }

  deleteSession(channel, contactId) {
    this.sessions.delete(this.key(channel, contactId));
  }

  cleanup() {
    const expiry = Date.now() - this.ttlMs;

    for (const [key, session] of this.sessions.entries()) {
      if (session.updatedAt < expiry) {
        this.sessions.delete(key);
        logger.debug({ sessionId: session.id, channel: session.channel }, 'Session expired and removed');
      }
    }
  }
}

const sessionStore = new SessionStore({
  ttlMs: config.session.ttlMs,
  maxHistory: config.session.maxHistory,
});

module.exports = {
  sessionStore,
  SessionStore,
};
