'use client';

import React, { useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';

/**
 * MessageInput Component
 * Input field for sending messages in chat
 */
export default function MessageInput({ onSend, disabled, placeholder }) {
  const { t } = useLocale();
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-200 p-4 bg-white">
      <div className="flex gap-3">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || t('messageInput.placeholder')}
          disabled={disabled}
          rows={1}
          className="
            flex-1 resize-none rounded-lg border border-gray-300 px-4 py-3
            focus:outline-none focus:ring-2 focus:ring-chiron-primary focus:border-transparent
            disabled:bg-gray-100 disabled:cursor-not-allowed
            text-gray-800 placeholder-gray-400
          "
          style={{
            minHeight: '48px',
            maxHeight: '120px',
          }}
          onInput={(e) => {
            e.target.style.height = 'auto';
            e.target.style.height = e.target.scrollHeight + 'px';
          }}
        />
        
        <button
          type="submit"
          disabled={disabled || !message.trim()}
          className="
            chiron-btn-primary px-6 py-3 rounded-lg
            disabled:opacity-50 disabled:cursor-not-allowed
            flex items-center gap-2 transition-all duration-200
            hover:scale-105 active:scale-95
          "
        >
          <span>{t('messageInput.send')}</span>
          <span className="text-lg">📤</span>
        </button>
      </div>

      {disabled && (
        <p className="text-sm text-gray-500 mt-2">
          {t('messageInput.waiting')}
        </p>
      )}
    </form>
  );
}
