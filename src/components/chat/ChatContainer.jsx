'use client';

import React from 'react';
import { useConversation } from '../../hooks';
import ChatWindow from './ChatWindow';
import MessageInput from './MessageInput';

/**
 * ChatContainer Component
 * Complete chat interface with conversation management
 */
export default function ChatContainer({ provider, restaurantInfo }) {
  const {
    messages,
    sendMessage,
    clearConversation,
    isLoading,
    error,
    getSummary,
  } = useConversation({ provider, restaurantInfo });

  const handleSend = async (content) => {
    await sendMessage(content);
  };

  const summary = getSummary();

  return (
    <div className="flex flex-col h-full chiron-card border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-chiron-primary to-blue-600">
        <div className="flex items-center gap-3">
          <span className="text-2xl">💬</span>
          <div className="text-white">
            <h3 className="font-semibold">AI Assistant</h3>
            <p className="text-sm text-blue-100">
              {summary.messageCount} messages
              {summary.intent && ` • ${summary.intent}`}
            </p>
          </div>
        </div>

        <button
          onClick={clearConversation}
          className="chiron-btn-secondary text-sm border-white text-white hover:bg-white hover:text-chiron-primary"
          title="Clear conversation"
        >
          🔄 Clear
        </button>
      </div>

      {/* Chat Window */}
      <div className="flex-1 overflow-hidden">
        <ChatWindow messages={messages} isLoading={isLoading} error={error} />
      </div>

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        disabled={isLoading}
        placeholder="Ask about reservations, menu, hours..."
      />
    </div>
  );
}
