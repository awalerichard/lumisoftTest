'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook for managing AI conversations
 * Supports both Gemini and OpenAI providers
 */
export function useAI({ provider = 'gemini', apiKey, model } = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const abortControllerRef = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  /**
   * Send a message to the AI provider
   */
  const sendMessage = useCallback(async (message, context = {}) => {
    if (!message?.trim()) {
      setError('Message cannot be empty');
      return null;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);

    // Create abort controller for cancellation
    abortControllerRef.current = new AbortController();

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          context,
          provider,
          model,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      setResponse(data);
      return data;
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Request was cancelled');
        return null;
      }
      const errorMessage = err.message || 'Failed to get AI response';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [provider, model]);

  /**
   * Cancel an ongoing request
   */
  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  /**
   * Reset the hook state
   */
  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setResponse(null);
  }, []);

  return {
    sendMessage,
    cancel,
    reset,
    isLoading,
    error,
    response,
  };
}
