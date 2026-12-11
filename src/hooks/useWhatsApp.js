'use client';

import { useState, useCallback } from 'react';

/**
 * Custom hook for WhatsApp integration
 * Handles sending/receiving WhatsApp messages
 */
export function useWhatsApp() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Send a WhatsApp message
   */
  const sendMessage = useCallback(async (phoneNumber, message, options = {}) => {
    if (!phoneNumber || !message) {
      setError('Phone number and message are required');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          message,
          ...options,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send WhatsApp message');
      }

      const data = await response.json();
      
      const sentMessage = {
        id: data.messageId,
        to: phoneNumber,
        content: message,
        timestamp: new Date().toISOString(),
        status: 'sent',
      };

      setMessages(prev => [...prev, sentMessage]);
      return sentMessage;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Send a template message
   */
  const sendTemplate = useCallback(async (phoneNumber, templateName, parameters = []) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/whatsapp/send-template', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          template: templateName,
          parameters,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send template message');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Send quick reply buttons
   */
  const sendQuickReplies = useCallback(async (phoneNumber, message, buttons) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/whatsapp/send-interactive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          message,
          buttons,
          type: 'button',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send interactive message');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Mark message as read
   */
  const markAsRead = useCallback(async (messageId) => {
    try {
      const response = await fetch('/api/whatsapp/mark-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messageId }),
      });

      if (!response.ok) {
        throw new Error('Failed to mark message as read');
      }

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, []);

  /**
   * Get message history
   */
  const getMessages = useCallback((phoneNumber) => {
    return messages.filter(msg => msg.to === phoneNumber);
  }, [messages]);

  /**
   * Clear messages
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    sendTemplate,
    sendQuickReplies,
    markAsRead,
    getMessages,
    clearMessages,
  };
}
