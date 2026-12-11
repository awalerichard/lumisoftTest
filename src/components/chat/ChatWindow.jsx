'use client';

import React, { useRef, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';

/**
 * ChatWindow Component
 * Displays conversation messages in a chat interface
 */
export default function ChatWindow({ messages, isLoading, error }) {
  const { t } = useLocale();
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (error) {
    return (
      <div className="chiron-card bg-red-50 border-red-200">
        <div className="flex items-center gap-3 text-red-700">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-semibold">{t('chatWindow.errorTitle')}</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !isLoading && (
          <div className="text-center text-gray-500 py-12">
            <span className="text-4xl mb-4 block">💬</span>
            <p className="text-lg">{t('chatWindow.emptyTitle')}</p>
            <p className="text-sm">{t('chatWindow.emptySubtitle')}</p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-gray-500">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
            <span className="text-sm">{t('chatWindow.thinking')}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

/**
 * MessageBubble Component
 * Individual message bubble
 */
function MessageBubble({ message }) {
  const { t } = useLocale();
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const isError = message.error;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`
          max-w-[80%] rounded-2xl px-4 py-3 shadow-sm
          ${isUser ? 'bg-chiron-primary text-white' : ''}
          ${isSystem && !isError ? 'bg-gray-100 text-gray-700' : ''}
          ${isError ? 'bg-red-50 text-red-700 border border-red-200' : ''}
          ${!isUser && !isSystem && !isError ? 'bg-white border border-gray-200 text-gray-800' : ''}
        `}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        
        {message.intent && (
          <div className="mt-2 text-xs opacity-75">
            {t('chatWindow.intent')}: {message.intent}
          </div>
        )}

        <div className={`mt-1 text-xs ${isUser ? 'text-blue-100' : 'text-gray-500'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
    </div>
  );
}
