const { Router } = require('express');
const { requireAuth } = require('../middleware/require-auth');
const { redeemInvite } = require('../services/access-control-service');
const { logger } = require('../logger');

const router = Router();

router.post('/redeem', requireAuth, async (req, res) => {
  const { token } = req.body || {};
  const requestId = req.id || req.headers['x-request-id'];

  if (!token) {
    return res.status(400).json({ status: 'error', message: 'Token is required' });
  }

  try {
    const { restaurantId, invite } = await redeemInvite({
      token,
      userId: req.user.id,
      userEmail: req.user.email,
    });

    return res.json({ ok: true, restaurant_id: restaurantId, invite });
  } catch (err) {
    logger.warn({ err, requestId }, 'Invite redemption failed');
    const status = ['INVITE_NOT_FOUND', 'INVITE_EXPIRED', 'INVITE_USED', 'INVITE_EMAIL_MISMATCH'].includes(err.code)
      ? 400
      : 500;
    return res.status(status).json({ status: 'error', code: err.code, message: err.message });
  }
});

module.exports = router;
