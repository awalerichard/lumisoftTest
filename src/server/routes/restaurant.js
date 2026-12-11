const { Router } = require('express');
const { requireAuth } = require('../middleware/require-auth');
const { resolveRestaurantContext, requireEntitlementActive } = require('../middleware/access-control');
const { getSupabaseAdmin } = require('../utils/supabase');
const { logger } = require('../logger');

const router = Router();

router.get('/restaurant', requireAuth, resolveRestaurantContext, requireEntitlementActive, async (req, res) => {
  const restaurantId = req.restaurantId;
  const requestId = req.id || req.headers['x-request-id'];

  try {
    const supabase = await getSupabaseAdmin();
    const { data: restaurant, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .maybeSingle();

    if (error) {
      logger.error({ err: error, restaurantId, requestId }, 'Failed to load restaurant');
      return res.status(500).json({ status: 'error', message: 'Failed to load restaurant' });
    }

    if (!restaurant) {
      return res.status(404).json({ status: 'error', message: 'Restaurant not found' });
    }

    return res.json({ ok: true, restaurant });
  } catch (err) {
    logger.error({ err, restaurantId, requestId }, 'Unexpected error loading restaurant');
    return res.status(500).json({ status: 'error', message: 'Failed to load restaurant' });
  }
});

module.exports = router;
