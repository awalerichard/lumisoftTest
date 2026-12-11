'use client';

import React from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useTelnyxVoice } from '../../hooks';

/**
 * VoiceCallPanel Component
 * UI for making and managing voice calls
 */
export default function VoiceCallPanel() {
  const { t } = useLocale();
  const {
    endCall,
    isCallActive,
    callStatus,
    transcript,
    error,
  } = useTelnyxVoice({
    onCallStarted: (callSid) => {
      console.log('Call started:', callSid);
    },
    onCallEnded: (callSid) => {
      console.log('Call ended:', callSid);
    },
    onTranscript: (text) => {
      console.log('Transcript:', text);
    },
  });

  const getStatusIcon = () => {
    switch (callStatus) {
      case 'connecting':
        return '📞';
      case 'connected':
        return '✅';
      case 'disconnected':
        return '❌';
      default:
        return '☎️';
    }
  };

  const getStatusText = () => {
    switch (callStatus) {
      case 'connecting':
        return t('voiceCallPanel.status.connecting');
      case 'connected':
        return t('voiceCallPanel.status.connected');
      case 'disconnected':
        return t('voiceCallPanel.status.disconnected');
      default:
        return t('voiceCallPanel.status.ready');
    }
  };

  return (
    <div className="chiron-card border border-gray-200">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">{getStatusIcon()}</span>
        <div>
          <h3 className="text-xl font-bold text-gray-900">{t('voiceCallPanel.title')}</h3>
          <p className="text-sm text-gray-600">{getStatusText()}</p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <p className="text-blue-900 font-semibold mb-1">{t('voiceCallPanel.inboundOnly.title')}</p>
        <p className="text-sm text-blue-800">
          {t('voiceCallPanel.inboundOnly.body')}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-red-700">
          <p className="font-semibold">{t('voiceCallPanel.errorTitle')}</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {isCallActive ? (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-semibold mb-2">{t('voiceCallPanel.active.title')}</p>
            <p className="text-sm text-green-700">
              {t('voiceCallPanel.active.body')}
            </p>
          </div>

          {transcript && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-gray-900 mb-2">{t('voiceCallPanel.transcript')}</p>
              <p className="text-sm text-gray-700">{transcript}</p>
            </div>
          )}

          <button
            onClick={endCall}
            className="
              w-full bg-red-600 text-white py-3 rounded-lg
              hover:bg-red-700 transition-colors duration-200
              flex items-center justify-center gap-2
            "
          >
            <span className="text-xl">❌</span>
            <span>{t('voiceCallPanel.endCall')}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-gray-900 font-semibold mb-1">{t('voiceCallPanel.waiting.title')}</p>
            <p className="text-sm text-gray-600">
              {t('voiceCallPanel.waiting.body')}
            </p>
          </div>

          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <span className="text-chiron-primary">•</span>
              <span>{t('voiceCallPanel.checklist.forward')}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-chiron-primary">•</span>
              <span>{t('voiceCallPanel.checklist.webhook')}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-chiron-primary">•</span>
              <span>{t('voiceCallPanel.checklist.noOutbound')}</span>
            </li>
          </ul>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="font-semibold text-gray-900 mb-3">{t('voiceCallPanel.featuresTitle')}</h4>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            <span>{t('voiceCallPanel.features.aiHandling')}</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            <span>{t('voiceCallPanel.features.speech')}</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            <span>{t('voiceCallPanel.features.voice')}</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            <span>{t('voiceCallPanel.features.bookings')}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
