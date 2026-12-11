import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const ROLE_COOKIE_NAME = 'mesa_role';
const ROLE_COOKIE_TTL_SECONDS = 60 * 60;

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const roleCookieSecret = process.env.SETTINGS_ROLE_SECRET || process.env.ADMIN_SESSION_SECRET;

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

const signPayload = (payload, secret) =>
  crypto.createHmac('sha256', secret).update(payload).digest('hex');

const buildRoleCookieValue = (role, restaurantId, expiresAt, secret) => {
  const payload = `${role}|${restaurantId || ''}|${expiresAt}`;
  const signature = signPayload(payload, secret);
  return `${payload}|${signature}`;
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

const resolveMembershipRole = async (userId) => {
  const service = getServiceClient();
  if (!service) return { error: 'CONFIG', status: 500 };

  const { data: membership, error: membershipError } = await service
    .from('restaurant_members')
    .select('restaurant_id, role, status')
    .eq('user_id', userId)
    .eq('status', 'active')
    .limit(1)
    .maybeSingle();

  if (membershipError) return { error: 'INTERNAL', status: 500 };

  if (membership?.restaurant_id) {
    return {
      role: String(membership.role || 'member').toLowerCase(),
      restaurantId: membership.restaurant_id,
    };
  }

  const { data: owned, error: ownedError } = await service
    .from('restaurants')
    .select('id')
    .eq('owner_id', userId)
    .limit(1)
    .maybeSingle();

  if (ownedError) return { error: 'INTERNAL', status: 500 };

  if (owned?.id) {
    return { role: 'owner', restaurantId: owned.id };
  }

  return { role: 'none', restaurantId: null };
};

export async function POST(request) {
  if (!roleCookieSecret) {
    return NextResponse.json(
      { success: false, error: 'ROLE_COOKIE_SECRET_MISSING' },
      { status: 500 }
    );
  }

  const userResult = await getUserFromRequest(request);
  if (userResult.error) {
    return NextResponse.json(
      { success: false, error: userResult.error },
      { status: userResult.status || 401 }
    );
  }

  const membership = await resolveMembershipRole(userResult.user.id);
  if (membership.error) {
    return NextResponse.json(
      { success: false, error: membership.error },
      { status: membership.status || 500 }
    );
  }

  const expiresAt = Date.now() + ROLE_COOKIE_TTL_SECONDS * 1000;
  const role = membership.role || 'none';
  const cookieValue = buildRoleCookieValue(role, membership.restaurantId, expiresAt, roleCookieSecret);

  const response = NextResponse.json({
    success: true,
    role,
    restaurantId: membership.restaurantId,
    authorized: role === 'owner' || role === 'admin',
  });

  response.cookies.set({
    name: ROLE_COOKIE_NAME,
    value: cookieValue,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ROLE_COOKIE_TTL_SECONDS,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: ROLE_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
