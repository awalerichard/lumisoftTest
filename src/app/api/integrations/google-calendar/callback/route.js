import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const googleClientId = process.env.GOOGLE_CALENDAR_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET;
const googleRedirectUri =
  process.env.GOOGLE_CALENDAR_REDIRECT_URI ||
  (process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/api/integrations/google-calendar/callback`
    : null);

const getServiceClient = () => {
  if (!supabaseUrl || !supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const exchangeToken = async (code) => {
  const params = new URLSearchParams({
    client_id: googleClientId || '',
    client_secret: googleClientSecret || '',
    redirect_uri: googleRedirectUri || '',
    grant_type: 'authorization_code',
    code,
  });

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`TOKEN_EXCHANGE_FAILED: ${text}`);
  }

  return response.json();
};

export async function GET(request) {
  try {
    if (!googleClientId || !googleClientSecret || !googleRedirectUri) {
      return NextResponse.json(
        { success: false, error: 'GOOGLE_OAUTH_NOT_CONFIGURED' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (!code || !state) {
      return NextResponse.redirect(new URL('/settings?tab=calendar&status=error', request.url));
    }

    const service = getServiceClient();
    if (!service) {
      return NextResponse.redirect(new URL('/settings?tab=calendar&status=error', request.url));
    }

    const { data: stateRecord, error: stateError } = await service
      .from('calendar_oauth_states')
      .select('user_id, expires_at')
      .eq('state', state)
      .eq('provider', 'google')
      .maybeSingle();

    if (stateError || !stateRecord) {
      return NextResponse.redirect(new URL('/settings?tab=calendar&status=error', request.url));
    }

    if (new Date(stateRecord.expires_at) < new Date()) {
      await service.from('calendar_oauth_states').delete().eq('state', state).eq('provider', 'google');
      return NextResponse.redirect(new URL('/settings?tab=calendar&status=expired', request.url));
    }

    const tokenResult = await exchangeToken(code);

    const expiresAt = new Date(Date.now() + (tokenResult.expires_in || 0) * 1000).toISOString();

    const { error: upsertError } = await service
      .from('calendar_integrations')
      .upsert(
        {
          user_id: stateRecord.user_id,
          provider: 'google',
          access_token: tokenResult.access_token,
          refresh_token: tokenResult.refresh_token || null,
          token_type: tokenResult.token_type || 'Bearer',
          scope: tokenResult.scope || null,
          expires_at: expiresAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,provider' }
      );

    if (upsertError) throw upsertError;

    await service.from('calendar_oauth_states').delete().eq('state', state).eq('provider', 'google');

    return NextResponse.redirect(new URL('/settings?tab=calendar&status=connected', request.url));
  } catch (error) {
    console.error('Google Calendar callback error:', error);
    return NextResponse.redirect(new URL('/settings?tab=calendar&status=error', request.url));
  }
}
