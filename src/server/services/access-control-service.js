const crypto = require('crypto');
const { getSupabaseAdmin } = require('../utils/supabase');
const { logger } = require('../logger');
const { config } = require('../config');

const requireInviteSalt = () => {
  if (!config.invites?.tokenSalt) {
    throw new Error('INVITE_TOKEN_SALT is not configured');
  }
  return config.invites.tokenSalt;
};

const hashToken = (raw) => {
  const salt = requireInviteSalt();
  return crypto.createHash('sha256').update(`${raw}${salt}`).digest('hex');
};

const generateInviteToken = () => {
  const raw = crypto.randomBytes(24).toString('hex');
  return { raw, hash: hashToken(raw) };
};

async function resolveUserByEmail(supabase, ownerEmail) {
  const email = ownerEmail?.trim().toLowerCase();
  if (!email) {
    throw new Error('owner_id or owner_email is required');
  }

  const { data: existing, error: fetchError } = await supabase.auth.admin.getUserByEmail(email);
  if (fetchError && fetchError?.status !== 404) {
    throw new Error(`Failed to lookup owner by email: ${fetchError.message}`);
  }

  if (existing?.user?.id) {
    return existing.user.id;
  }

  const password = crypto.randomBytes(16).toString('base64url');
  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    email_confirm: true,
    password,
  });

  if (createError || !created?.user?.id) {
    throw new Error(`Failed to create owner user: ${createError?.message || 'Unknown error'}`);
  }

  return created.user.id;
}

async function resolveOwnerUserId(supabase, ownerUserId, ownerEmail) {
  if (ownerUserId) return ownerUserId;
  return resolveUserByEmail(supabase, ownerEmail);
}

async function ensureOwnerMembership(supabase, restaurantId, userId, role = 'owner') {
  const { error } = await supabase
    .from('restaurant_members')
    .upsert(
      { restaurant_id: restaurantId, user_id: userId, role, status: 'active' },
      { onConflict: 'restaurant_id,user_id' }
    );

  if (error) {
    throw new Error(`Failed to upsert restaurant_members: ${error.message}`);
  }
}

async function upsertEntitlement(supabase, restaurantId, payload = {}) {
  const defaults = {
    restaurant_id: restaurantId,
    plan: 'beta',
    status: 'active',
    billing_method: 'free_beta',
  };

  const { data, error } = await supabase
    .from('restaurant_entitlements')
    .upsert({ ...defaults, ...payload }, { onConflict: 'restaurant_id' })
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to upsert entitlement: ${error.message}`);
  }

  return data;
}

async function createRestaurantWithOwner({
  ownerUserId,
  ownerEmail,
  name,
  phone,
  email,
  timezone = 'Europe/Helsinki',
  address,
  city = 'Helsinki',
  postal_code = null,
  country = 'FI',
  website = null,
  cuisine_type = null,
  access_until = null,
  notes = null,
  billing_method = 'free_beta',
  plan = 'beta',
  status = 'active',
}) {
  return getSupabaseAdmin().then(async (supabase) => {
    const resolvedOwnerId = await resolveOwnerUserId(supabase, ownerUserId, ownerEmail);

    if (!name?.trim() || !phone?.trim() || !(email || ownerEmail)?.trim() || !address?.trim()) {
      throw new Error('name, phone, email, and address are required');
    }

    const { data: restaurant, error } = await supabase
      .from('restaurants')
      .insert({
        owner_id: resolvedOwnerId,
        name: name.trim(),
        phone: phone.trim(),
        email: (email || ownerEmail).trim().toLowerCase(),
        timezone,
        address: address.trim(),
        city,
        postal_code,
        country,
        website,
        cuisine_type,
      })
      .select('*')
      .maybeSingle();

    if (error || !restaurant) {
      throw new Error(`Failed to create restaurant: ${error?.message || 'Unknown error'}`);
    }

    await ensureOwnerMembership(supabase, restaurant.id, resolvedOwnerId, 'owner');
    const entitlement = await upsertEntitlement(supabase, restaurant.id, {
      access_until,
      notes,
      billing_method,
      plan,
      status,
    });

    return { restaurant, entitlement };
  });
}

async function createInvite({ restaurantId, email, role = 'owner', createdBy = null, expiresAt }) {
  const supabase = await getSupabaseAdmin();
  const { raw, hash } = generateInviteToken();
  const expiration = expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('restaurant_invites')
    .insert({
      restaurant_id: restaurantId,
      email,
      role,
      token_hash: hash,
      expires_at: expiration,
      created_by: createdBy,
    })
    .select('*')
    .maybeSingle();

  if (error || !data) {
    throw new Error(`Failed to create invite: ${error?.message || 'Unknown error'}`);
  }

  return { token: raw, invite: data };
}

async function redeemInvite({ token, userId, userEmail }) {
  if (!token) throw new Error('Missing invite token');
  const supabase = await getSupabaseAdmin();
  const tokenHash = hashToken(token);

  const { data: invite, error } = await supabase
    .from('restaurant_invites')
    .select('*')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (error) {
    throw new Error(`Invite lookup failed: ${error.message}`);
  }
  if (!invite) {
    const err = new Error('Invite not found');
    err.code = 'INVITE_NOT_FOUND';
    throw err;
  }

  if (invite.used_at) {
    const err = new Error('Invite already used');
    err.code = 'INVITE_USED';
    throw err;
  }

  if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
    const err = new Error('Invite expired');
    err.code = 'INVITE_EXPIRED';
    throw err;
  }

  if (invite.email && userEmail && invite.email.toLowerCase() !== userEmail.toLowerCase()) {
    const err = new Error('Invite email mismatch');
    err.code = 'INVITE_EMAIL_MISMATCH';
    throw err;
  }

  await ensureOwnerMembership(supabase, invite.restaurant_id, userId, invite.role);

  if (invite.role === 'owner') {
    const { error: ownerUpdateError } = await supabase
      .from('restaurants')
      .update({ owner_id: userId })
      .eq('id', invite.restaurant_id);

    if (ownerUpdateError) {
      logger.warn({ err: ownerUpdateError, restaurantId: invite.restaurant_id }, 'Owner update failed during invite redemption');
    }
  }

  const { error: markUsedError, data: updatedInvite } = await supabase
    .from('restaurant_invites')
    .update({ used_at: new Date().toISOString(), used_by: userId })
    .eq('id', invite.id)
    .select('*')
    .maybeSingle();

  if (markUsedError) {
    throw new Error(`Failed to mark invite used: ${markUsedError.message}`);
  }

  return { restaurantId: invite.restaurant_id, invite: updatedInvite };
}

async function getEntitlement(restaurantId) {
  const supabase = await getSupabaseAdmin();
  const { data, error } = await supabase
    .from('restaurant_entitlements')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch entitlement: ${error.message}`);
  }

  return data;
}

module.exports = {
  createRestaurantWithOwner,
  createInvite,
  redeemInvite,
  upsertEntitlement,
  getEntitlement,
};
