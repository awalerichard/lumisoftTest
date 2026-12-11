const { getSupabaseAdmin } = require('../utils/supabase');
const { logger } = require('../logger');
const { config } = require('../config');

async function resolveRestaurantContext(req, res, next) {
  if (req.admin?.restaurantId) {
    req.restaurantId = req.admin.restaurantId;
    req.restaurantRole = req.admin.role || 'admin';
    return next();
  }

  const userId = req.user?.id;
  const requestId = req.id || req.headers['x-request-id'];

  if (!userId) {
    return res.status(401).json({ status: 'error', message: 'Unauthorized', code: 'UNAUTHENTICATED' });
  }

  try {
    const supabase = await getSupabaseAdmin();
    const { data: memberships, error } = await supabase
      .from('restaurant_members')
      .select('restaurant_id, role')
      .eq('user_id', userId)
      .order('restaurant_id');

    if (error) {
      logger.error({ err: error, requestId, userId }, 'Failed to load restaurant memberships');
      return res.status(500).json({ status: 'error', message: 'Failed to resolve restaurant context' });
    }

    if (!memberships || memberships.length === 0) {
      return res.status(403).json({ status: 'error', code: 'NO_RESTAURANT', message: 'No restaurant access assigned' });
    }

    if (memberships.length > 1) {
      logger.warn({ userId, count: memberships.length, requestId }, 'User has multiple restaurant memberships; picking first');
    }

    req.restaurantId = memberships[0].restaurant_id;
    req.restaurantRole = memberships[0].role;
    return next();
  } catch (err) {
    logger.error({ err, requestId, userId }, 'Unexpected error resolving restaurant context');
    return res.status(500).json({ status: 'error', message: 'Failed to resolve restaurant context' });
  }
}

async function requireEntitlementActive(req, res, next) {
  const restaurantId = req.restaurantId;
  const requestId = req.id || req.headers['x-request-id'];

  if (!restaurantId) {
    return res.status(400).json({ status: 'error', code: 'NO_RESTAURANT', message: 'Restaurant not resolved' });
  }

  try {
    const supabase = await getSupabaseAdmin();
    const { data: entitlement, error } = await supabase
      .from('restaurant_entitlements')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .maybeSingle();

    if (error) {
      logger.error({ err: error, restaurantId, requestId }, 'Failed to fetch entitlement');
      return res.status(500).json({ status: 'error', message: 'Failed to verify access' });
    }

    const now = new Date();
    const isExpired = entitlement?.access_until ? new Date(entitlement.access_until) < now : false;
    const isInactive = !entitlement || entitlement.status !== 'active' || isExpired;

    if (isInactive) {
      logger.info({ restaurantId, entitlement, requestId }, 'Entitlement inactive');
      return res.status(403).json({
        status: 'error',
        code: 'PAYWALL',
        message: 'Access inactive',
        entitlement: entitlement ? {
          plan: entitlement.plan,
          status: entitlement.status,
          access_until: entitlement.access_until,
          billing_method: entitlement.billing_method,
        } : null,
      });
    }

    req.entitlement = entitlement;
    return next();
  } catch (err) {
    logger.error({ err, restaurantId, requestId }, 'Unexpected error checking entitlement');
    return res.status(500).json({ status: 'error', message: 'Failed to verify access' });
  }
}

function requireAdminSecret(req, res, next) {
  const provided = req.headers['x-admin-secret'];
  const requestId = req.id || req.headers['x-request-id'];

  if (!config.admin.secret) {
    logger.warn({ requestId }, 'MCP_ADMIN_SECRET not configured; denying admin route');
    return res.status(401).json({ status: 'error', message: 'Admin secret not configured' });
  }

  if (provided !== config.admin.secret) {
    logger.warn({ requestId }, 'Invalid admin secret');
    return res.status(401).json({ status: 'error', message: 'Unauthorized' });
  }

  return next();
}

module.exports = {
  resolveRestaurantContext,
  requireEntitlementActive,
  requireAdminSecret,
};
