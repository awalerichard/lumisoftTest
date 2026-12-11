const axios = require('axios');

class WhatsAppService {
  constructor(config) {
    this.config = config;
    this.baseUrl = 'https://graph.facebook.com/v18.0';
  }

  /**
   * Send a text message via WhatsApp Business API
   */
  async sendMessage(to, message) {
    try {
      const url = `${this.baseUrl}/${this.getPhoneNumberId()}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'text',
        text: {
          body: message,
        },
      };

      const response = await axios.post(url, payload, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return response.status === 200;
    } catch (error) {
      console.error('Error sending WhatsApp message:', error);
      return false;
    }
  }

  /**
   * Send a template message (for notifications, confirmations, etc.)
   */
  async sendTemplateMessage(to, templateName, templateParams = []) {
    try {
      const url = `${this.baseUrl}/${this.getPhoneNumberId()}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: 'en_US',
          },
          components: templateParams.length > 0 ? [
            {
              type: 'body',
              parameters: templateParams.map(param => ({
                type: 'text',
                text: param,
              })),
            },
          ] : [],
        },
      };

      const response = await axios.post(url, payload, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return response.status === 200;
    } catch (error) {
      console.error('Error sending WhatsApp template message:', error);
      return false;
    }
  }

  /**
   * Mark a message as read
   */
  async markAsRead(messageId) {
    try {
      const url = `${this.baseUrl}/${this.getPhoneNumberId()}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        status: 'read',
        message_id: messageId,
      };

      const response = await axios.post(url, payload, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return response.status === 200;
    } catch (error) {
      console.error('Error marking message as read:', error);
      return false;
    }
  }

  /**
   * Verify webhook signature (for security)
   */
  verifyWebhookSignature(payload, signature) {
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', this.config.verifyToken)
      .update(payload)
      .digest('hex');
    
    return `sha256=${expectedSignature}` === signature;
  }

  /**
   * Process incoming webhook payload
   */
  processWebhookPayload(payload) {
    const messages = [];

    try {
      payload.entry.forEach(entry => {
        entry.changes.forEach(change => {
          if (change.value.messages) {
            messages.push(...change.value.messages);
          }
        });
      });
    } catch (error) {
      console.error('Error processing webhook payload:', error);
    }

    return messages;
  }

  /**
   * Extract phone number ID from webhook or config
   * In a real implementation, this would be configured per restaurant
   */
  getPhoneNumberId() {
    // This would typically come from your WhatsApp Business API setup
    // For now, return a placeholder that should be configured
    return process.env.WHATSAPP_PHONE_NUMBER_ID || 'YOUR_PHONE_NUMBER_ID';
  }

  /**
   * Format phone number for WhatsApp (remove + and ensure country code)
   */
  static formatPhoneNumber(phoneNumber) {
    // Remove all non-digits
    const digits = phoneNumber.replace(/\D/g, '');
    
    // If it doesn't start with a country code, assume US (+1)
    if (digits.length === 10) {
      return `1${digits}`;
    }
    
    return digits;
  }

  /**
   * Create quick reply buttons for interactive messages
   */
  async sendQuickReplies(to, message, buttons) {
    try {
      const url = `${this.baseUrl}/${this.getPhoneNumberId()}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'interactive',
        interactive: {
          type: 'button',
          body: {
            text: message,
          },
          action: {
            buttons: buttons.slice(0, 3).map(button => ({ // WhatsApp allows max 3 buttons
              type: 'reply',
              reply: {
                id: button.id,
                title: button.title.substring(0, 20), // Max 20 characters
              },
            })),
          },
        },
      };

      const response = await axios.post(url, payload, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return response.status === 200;
    } catch (error) {
      console.error('Error sending quick replies:', error);
      return false;
    }
  }

  /**
   * Send a list of options (for menu items, time slots, etc.)
   */
  async sendList(to, headerText, bodyText, footerText, buttonText, sections) {
    try {
      const url = `${this.baseUrl}/${this.getPhoneNumberId()}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'interactive',
        interactive: {
          type: 'list',
          header: {
            type: 'text',
            text: headerText,
          },
          body: {
            text: bodyText,
          },
          footer: {
            text: footerText,
          },
          action: {
            button: buttonText,
            sections: sections,
          },
        },
      };

      const response = await axios.post(url, payload, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return response.status === 200;
    } catch (error) {
      console.error('Error sending list message:', error);
      return false;
    }
  }
}

module.exports = {
  WhatsAppService,
};