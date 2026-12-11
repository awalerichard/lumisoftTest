const { config } = require('../config');
const { logger } = require('../logger');

let supabaseAdminPromise = null;
let supabaseAnonPromise = null;

const buildClient = (key, label) => import('@supabase/supabase-js')
  .then(({ createClient }) => {
    if (!config.supabase.url || !key) {
      throw new Error(`Supabase ${label} credentials are not configured`);
    }

    return createClient(config.supabase.url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  });

async function getSupabaseAdmin() {
  if (supabaseAdminPromise) return supabaseAdminPromise;

  supabaseAdminPromise = buildClient(config.supabase.serviceRoleKey, 'service role')
    .catch((err) => {
      logger.error({ err }, 'Failed to initialize Supabase admin client');
      supabaseAdminPromise = null;
      throw err;
    });

  return supabaseAdminPromise;
}

async function getSupabaseAnon() {
  if (supabaseAnonPromise) return supabaseAnonPromise;

  supabaseAnonPromise = buildClient(config.supabase.anonKey, 'anon')
    .catch((err) => {
      logger.error({ err }, 'Failed to initialize Supabase anon client');
      supabaseAnonPromise = null;
      throw err;
    });

  return supabaseAnonPromise;
}

async function verifyAccessToken(accessToken) {
  if (!accessToken) {
    const error = new Error('Missing access token');
    error.status = 401;
    throw error;
  }

  const supabase = await getSupabaseAnon();
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data?.user) {
    const authError = new Error('Unauthorized');
    authError.status = 401;
    throw authError;
  }

  return data.user;
}

module.exports = {
  getSupabaseAdmin,
  getSupabaseAnon,
  verifyAccessToken,
};
