/**
 * Settings Service
 * Manages restaurant configuration, contact information, and AI settings
 */

import { getAccessToken } from './supabaseClient';

class SettingsService {
  constructor() {
    this.baseUrl = '/api/settings';
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Get headers with authentication token
   */
  async getHeaders() {
    const token = await getAccessToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  /**
   * Get all settings or a specific section
   */
  async getSettings(section = null) {
    const cacheKey = section || 'all';
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    try {
      const url = section ? `${this.baseUrl}?section=${section}` : this.baseUrl;
      const headers = await this.getHeaders();
      
      const response = await fetch(url, {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch settings`);
      }

      const result = await response.json();
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: result.data,
        timestamp: Date.now()
      });

      return result.data;
    } catch (error) {
      console.error('Error fetching settings:', error);
      throw new Error(`Failed to load settings: ${error.message}`);
    }
  }

  /**
   * Update settings for a specific section
   */
  async updateSettings(section, data) {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ section, data })
      });

      if (!response.ok) {
        const errorResult = await response.json();
        throw new Error(errorResult.error || `HTTP ${response.status}: Update failed`);
      }

      const result = await response.json();
      
      // Update cache
      this.cache.set(section, {
        data: { [section]: result.data[section] },
        timestamp: Date.now()
      });
      
      // Update 'all' cache if it exists
      const allCache = this.cache.get('all');
      if (allCache) {
        allCache.data[section] = result.data[section];
      }

      return result;
    } catch (error) {
      console.error('Error updating settings:', error);
      throw new Error(`Failed to save settings: ${error.message}`);
    }
  }

  /**
   * Update all settings at once
   */
  async updateAllSettings(settings) {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(this.baseUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(settings)
      });

      if (!response.ok) {
        const errorResult = await response.json();
        throw new Error(errorResult.error || `HTTP ${response.status}: Update failed`);
      }

      const result = await response.json();
      
      // Clear cache to force refresh
      this.cache.clear();

      return result;
    } catch (error) {
      console.error('Error updating all settings:', error);
      throw new Error(`Failed to save all settings: ${error.message}`);
    }
  }

  /**
   * Get restaurant information
   */
  async getRestaurantInfo() {
    const settings = await this.getSettings('restaurant');
    return settings.restaurant || {};
  }

  /**
   * Update restaurant information
   */
  async updateRestaurantInfo(restaurantData) {
    return await this.updateSettings('restaurant', restaurantData);
  }

  /**
   * Get contact information
   */
  async getContacts() {
    const settings = await this.getSettings('contacts');
    return settings.contacts || {};
  }

  /**
   * Update contacts
   */
  async updateContacts(contactsData) {
    return await this.updateSettings('contacts', contactsData);
  }

  /**
   * Add a new contact
   */
  async addContact(contactData) {
    const contacts = await this.getContacts();
    const contactId = `contact_${Date.now()}`;
    
    const updatedContacts = {
      ...contacts,
      [contactId]: {
        name: contactData.name || '',
        phone: contactData.phone || '',
        email: contactData.email || '',
        role: contactData.role || 'Staff',
        notifications: {
          whatsapp: false,
          sms: false,
          voice: false,
          emergency: false,
          ...contactData.notifications
        }
      }
    };

    return await this.updateContacts(updatedContacts);
  }

  /**
   * Remove a contact
   */
  async removeContact(contactId) {
    const contacts = await this.getContacts();
    const { [contactId]: removed, ...remainingContacts } = contacts;
    
    return await this.updateContacts(remainingContacts);
  }

  /**
   * Get AI configuration
   */
  async getAIConfig() {
    const settings = await this.getSettings('ai');
    return settings.ai || {};
  }

  /**
   * Update AI configuration
   */
  async updateAIConfig(aiData) {
    return await this.updateSettings('ai', aiData);
  }

  /**
   * Get communication settings
   */
  async getCommunicationSettings() {
    const settings = await this.getSettings('communication');
    return settings.communication || {};
  }

  /**
   * Update communication settings
   */
  async updateCommunicationSettings(commData) {
    return await this.updateSettings('communication', commData);
  }

  /**
   * Get booking rules
   */
  async getBookingRules() {
    const settings = await this.getSettings('booking');
    return settings.booking || {};
  }

  /**
   * Update booking rules
   */
  async updateBookingRules(bookingData) {
    return await this.updateSettings('booking', bookingData);
  }

  /**
   * Get notification preferences
   */
  async getNotificationSettings() {
    const settings = await this.getSettings('notifications');
    return settings.notifications || {};
  }

  /**
   * Update notification preferences
   */
  async updateNotificationSettings(notificationData) {
    return await this.updateSettings('notifications', notificationData);
  }

  /**
   * Validate settings data
   */
  validateRestaurantInfo(data) {
    const errors = [];
    
    if (!data.name || data.name.length < 2) {
      errors.push('Restaurant name must be at least 2 characters');
    }
    
    if (!data.phone || !/^\+?[\d\s\-\(\)]+$/.test(data.phone)) {
      errors.push('Valid phone number is required');
    }
    
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Valid email address is required');
    }
    
    if (data.capacity && (data.capacity < 1 || data.capacity > 1000)) {
      errors.push('Capacity must be between 1 and 1000');
    }

    return errors;
  }

  validateContact(data) {
    const errors = [];
    
    if (!data.name || data.name.length < 2) {
      errors.push('Contact name must be at least 2 characters');
    }
    
    if (!data.phone || !/^\+?[\d\s\-\(\)]+$/.test(data.phone)) {
      errors.push('Valid phone number is required');
    }
    
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Valid email address is required');
    }

    return errors;
  }

  validateAIConfig(data) {
    const errors = [];
    
    if (data.temperature && (data.temperature < 0 || data.temperature > 2)) {
      errors.push('Temperature must be between 0 and 2');
    }
    
    if (data.maxTokens && (data.maxTokens < 100 || data.maxTokens > 4000)) {
      errors.push('Max tokens must be between 100 and 4000');
    }

    return errors;
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Export settings for backup
   */
  async exportSettings() {
    try {
      const settings = await this.getSettings();
      const exportData = {
        settings,
        exportedAt: new Date().toISOString(),
        version: '1.0'
      };
      
      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      throw new Error(`Failed to export settings: ${error.message}`);
    }
  }

  /**
   * Import settings from backup
   */
  async importSettings(jsonData) {
    try {
      const importData = JSON.parse(jsonData);
      
      if (!importData.settings || !importData.version) {
        throw new Error('Invalid settings backup format');
      }
      
      return await this.updateAllSettings(importData.settings);
    } catch (error) {
      throw new Error(`Failed to import settings: ${error.message}`);
    }
  }

  /**
   * Get current environment variables for setup
   */
  getEnvironmentInfo() {
    return {
      hasWhatsApp: !!((process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN) && process.env.WHATSAPP_PHONE_NUMBER_ID),
      hasTelnyx: !!process.env.TELNYX_API_KEY,
      hasEmail: !!process.env.EMAIL_HOST,
      hasAI: !!(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
      nodeEnv: process.env.NODE_ENV || 'development'
    };
  }
}

// Create and export singleton instance
const settingsService = new SettingsService();
export default settingsService;

// Also export the class for testing
export { SettingsService };