export class TelnyxVoiceService {
  constructor(config = {}) {
    this.config = config;
  }

  /**
   * Telnyx SMS placeholder — outbound is disabled in this build.
   */
  async sendSMS(to, message) {
    return {
      provider: 'telnyx',
      to,
      message,
      status: 'skipped',
      reason: 'Outbound SMS disabled; Telnyx integration placeholder',
    };
  }

  /**
   * Provide a stub call control URL for inbound-only flow.
   */
  async generateCallUrl(message, voice = 'female', language = 'en-US') {
    const payload = {
      provider: 'telnyx',
      voice,
      language,
      message,
      direction: 'inbound-only',
    };

    return `data:application/json,${encodeURIComponent(JSON.stringify(payload))}`;
  }

  getStatus() {
    return {
      provider: 'telnyx',
      configured: Boolean(this.config?.apiKey || this.config?.connectionId),
      outboundEnabled: false,
    };
  }
}

export function getTelnyxVoiceService(config = {}) {
  return new TelnyxVoiceService(config);
}