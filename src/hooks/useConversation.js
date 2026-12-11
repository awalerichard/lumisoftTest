'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useAI } from './useAI';

/**
 * Custom hook for managing multi-turn conversations
 * Maintains conversation history and context
 */
export function useConversation({ provider, apiKey, model, restaurantInfo } = {}) {
  const [messages, setMessages] = useState([]);
  const [context, setContext] = useState({});
  const [sessionId, setSessionId] = useState(null);
  const { sendMessage: sendAIMessage, isLoading, error } = useAI({ provider, apiKey, model });

  // Initialize session ID
  useEffect(() => {
    if (!sessionId) {
      setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    }
  }, [sessionId]);

  /**
   * Send a message and update conversation history
   */
  const sendMessage = useCallback(async (content) => {
    if (!content?.trim()) {
      return null;
    }

    // Add user message to history
    const userMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      // Send to AI with conversation context
      const response = await sendAIMessage(content, {
        ...context,
        sessionId,
        restaurantInfo,
        conversationHistory: messages.slice(-10), // Last 10 messages for context
      });

      if (response) {
        // Add assistant response to history
        const assistantMessage = {
          id: `msg_${Date.now()}_assistant`,
          role: 'assistant',
          content: response.response || response.text,
          timestamp: new Date().toISOString(),
          intent: response.intent,
          entities: response.extractedInfo,
        };

        setMessages(prev => [...prev, assistantMessage]);

        // Update context with new information
        if (response.updatedContext) {
          setContext(response.updatedContext);
        }

        return assistantMessage;
      }

      return null;
    } catch (err) {
      console.error('Error sending message:', err);
      
      // Add error message to history
      const errorMessage = {
        id: `msg_${Date.now()}_error`,
        role: 'system',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString(),
        error: true,
      };

      setMessages(prev => [...prev, errorMessage]);
      return null;
    }
  }, [messages, context, sessionId, restaurantInfo, sendAIMessage]);

  /**
   * Clear conversation history
   */
  const clearConversation = useCallback(() => {
    setMessages([]);
    setContext({});
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }, []);

  /**
   * Delete a specific message
   */
  const deleteMessage = useCallback((messageId) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
  }, []);

  /**
   * Update context manually
   */
  const updateContext = useCallback((newContext) => {
    setContext(prev => ({ ...prev, ...newContext }));
  }, []);

  /**
   * Get conversation summary
   */
  const getSummary = useCallback(() => {
    return {
      messageCount: messages.length,
      userMessages: messages.filter(m => m.role === 'user').length,
      assistantMessages: messages.filter(m => m.role === 'assistant').length,
      intent: context.intent,
      extractedInfo: context.extractedInfo,
      sessionId,
    };
  }, [messages, context, sessionId]);

  return {
    messages,
    context,
    sessionId,
    sendMessage,
    clearConversation,
    deleteMessage,
    updateContext,
    getSummary,
    isLoading,
    error,
  };
}
