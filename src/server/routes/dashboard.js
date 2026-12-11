const { Router } = require('express');
const { requireAuth } = require('../middleware/require-auth');
const { resolveRestaurantContext, requireEntitlementActive } = require('../middleware/access-control');
const { getSupabaseAdmin } = require('../utils/supabase');
const { logger } = require('../logger');

const router = Router();

function buildTimeSeries(timeframe) {
  const series = [];
  const now = new Date();
  const points = timeframe === 'day' ? 24 : timeframe === 'month' ? 30 : 7;
  const stepMs = timeframe === 'day' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

  for (let i = points - 1; i >= 0; i -= 1) {
    const pointDate = new Date(now.getTime() - i * stepMs);
    const label = timeframe === 'day'
      ? `${String(pointDate.getHours()).padStart(2, '0')}:00`
      : pointDate.toISOString().slice(5, 10);

    series.push({
      time: label,
      inboundCalls: 0,
      outboundCalls: 0,
      inboundTexts: 0,
      outboundTexts: 0,
      whatsappMessages: 0,
      bookings: 0
    });
  }

  return series;
}

router.get('/', requireAuth, resolveRestaurantContext, requireEntitlementActive, async (req, res) => {
  const timeframe = req.query?.timeframe || 'week';
  const timeSeries = buildTimeSeries(timeframe);

  return res.json({
    data: {
      totalBookings: 0,
      pendingBookings: 0,
      revenue: { month: 0 },
      averageSpend: 0,
      returningGuests: 0,
      occupancyRate: 0,
      customerSatisfaction: 0,
      responseTime: 0,
      performanceData: timeSeries.map((point) => ({
        time: point.time,
        bookings: point.bookings,
        revenue: 0,
        waitlist: 0
      })),
      upcomingReservations: [],
      todayBookings: 0,
      channelBreakdown: [],
      recentConversations: [],
      serviceHealth: [],
      serviceLevel: 0,
      businessInsights: []
    },
    timestamp: new Date().toISOString()
  });
});

router.get('/metrics', requireAuth, resolveRestaurantContext, requireEntitlementActive, async (req, res) => {
  const timeframe = req.query?.timeframe || 'week';
  const timeSeries = buildTimeSeries(timeframe);

  return res.json({
    data: {
      metrics: {
        totalInteractions: 0,
        calls: { inbound: 0, outbound: 0, averageDuration: 0, totalDuration: 0 },
        texts: { inbound: 0, outbound: 0, averageResponseTime: 0, automated: 0, manual: 0 },
        whatsapp: { inbound: 0, outbound: 0, averageResponseTime: 0, conversationsStarted: 0, botMessages: 0, clientMessages: 0 },
        bookings: { total: 0, confirmed: 0, cancelled: 0, noShow: 0, viaWhatsApp: 0, viaCalls: 0, viaSMS: 0 },
        conversions: { callsToBookings: 0, whatsappToBookings: 0, smsToBookings: 0 }
      },
      timeSeries,
      channelComparison: [
        { channel: 'Voice Calls', messages: 0, bookings: 0 },
        { channel: 'WhatsApp', messages: 0, bookings: 0 },
        { channel: 'SMS/Text', messages: 0, bookings: 0 }
      ],
      compliance: {
        complianceLevel: 'full',
        privacyNotice: 'No personal data is shown in this dashboard without authorization.',
        dataRetentionDays: 30,
        anonymizationEnabled: true,
        lastAudit: new Date().toISOString()
      }
    }
  });
});

router.get('/summary', requireAuth, resolveRestaurantContext, requireEntitlementActive, async (req, res) => {
  const restaurantId = req.restaurantId;
  const requestId = req.id || req.headers['x-request-id'];

  try {
    const supabase = await getSupabaseAdmin();
    const [restaurantResult, reservationsResult, eventsResult] = await Promise.all([
      supabase.from('restaurants').select('*').eq('id', restaurantId).maybeSingle(),
      supabase
        .from('reservations')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('start_time', { ascending: false })
        .limit(10),
      supabase
        .from('reservation_events')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    if (restaurantResult.error || reservationsResult.error || eventsResult.error) {
      logger.error({
        restaurantId,
        requestId,
        restaurantError: restaurantResult.error,
        reservationsError: reservationsResult.error,
        eventsError: eventsResult.error,
      }, 'Failed to load dashboard summary');
      return res.status(500).json({ status: 'error', message: 'Failed to load dashboard summary' });
    }

    if (!restaurantResult.data) {
      return res.status(404).json({ status: 'error', message: 'Restaurant not found' });
    }

    return res.json({
      ok: true,
      restaurant: restaurantResult.data,
      reservations: reservationsResult.data || [],
      reservation_events: eventsResult.data || [],
    });
  } catch (err) {
    logger.error({ err, restaurantId, requestId }, 'Unexpected error loading dashboard summary');
    return res.status(500).json({ status: 'error', message: 'Failed to load dashboard summary' });
  }
});

module.exports = router;
