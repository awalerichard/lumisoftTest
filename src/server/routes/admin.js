const { Router } = require('express');
const { requireAdminSecret } = require('../middleware/access-control');
const { createRestaurantWithOwner, createInvite } = require('../services/access-control-service');
const { logger } = require('../logger');
const { config } = require('../config');

const router = Router();

const getFrontendBase = () => {
  if (process.env.FRONTEND_ORIGIN && process.env.FRONTEND_ORIGIN !== '*') return process.env.FRONTEND_ORIGIN;
  if (config.cors.origin && config.cors.origin !== '*') return config.cors.origin;
  return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
};

router.post('/restaurants', requireAdminSecret, async (req, res) => {
  try {
    const {
      owner_id,
      owner_user_id,
      owner_email,
      name,
      phone,
      email,
      timezone,
      address,
      city,
      postal_code,
      country,
      website,
      cuisine_type,
      access_until,
      notes,
      billing_method,
      plan,
      status,
    } = req.body || {};
    const ownerId = owner_id || owner_user_id;

    if (!ownerId && !owner_email) {
      return res.status(400).json({ status: 'error', message: 'owner_id or owner_email is required' });
    }

    const { restaurant, entitlement } = await createRestaurantWithOwner({
      ownerUserId: ownerId,
      ownerEmail: owner_email,
      name,
      phone,
      email,
      timezone,
      address,
      city,
      postal_code,
      country,
      website,
      cuisine_type,
      access_until,
      notes,
      billing_method,
      plan,
      status,
    });

    return res.json({ ok: true, restaurant, entitlement });
  } catch (err) {
    logger.error({ err }, 'Failed to create restaurant via admin');
    return res.status(500).json({ status: 'error', message: err.message || 'Failed to create restaurant' });
  }
});

router.post('/restaurants/:id/invite', requireAdminSecret, async (req, res) => {
  try {
    const restaurantId = req.params.id;
    const { email, role = 'owner', expires_at } = req.body || {};

    if (!restaurantId) {
      return res.status(400).json({ status: 'error', message: 'restaurant_id is required' });
    }

    const { token, invite } = await createInvite({
      restaurantId,
      email,
      role,
      expiresAt: expires_at,
    });

    const inviteBase = getFrontendBase();
    const inviteUrl = `${inviteBase.replace(/\/$/, '')}/invite/${token}`;

    return res.json({ ok: true, invite, token, inviteUrl });
  } catch (err) {
    logger.error({ err }, 'Failed to create invite via admin');
    return res.status(500).json({ status: 'error', message: err.message || 'Failed to create invite' });
  }
});

module.exports = router;
