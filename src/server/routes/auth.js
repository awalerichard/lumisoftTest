const { Router } = require('express');
const { requireAuth } = require('../middleware/require-auth');
const { resolveRestaurantContext, requireEntitlementActive } = require('../middleware/access-control');

const router = Router();

router.get('/me', requireAuth, resolveRestaurantContext, requireEntitlementActive, (req, res) => {
  return res.json({
    ok: true,
    user: req.user,
    restaurantId: req.restaurantId,
  });
});

module.exports = router;
