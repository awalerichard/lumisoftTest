const { Router } = require('express');
const { getPrimaryRestaurant } = require('../services/restaurant-service');
const { logger } = require('../logger');
const { requireAuth } = require('../middleware/require-auth');
const { resolveRestaurantContext, requireEntitlementActive } = require('../middleware/access-control');

const router = Router();

router.get('/primary', async (req, res) => {
  try {
    const { restaurant, source } = await getPrimaryRestaurant();

    if (!restaurant) {
      return res.status(404).json({ status: 'error', message: 'Restaurant not found' });
    }

    return res.json({ restaurant, source });
  } catch (error) {
    logger.error({ err: error }, 'Failed to fetch primary restaurant');
    return res.status(500).json({ status: 'error', message: 'Failed to load restaurant' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  return res.status(403).json({ status: 'error', message: 'Restaurant creation is admin-only during beta' });
});

router.get('/context', requireAuth, resolveRestaurantContext, requireEntitlementActive, (req, res) => {
  return res.json({
    ok: true,
    restaurant_id: req.restaurantId,
    role: req.restaurantRole,
    entitlement: req.entitlement,
  });
});

module.exports = router;
