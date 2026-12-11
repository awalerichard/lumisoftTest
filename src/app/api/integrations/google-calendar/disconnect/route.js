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

export async function POST(request) {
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

    const { error } = await service
      .from('calendar_integrations')
      .delete()
      .eq('user_id', result.user.id)
      .eq('provider', 'google');

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Google Calendar disconnect error:', error);
    return NextResponse.json(
      { success: false, error: 'DISCONNECT_FAILED' },
      { status: 500 }
    );
  }
}
