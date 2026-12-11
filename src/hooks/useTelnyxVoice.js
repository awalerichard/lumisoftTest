'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Lightweight Telnyx voice hook (inbound-only placeholder).
 */
export function useTelnyxVoice({ onCallStarted, onCallEnded, onTranscript } = {}) {
  const [isCallActive, setIsCallActive] = useState(false);
  const [callStatus, setCallStatus] = useState('ready'); // ready, connected, disconnected
  const [callId, setCallId] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    setCallStatus('ready');
  }, []);

  const endCall = useCallback(() => {
    if (!isCallActive) return;
    setIsCallActive(false);
    setCallStatus('ready');
    onCallEnded?.(callId || 'telnyx-inbound');
    setCallId(null);
  }, [callId, isCallActive, onCallEnded]);

  const updateTranscript = useCallback(
    (text) => {
      setTranscript((prev) => `${prev} ${text}`.trim());
      onTranscript?.(text);
    },
    [onTranscript]
  );

  // Placeholder to simulate an inbound call event
  const simulateInbound = useCallback(() => {
    const id = `telnyx-${Date.now()}`;
    setCallId(id);
    setIsCallActive(true);
    setCallStatus('connected');
    onCallStarted?.(id);
  }, [onCallStarted]);

  return {
    endCall,
    updateTranscript,
    simulateInbound,
    isCallActive,
    callStatus,
    callId,
    transcript,
    error,
  };
}