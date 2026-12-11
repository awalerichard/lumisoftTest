import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const jsonError = (code, message, status, extra = {}) => ({
  response: NextResponse.json({ code, message, ...extra }, { status }),
});

const getBearerToken = (request) => {
  const authorization = request.headers.get('authorization') || '';
  return authorization.toLowerCase().startsWith('bearer ')
    ? authorization.slice(7).trim()
    : null;
};

export async function authorizeDashboardRequest(request) {
  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    return jsonError('CONFIG', 'Supabase server configuration is incomplete', 500);
  }

  const token = getBearerToken(request);
  if (!token) {
    return jsonError('UNAUTHENTICATED', 'Authentication required', 401);
  }

  const authClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);

  if (authError || !authData?.user) {
    return jsonError('UNAUTHENTICATED', 'Authentication required', 401);
  }

  const service = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: membership, error: membershipError } = await service
    .from('restaurant_members')
    .select('restaurant_id, role, status')
    .eq('user_id', authData.user.id)
    .eq('status', 'active')
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    console.error('Failed to resolve restaurant membership', membershipError);
    return jsonError('INTERNAL', 'Failed to resolve restaurant access', 500);
  }

  let restaurantId = membership?.restaurant_id ?? null;
  let role = membership?.role ?? null;

  // Keep owner access working while memberships are being backfilled.
  if (!restaurantId) {
    const { data: owned, error: ownerError } = await service
      .from('restaurants')
      .select('id')
      .eq('owner_id', authData.user.id)
      .limit(1)
      .maybeSingle();

    if (ownerError) {
      console.error('Failed to resolve restaurant owner', ownerError);
      return jsonError('INTERNAL', 'Failed to resolve restaurant access', 500);
    }

    restaurantId = owned?.id ?? null;
    role = owned?.id ? 'owner' : null;
  }

  if (!restaurantId) {
    return jsonError('NO_RESTAURANT', 'No restaurant access assigned', 403);
  }

  const { data: entitlement, error: entitlementError } = await service
    .from('restaurant_entitlements')
    .select('plan, status, billing_method, access_until')
    .eq('restaurant_id', restaurantId)
    .maybeSingle();

  if (entitlementError) {
    console.error('Failed to resolve restaurant entitlement', entitlementError);
    return jsonError('INTERNAL', 'Failed to verify restaurant access', 500);
  }

  const expired = entitlement?.access_until
    ? new Date(entitlement.access_until).getTime() < Date.now()
    : false;

  if (!entitlement || entitlement.status !== 'active' || expired) {
    return jsonError('PAYWALL', 'Restaurant access is inactive', 403, { entitlement });
  }

  return {
    user: authData.user,
    restaurantId,
    role,
    entitlement,
    service,
  };
}
