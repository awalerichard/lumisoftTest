import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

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

    const { data, error } = await service
      .from('calendar_integrations')
      .select('expires_at, scope')
      .eq('user_id', result.user.id)
      .eq('provider', 'google')
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json({ success: true, connected: false });
    }

    const expired = data.expires_at ? new Date(data.expires_at) <= new Date() : false;

    return NextResponse.json({
      success: true,
      connected: true,
      expired,
      expiresAt: data.expires_at,
      scope: data.scope,
    });
  } catch (error) {
    console.error('Google Calendar status error:', error);
    return NextResponse.json(
      { success: false, error: 'STATUS_FAILED' },
      { status: 500 }
    );
  }
}
