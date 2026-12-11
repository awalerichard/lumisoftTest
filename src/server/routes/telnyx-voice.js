const { Router } = require('express');
const asyncHandler = require('express-async-handler');
const { verifyTelnyxRequest } = require('../middleware/verify-telnyx-request');
const { logger } = require('../logger');
const { getPrimaryRestaurant } = require('../services/restaurant-service');

const router = Router();

const profileCache = new Map();
const PROFILE_TTL_MS = 30 * 60 * 1000;

const maskPhone = (value) => {
  if (!value) return null;
  const digits = String(value).replace(/\D/g, '');
  if (digits.length <= 4) return '***';
  return `***${digits.slice(-4)}`;
};

const getLocalDate = (timezone, date) => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
};

const getCachedProfile = async (cacheKey) => {
  const entry = profileCache.get(cacheKey);
  if (entry && Date.now() < entry.expiresAt) return entry.data;
  profileCache.delete(cacheKey);
  const { restaurant } = await getPrimaryRestaurant();
  profileCache.set(cacheKey, { data: restaurant, expiresAt: Date.now() + PROFILE_TTL_MS });
  return restaurant;
};

router.post(
  '/voice',
  verifyTelnyxRequest,
  asyncHandler(async (req, res) => {
    const { data, event_type: eventType, event } = req.body || {};
    logger.info({ eventType: eventType || event, callId: data?.payload?.call_control_id }, 'Received Telnyx voice webhook');

    // Telnyx call-control webhooks are acknowledged with 200.
    return res.status(200).json({ received: true });
  }),
);

router.post(
  '/voice/status',
  verifyTelnyxRequest,
  asyncHandler(async (req, res) => {
    logger.info({ body: req.body }, 'Telnyx voice status callback received');
    return res.status(200).json({ status: 'ok' });
  }),
);

router.post(
  '/dynamic-variables',
  verifyTelnyxRequest,
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const data = payload.data || {};
    const variables = data.payload || data.variables || payload.payload || {};
    const assistantId = variables.assistant_id || data.assistant_id || payload.assistant_id || null;
    const agentTarget = variables.telnyx_agent_target || data.telnyx_agent_target || payload.telnyx_agent_target || null;
    const endUserTarget = variables.telnyx_end_user_target || data.telnyx_end_user_target || payload.telnyx_end_user_target || null;
    const callControlId = variables.call_control_id || data.call_control_id || payload.call_control_id || null;
    const anchor = payload.occurred_at ? new Date(payload.occurred_at) : new Date();

    const cacheKey = assistantId || agentTarget || 'default';
    const restaurant = await getCachedProfile(cacheKey);
    const timezone = restaurant.timezone || process.env.RESTAURANT_TIMEZONE || 'UTC';
    const defaultLanguage = restaurant.default_language || process.env.RESTAURANT_DEFAULT_LANGUAGE || 'en';

    const todayLocal = getLocalDate(timezone, anchor);
    const tomorrowLocal = getLocalDate(timezone, new Date(anchor.getTime() + 24 * 60 * 60 * 1000));

    logger.info({
      assistant_id: assistantId,
      call_control_id: callControlId,
      agent_target: agentTarget,
      caller_last4: maskPhone(endUserTarget),
      restaurant_timezone: timezone,
      today_local_date: todayLocal,
      tomorrow_local_date: tomorrowLocal,
      call_anchor_utc_iso: anchor.toISOString(),
    }, 'Telnyx dynamic variables resolved');

    return res.status(200).json({
      dynamic_variables: {
        restaurant_name: restaurant.name,
        restaurant_timezone: timezone,
        restaurant_default_language: String(defaultLanguage).toUpperCase(),
        today_local_date: todayLocal,
        tomorrow_local_date: tomorrowLocal,
        caller_number: endUserTarget || null,
      },
    });
  }),
);

module.exports = router;
