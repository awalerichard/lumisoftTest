const crypto = require('crypto');
const { Router } = require('express');
const { config } = require('../config');
const { getSupabaseAdmin } = require('../utils/supabase');
const { createAdminSession, clearSessionCookie } = require('../utils/admin-session');
const { requireAdminSession, requireAdminOrigin } = require('../middleware/admin-session');

const router = Router();

const safeCompare = (input = '', expected = '') => {
  const inputBuffer = Buffer.from(String(input));
  const expectedBuffer = Buffer.from(String(expected));
  if (inputBuffer.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(inputBuffer, expectedBuffer);
};

const isRestaurantId = (value) => /^\d+$/.test(String(value || ''));

const resolveRestaurant = async ({ restaurantId, restaurantSlug, restaurant }) => {
  const identifier = restaurantId || restaurantSlug || restaurant;
  if (!identifier) return null;

  const supabase = await getSupabaseAdmin();
  const query = supabase.from('restaurants').select('id, name');

  if (restaurantId || (restaurant && isRestaurantId(restaurant))) {
    const id = restaurantId || restaurant;
    const { data, error } = await query.eq('id', id).maybeSingle();
    if (error) throw new Error('Failed to resolve restaurant');
    return data || null;
  }

  // The current schema has no restaurant slug. Pass the bigint restaurant ID.
  return null;
};

const getAdminAuthConfig = async (restaurantId) => {
  const supabase = await getSupabaseAdmin();
  const { data, error } = await supabase
    .from('restaurant_settings')
    .select('settings')
    .eq('restaurant_id', restaurantId)
    .maybeSingle();

  if (error) return null;
  const settings = data?.settings || {};
  // Expected shape in restaurant_settings.settings:
  // adminAuth: { passcodeHash: '<base64>', passcodeSalt: '<random>' }
  return settings.adminAuth || settings.dashboardAuth || null;
};

const hashPasscode = (passcode, salt) =>
  crypto.pbkdf2Sync(String(passcode), String(salt), 120000, 32, 'sha256').toString('base64');

/**
 * Admin session endpoints
 * Manual test checklist:
 * - POST /api/admin/login with valid passcode sets cookie, session is returned on GET /api/admin/session
 * - Reload dashboard tab: session persists until TTL, refreshes on activity
 * - POST /api/admin/logout clears cookie and session endpoint returns 401
 */
router.post('/login', requireAdminOrigin, async (req, res) => {
  try {
    const { passcode, restaurantId, restaurantSlug, restaurant } = req.body || {};

    if (!config.adminSession.secret) {
      return res.status(500).json({ status: 'error', message: 'Admin session secret not configured' });
    }

    if (!passcode) {
      return res.status(400).json({ status: 'error', message: 'Passcode is required' });
    }

    const restaurantRecord = await resolveRestaurant({ restaurantId, restaurantSlug, restaurant });
    if (!restaurantRecord?.id) {
      return res.status(404).json({ status: 'error', message: 'Restaurant not found' });
    }

    const adminAuth = await getAdminAuthConfig(restaurantRecord.id);

    let passcodeValid = false;

    if (adminAuth?.passcodeHash && adminAuth?.passcodeSalt) {
      const candidateHash = hashPasscode(passcode, adminAuth.passcodeSalt);
      passcodeValid = safeCompare(candidateHash, adminAuth.passcodeHash);
    } else if (config.adminSession.passcode && String(config.adminSession.restaurantId) === String(restaurantRecord.id)) {
      // Optional single-tenant fallback (dev only). Requires explicit restaurant binding.
      passcodeValid = safeCompare(passcode, config.adminSession.passcode);
    }

    if (!passcodeValid) {
      return res.status(401).json({ status: 'error', message: 'Invalid passcode' });
    }

    const claims = createAdminSession(res, { role: 'worker', restaurantId: restaurantRecord.id });

    return res.json({
      ok: true,
      role: 'worker',
      restaurantId: restaurantRecord.id,
      expiresAt: new Date(claims.exp * 1000).toISOString(),
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: 'Failed to create admin session' });
  }
});

router.get('/session', requireAdminSession, (req, res) => {
  return res.json({
    ok: true,
    role: req.admin.role,
    restaurantId: req.admin.restaurantId,
    expiresAt: new Date(req.admin.expiresAt).toISOString(),
  });
});

router.post('/logout', requireAdminOrigin, (req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
});

module.exports = router;
