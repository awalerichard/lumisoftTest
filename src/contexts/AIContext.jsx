'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AIContext = createContext(null);

/**
 * AI Provider Context
 * Manages global AI state and configuration
 */
export function AIProvider({ children, defaultProvider = 'openai' }) {
  const [provider, setProvider] = useState(defaultProvider);
  const [model, setModel] = useState(null);
  const [config, setConfig] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize AI provider
    const initializeAI = async () => {
      try {
        const response = await fetch('/api/ai/config');
        if (response.ok) {
          const data = await response.json();
          setProvider(data.provider || defaultProvider);
          setModel(data.model);
          setConfig(data);
        }
      } catch (error) {
        console.error('Failed to initialize AI:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    initializeAI();
  }, [defaultProvider]);

  const switchProvider = useCallback((newProvider) => {
    setProvider(newProvider);
  }, []);

  const updateConfig = useCallback((newConfig) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  const value = {
    provider,
    model,
    config,
    isInitialized,
    switchProvider,
    updateConfig,
  };

  return <AIContext.Provider value={value}>{children}</AIContext.Provider>;
}

export function useAIContext() {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAIContext must be used within AIProvider');
  }
  return context;
}
