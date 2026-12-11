import { WhatsAppService } from './whatsapp-service';
import { TelnyxVoiceService } from './telnyx-voice-service';

export class CommunicationService {
  constructor(config) {
    this.config = config;
    this.whatsApp = new WhatsAppService(config.whatsapp);
    this.voice = new TelnyxVoiceService(config.telnyx);
  }

  /**
   * Send a message via the best available channel
   */
  async sendMessage(to, message, options = {}) {
    const { channel = 'auto', priority = 'normal' } = options;
    
    try {
      // Auto-select channel based on message content and priority
      let selectedChannel = channel;
      if (channel === 'auto') {
        selectedChannel = this.selectBestChannel(message, priority);
      }

      switch (selectedChannel) {
        case 'whatsapp':
          return await this.sendWhatsAppMessage(to, message, options);
        
        case 'sms':
          return await this.sendSMS(to, message, options);
        
        default:
          throw new Error(`Unknown communication channel: ${selectedChannel}`);
      }
    } catch (error) {
      console.error('Communication service error:', error);
      throw error;
    }
  }

  /**
   * Send WhatsApp message
   */
  async sendWhatsAppMessage(to, message, options = {}) {
    try {
      const formattedPhone = this.formatPhoneNumber(to);
      
      if (options.template) {
        return await this.whatsApp.sendTemplateMessage(
          formattedPhone,
          options.template,
          options.templateData || {}
        );
      }

      if (options.buttons) {
        return await this.whatsApp.sendInteractiveMessage(
          formattedPhone,
          message,
          options.buttons
        );
      }

      return await this.whatsApp.sendMessage(formattedPhone, message);
    } catch (error) {
      console.error('WhatsApp message error:', error);
      throw new Error(`Failed to send WhatsApp message: ${error.message}`);
    }
  }

  /**
   * Send SMS (via Telnyx placeholder)
   */
  async sendSMS(to, message, options = {}) {
    try {
      const formattedPhone = this.formatPhoneNumber(to);
      
      return await this.voice.sendSMS(formattedPhone, message);
    } catch (error) {
      console.error('SMS error:', error);
      throw new Error(`Failed to send SMS: ${error.message}`);
    }
  }

  /**
   * Send booking confirmation
   */
  async sendBookingConfirmation(booking, channel = 'auto') {
    const message = this.generateBookingMessage(booking);
    
    try {
      return await this.sendMessage(booking.customerPhone, message, {
        channel,
        priority: 'high',
        template: 'booking_confirmation',
        templateData: booking
      });
    } catch (error) {
      console.error('Booking confirmation error:', error);
      throw error;
    }
  }

  /**
   * Send booking reminder
   */
  async sendBookingReminder(booking, hoursAhead = 2) {
    const message = this.generateReminderMessage(booking, hoursAhead);
    
    try {
      return await this.sendMessage(booking.customerPhone, message, {
        channel: 'whatsapp',
        priority: 'medium',
        template: 'booking_reminder',
        templateData: { ...booking, hoursAhead }
      });
    } catch (error) {
      console.error('Booking reminder error:', error);
      throw error;
    }
  }

  /**
   * Send emergency notification to staff
   */
  async sendEmergencyAlert(contacts, message) {
    const results = [];
    
    for (const contact of contacts) {
      if (contact.notifications?.emergencies) {
        try {
          const result = await this.sendMessage(contact.phone, `🚨 EMERGENCY ALERT 🚨\n\n${message}`, {
            channel: 'whatsapp',
            priority: 'urgent'
          });
          results.push({ contact: contact.id, success: true, result });
        } catch (error) {
          results.push({ contact: contact.id, success: false, error: error.message });
        }
      }
    }
    
    return results;
  }

  /**
   * Broadcast daily summary to staff
   */
  async sendDailySummary(contacts, summary) {
    const results = [];
    
    for (const contact of contacts) {
      if (contact.notifications?.dailyReports) {
        try {
          const result = await this.sendMessage(contact.whatsapp || contact.phone, summary, {
            channel: 'whatsapp',
            priority: 'low'
          });
          results.push({ contact: contact.id, success: true, result });
        } catch (error) {
          results.push({ contact: contact.id, success: false, error: error.message });
        }
      }
    }
    
    return results;
  }

  /**
   * Auto-select the best communication channel
   */
  selectBestChannel(message, priority) {
    // Emergency messages -> WhatsApp for richer content and confirmations
    if (priority === 'urgent' || message.toLowerCase().includes('emergency')) {
      return 'whatsapp';
    }
    
    // Long messages or rich content -> WhatsApp
    if (message.length > 160 || message.includes('http')) {
      return 'whatsapp';
    }
    
    // Simple notifications -> SMS
    if (priority === 'low') {
      return 'sms';
    }
    
    // Default to WhatsApp for most cases
    return 'whatsapp';
  }

  /**
   * Format phone number for international use
   */
  formatPhoneNumber(phone) {
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '');
    
    // Add country code if not present
    if (digits.length === 10) {
      return `+1${digits}`; // Assume US if no country code
    }
    
    if (digits.length === 11 && digits.startsWith('1')) {
      return `+${digits}`;
    }
    
    if (!phone.startsWith('+')) {
      return `+${digits}`;
    }
    
    return phone;
  }

  /**
   * Generate booking confirmation message
   */
  generateBookingMessage(booking) {
    return `✅ Booking Confirmed at ${process.env.RESTAURANT_NAME || 'Mesa Restaurant'}

📅 Date: ${booking.date}
🕐 Time: ${booking.time}
👥 Party Size: ${booking.partySize}
📍 Location: ${process.env.RESTAURANT_ADDRESS}

Booking ID: ${booking.id}

Need to make changes? Reply to this message or call us at ${process.env.RESTAURANT_PHONE}

Thank you for choosing us! 🍽️`;
  }

  /**
   * Generate booking reminder message
   */
  generateReminderMessage(booking, hoursAhead) {
    return `⏰ Reservation Reminder

Hi ${booking.customerName}! This is a reminder that you have a reservation at ${process.env.RESTAURANT_NAME || 'Mesa Restaurant'} in ${hoursAhead} hours.

📅 ${booking.date} at ${booking.time}
👥 Party of ${booking.partySize}
📍 ${process.env.RESTAURANT_ADDRESS}

See you soon! If you need to cancel or modify your reservation, please call us at ${process.env.RESTAURANT_PHONE}`;
  }

  /**
   * Get service status
   */
  async getStatus() {
    const whatsappStatus = await this.whatsApp.getStatus();
    const voiceStatus = await this.voice.getStatus();
    
    return {
      whatsapp: whatsappStatus,
      voice: voiceStatus,
      overall: whatsappStatus.connected === false && voiceStatus.configured === false
        ? 'disconnected'
        : 'partial'
    };
  }
}

// Export singleton instance
let communicationService;

export function getCommunicationService() {
  if (!communicationService) {
    const config = {
      whatsapp: {
        accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
        phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
        webhookUrl: process.env.WHATSAPP_WEBHOOK_URL,
        verifyToken: process.env.WHATSAPP_VERIFY_TOKEN
      },
      telnyx: {
        apiKey: process.env.TELNYX_API_KEY,
        connectionId: process.env.TELNYX_CONNECTION_ID,
        phoneNumber: process.env.TELNYX_PHONE_NUMBER
      }
    };
    
    communicationService = new CommunicationService(config);
  }
  
  return communicationService;
}