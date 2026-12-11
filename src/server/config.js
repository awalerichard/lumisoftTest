const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from `.env.local` first, then `.env`
['.env.local', '.env'].forEach((envFile) => {
  const absolutePath = path.resolve(process.cwd(), envFile);
  dotenv.config({ path: absolutePath, override: false });
});

const int = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const bool = (value, fallback = false) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }
  return fallback;
};

const env = process.env.NODE_ENV || 'development';
const defaultPort = env === 'production' ? 8080 : 4000;
const port = int(process.env.SERVER_PORT || process.env.PORT, defaultPort);
const frontendOrigin = process.env.FRONTEND_ORIGIN || process.env.CORS_ORIGIN || '*';



const config = {
  env,
  isProduction: env === 'production',
  port,
  publicBaseUrl:
    process.env.PUBLIC_BASE_URL || `http://localhost:${port}`,
  admin: {
    secret: process.env.MCP_ADMIN_SECRET,
  },
  adminSession: {
    passcode: process.env.ADMIN_DASHBOARD_PASSCODE,
    secret: process.env.ADMIN_SESSION_SECRET,
    ttlSeconds: int(process.env.ADMIN_SESSION_TTL_SECONDS, 12 * 60 * 60),
    absoluteTtlSeconds: int(process.env.ADMIN_SESSION_ABSOLUTE_TTL_SECONDS, 7 * 24 * 60 * 60),
    cookieName: process.env.ADMIN_SESSION_COOKIE_NAME,
    sameSite: process.env.ADMIN_SESSION_SAMESITE,
    dashboardOrigin: process.env.DASHBOARD_ORIGIN || process.env.FRONTEND_ORIGIN || process.env.CORS_ORIGIN,
    restaurantId: process.env.ADMIN_RESTAURANT_ID,
  },
  invites: {
    tokenSalt: process.env.INVITE_TOKEN_SALT,
  },
  cors: {
    enabled: bool(process.env.CORS_ENABLED, true),
    origin: frontendOrigin,
  },
  supabase: {
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  },
  telnyx: {
    apiKey: process.env.TELNYX_API_KEY,
    connectionId: process.env.TELNYX_CONNECTION_ID,
    phoneNumber: process.env.TELNYX_PHONE_NUMBER,
    webhookSecret: process.env.TELNYX_WEBHOOK_SECRET || process.env.TELNYX_MCP_SHARED_SECRET,
    verifySignature: bool(
      process.env.TELNYX_VERIFY_SIGNATURE,
      !!(process.env.TELNYX_WEBHOOK_SECRET || process.env.TELNYX_MCP_SHARED_SECRET)
    ),
    mediaSampleRate: int(process.env.TELNYX_SAMPLE_RATE, 8000),
  },
  whatsapp: {
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN,
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN,
    businessNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  },
  ai: {
    provider: (process.env.AI_PROVIDER || 'openai').toLowerCase(),
    openai: {
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    },
    gemini: {
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp',
    },
  },
  asr: {
    provider: (process.env.ASR_PROVIDER || 'openai').toLowerCase(),
    model: process.env.ASR_MODEL || 'gpt-4o-mini-transcribe',
    languageCode: process.env.ASR_LANGUAGE_CODE || 'en-US',
    sampleRate: int(process.env.ASR_SAMPLE_RATE, 8000),
    enablePartialResults: bool(process.env.ASR_PARTIALS_ENABLED, true),
  },
  tts: {
    provider: (process.env.TTS_PROVIDER || 'sesame').toLowerCase(),
    voice: process.env.TTS_VOICE || 'maya',
    sampleRate: int(process.env.TTS_SAMPLE_RATE, 16000),
    apiKey: process.env.SESAME_API_KEY,
    apiUrl: process.env.SESAME_API_URL || 'https://api.sesameai.io/v1/tts',
  },
  session: {
    ttlMs: int(process.env.SESSION_TTL_MS, 30 * 60 * 1000),
    maxHistory: int(process.env.SESSION_MAX_HISTORY || 20, 20),
  },
};

module.exports = {
  config,
};
