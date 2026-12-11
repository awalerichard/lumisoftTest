# Chiron Voice & Messaging Backend

## Overview
This document captures the architecture for the Node.js backend that powers Chiron's multimodal conversations across Twilio Programmable Voice (media streams) and WhatsApp Business API. The service exposes REST endpoints and WebSocket streams, orchestrates AI providers (LLMs, ASR, TTS), and shares conversation logic with the existing `ChironAgent` used on the web frontend.

## Goals
- Reuse the shared `ChironAgent` pipeline for intent detection and response generation across channels.
- Provide a Twilio-compatible HTTPS webhook for call lifecycle events and a WebSocket endpoint for Twilio Media Streams.
- Manage transcription (ASR), language reasoning (LLM), and speech synthesis (Sesame TTS) in a real-time loop.
- Deliver WhatsApp webhook handling with response fan-out through the same conversation pipeline and template messaging helpers.
- Maintain per-contact session memory, resilience, observability, and graceful fallbacks.

## System Contracts
- **Voice Webhook**
  - Input: Twilio `voice` webhook POST (JSON + form-encoded) with call SID, status events.
  - Output: TwiML XML redirecting media stream to WebSocket endpoint and confirming call control actions.
  - Error Modes: Missing credentials, invalid call state, upstream ASR/LLM failure → respond with friendly fallback TwiML, log error, optionally hang up.

- **Media Stream WebSocket**
  - Input: Upstream Twilio audio frames (base64 PCM via JSON) + media start/stop events.
  - Output: Downstream audio frames (Sesame TTS PCM) and control messages (`clear`, `mark`, `end`) encoded per Twilio Media Streams spec.
  - Error Modes: Network disconnect, ASR latency, TTS failure → send `mark` with error flag, revert to text fallback, close socket gracefully.

- **WhatsApp Webhook**
  - Input: Meta webhook payload with message events and verification challenge.
  - Output: HTTP 200 with challenge or ack; outbound message dispatch via WhatsApp Graph API.
  - Error Modes: Invalid signature, unsupported message type, downstream send failure → respond 400/403, log, notify operations.

- **Conversation Orchestrator (`ConversationService`)**
  - Input: `{ channel: 'voice'|'whatsapp', contactId, message, metadata }`.
  - Output: `{ responseText, optionalAudioStream, updatedContext }`.
  - Error Modes: Agent provider failure → fallback response, session preserved, emit alert.

## Architecture Components
1. **Server Entrypoint (`src/server/index.js`)**
   - Express app with JSON + URL-encoded parsers, CORS, health checks.
   - Registers Twilio voice/WhatsApp routers and attaches error handler.
   - Creates HTTP server and attaches WebSocket server (ws) for `/voice-media`.
   - Loads config via `dotenv` and environment schema validator.

2. **Config Module (`config.js`)**
   - Centralizes environment variables (Twilio auth, WhatsApp tokens, AI keys, Sesame endpoints).
   - Validates presence and defaults using small schema helper.

3. **Logger (`logger.js`)**
   - Pino instance with channel-aware child loggers, HTTP request logging middleware.

4. **Session Store (`state/session-store.js`)**
   - In-memory map keyed by `contactId` + `channel` with TTL cleanup.
   - Stores conversation history (messages array) and conversation context for `ChironAgent`.
   - Persists partial booking state, pending prompts, and audio playback markers.

5. **Services**
   - `conversation-service.js`: wraps `ChironAgent`, handles message processing, orchestrates ASR/LLM/TTS pipelines.
   - `twilio-voice-service.js`: Twilio-specific helpers (TwiML generation, call lifecycle, WebSocket message translation).
   - `whatsapp-service.js`: wrapper around existing Meta Graph helpers for outbound messaging and interactive templates.
   - `asr-service.js`: pluggable ASR integrations (OpenAI Whisper API, Google Speech-to-Text).
   - `tts-service.js`: Sesame AI Conversational Speech Model (CSM) client producing PCM frames; fallback to text-only.
   - `media-router.js`: Handles WebSocket message flow, buffering, barge-in detection, and interplay between ASR/LLM/TTS.

6. **Routes/Controllers**
   - `routes/voice.js`: Express router for `/twilio/voice` webhook, call status callback, and validation.
   - `routes/whatsapp.js`: Express router for `/twilio/whatsapp` webhook, verification challenge, inbound message processing.
   - `routes/health.js`: Basic uptime/ready endpoints for monitoring.

7. **Utilities**
This document captures the architecture for the Node.js backend that powers Chiron's multimodal conversations across Telnyx Programmable Voice (media streams) and WhatsApp Business API. The service exposes REST endpoints and WebSocket streams, orchestrates AI providers (LLMs, ASR, TTS), and shares conversation logic with the existing `ChironAgent` used on the web frontend.
   - `middleware/error-handler.js`: Normalizes errors to JSON responses.
   - `utils/twilio.js`: Shared Twilio client bootstrap.
 Provide a Telnyx-compatible HTTPS webhook for call lifecycle events and a WebSocket endpoint for Telnyx media.

## Data Flow Summaries
 **Voice Webhook**
   - Input: Telnyx call-control webhook POST (JSON) with call control ID and status events.
   - Output: HTTP 200 acknowledgment; media is bridged via WebSocket to the `/voice-media` gateway.
3. Incoming audio frames buffered → `asr-service` streams transcripts (`partial`, `final`).
 **Media Stream WebSocket**
   - Input: Upstream Telnyx audio frames (base64 PCM via JSON) + media start/stop events.
   - Output: Downstream audio frames (Sesame TTS PCM) and control messages (`clear`, `mark`, `end`) encoded per Telnyx media stream convention.

    - `telnyx-voice-service.js`: Telnyx media helpers (call lifecycle, WebSocket message translation).
1. Meta webhook posts to `/twilio/whatsapp` → signature verified.
 `routes/telnyx-voice.js`: Express router for `/telnyx/voice` webhook, call status callback, and validation.
3. `conversation-service` processes text → returns reply.
 `middleware/verify-telnyx-request.js`: Validates Telnyx signatures.
    - `utils/audio.js`: PCM conversion helpers (base64 <-> Buffer, sample rate adjustments).
## Edge Cases & Resilience
- **Empty audio / silence**: Drop frames, send gentle prompt after timeout.
- **Overlapping speech (barge-in)**: Stop current playback, flush TTS, resume ASR.
1. Telnyx sends `/telnyx/voice` webhook → acknowledged 200; call is configured to stream media to `/voice-media` WebSocket.
2. Telnyx opens WebSocket → `media-router` starts session, obtains session context from `session-store`.
- **Session overflow**: Enforce max history length (e.g., last 20 turns) and TTL-based eviction.

 The server expects the following environment variables:
   - `PUBLIC_BASE_URL` — public URL used in Telnyx webhooks (e.g., your ngrok URL).
   - `TELNYX_API_KEY`, `TELNYX_CONNECTION_ID`, `TELNYX_PHONE_NUMBER`, `TELNYX_WEBHOOK_SECRET`.
   - `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (Meta Graph API credentials).
- Manual testing scripts leveraging `ngrok` for webhook ingress.

 Point Telnyx call-control webhooks to `${PUBLIC_BASE_URL}/api/telnyx/voice` and media stream to `${PUBLIC_BASE_URL}/voice-media`.
 Register the WhatsApp webhook `${PUBLIC_BASE_URL}/api/webhooks/whatsapp` inside Meta Developer Console.
- The server expects the following environment variables:
 Monitor Telnyx status callbacks `/api/telnyx/voice/status` for call analytics and errors.
  - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_API_KEY_SID`, `TWILIO_API_KEY_SECRET`.
  - `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (Meta Graph API credentials).
  - `OPENAI_API_KEY` and/or `GEMINI_API_KEY` depending on the active AI provider.
  - `SESAME_API_KEY` (and optional `SESAME_API_URL`) for Conversational Speech synthesis.
  - Optional tuning knobs: `SERVER_PORT`, `AI_PROVIDER`, `ASR_PROVIDER`, `TTS_PROVIDER`, `ASR_MODEL`, `TTS_VOICE`, `SESSION_TTL_MS`.
- Use `npm run test:server` to execute the backend-only test harness (stubs ASR/TTS providers).
- For deployment, host behind an HTTPS reverse proxy (e.g., Nginx) with TLS termination and stable webhook URLs.
- Observability: feed Pino logs into a centralized sink and expose `/api/healthz` for uptime monitoring.
- Future: persist sessions in Redis or database, add analytics events, integrate real booking API, and add media quality monitoring.

## Setup Quickstart
1. Copy `.env.example` → `.env.local` and populate the environment variables listed above.
2. Start the backend locally:
   ```bash
   npm run server
   ```
3. Run the voice media test harness:
   ```bash
   npm run test:server
   ```
4. Expose your server via `ngrok http 4000` (or another tunnel) and update `PUBLIC_BASE_URL`.
5. Point Twilio webhooks to `${PUBLIC_BASE_URL}/api/twilio/voice` and media stream to `${PUBLIC_BASE_URL}/voice-media`.
6. Register the WhatsApp webhook `${PUBLIC_BASE_URL}/api/twilio/whatsapp` inside Meta Developer Console.

## Deployment Checklist
- Set `NODE_ENV=production` and ensure `PUBLIC_BASE_URL` reflects your HTTPS domain.
- Provide production-grade secrets via your hosting platform (never commit secrets to git).
- Configure automatic restarts (systemd, PM2, or container orchestrator) and health checks hitting `/api/readyz`.
- Monitor Twilio status callbacks `/api/twilio/voice/status` for call analytics and errors.
