import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const googleClientId = process.env.GOOGLE_CALENDAR_CLIENT_ID;
const googleRedirectUri =
  process.env.GOOGLE_CALENDAR_REDIRECT_URI ||
  (process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/api/integrations/google-calendar/callback`
    : null);

const getAuthClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const getServiceClient = () => {
  if (!supabaseUrl || !supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const getUserFromRequest = async (request) => {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) return { error: 'UNAUTHENTICATED', status: 401 };

  const authClient = getAuthClient();
  if (!authClient) return { error: 'CONFIG', status: 500 };

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data?.user) return { error: 'UNAUTHENTICATED', status: 401 };

  return { user: data.user };
};

export async function GET(request) {
  try {
    if (!googleClientId || !googleRedirectUri) {
      return NextResponse.json(
        { success: false, error: 'GOOGLE_OAUTH_NOT_CONFIGURED' },
        { status: 500 }
      );
    }

    const result = await getUserFromRequest(request);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 401 }
      );
    }

    const service = getServiceClient();
    if (!service) {
      return NextResponse.json(
        { success: false, error: 'CONFIG' },
        { status: 500 }
      );
    }

    const state = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error } = await service.from('calendar_oauth_states').insert({
      user_id: result.user.id,
      provider: 'google',
      state,
      expires_at: expiresAt,
    });

    if (error) throw error;

    const params = new URLSearchParams({
      client_id: googleClientId,
      redirect_uri: googleRedirectUri,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/calendar',
      access_type: 'offline',
      prompt: 'consent',
      state,
    });

    return NextResponse.json({
      success: true,
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    });
  } catch (error) {
    console.error('Google Calendar connect error:', error);
    return NextResponse.json(
      { success: false, error: 'CONNECT_FAILED' },
      { status: 500 }
    );
  }
}
