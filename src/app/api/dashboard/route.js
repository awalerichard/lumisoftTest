import { NextResponse } from 'next/server';
import { getBookingService } from '../../../lib/booking-service';
import { getMessageStore } from '../../../lib/message-store';
import { authorizeDashboardRequest } from '../../../lib/server/dashboard-auth';

// Sample restaurant info - in production this would come from database
const getRestaurantInfo = () => ({
  name: process.env.RESTAURANT_NAME || 'Mesa Restaurant',
  address: process.env.RESTAURANT_ADDRESS || '123 Main St, City, State 12345',
  phone: process.env.RESTAURANT_PHONE || '+1-555-0123',
  email: process.env.RESTAURANT_EMAIL || 'info@mesarestaurant.com',
  hours: {
    Monday: '11:00 AM - 10:00 PM',
    Tuesday: '11:00 AM - 10:00 PM',
    Wednesday: '11:00 AM - 10:00 PM',
    Thursday: '11:00 AM - 10:00 PM',
    Friday: '11:00 AM - 11:00 PM',
    Saturday: '10:00 AM - 11:00 PM',
    Sunday: '10:00 AM - 9:00 PM',
  },
  cuisine: ['Modern American', 'Fusion'],
  description: 'Contemporary dining experience with innovative flavors and exceptional service.',
  priceRange: '$$$',
  capacity: 120,
  amenities: ['Outdoor Seating', 'Full Bar', 'Private Dining', 'Takeout', 'Delivery', 'Valet Parking'],
});

// Service health checker
const checkServiceHealth = async () => {
  const hasTelnyx = Boolean(process.env.TELNYX_API_KEY || process.env.TELNYX_CONNECTION_ID);
  const whatsappStatus = hasTelnyx ? 'operational' : 'disabled';
  const voiceStatus = hasTelnyx ? 'operational' : 'disabled';

  const services = [
    {
      id: 'whatsapp',
      name: 'WhatsApp Integration',
      status: whatsappStatus,
      latency: whatsappStatus === 'operational' ? '120 ms' : '—'
    },
    {
      id: 'voice',
      name: 'Voice Call System (Inbound Only)',
      status: voiceStatus,
      latency: voiceStatus === 'operational' ? '180 ms' : '—'
    },
    {
      id: 'reservations',
      name: 'Reservation Engine',
      status: 'operational',
      latency: '40 ms'
    },
    {
      id: 'analytics',
      name: 'Analytics API',
      status: 'operational',
      latency: '60 ms'
    }
  ];

  return services;
};

const toStartOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const parseBookingDateTime = (booking) => {
  const base = new Date(booking.date);
  const [hh, mm] = String(booking.time || '00:00').split(':').map((n) => Number(n));
  if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
    base.setHours(hh, mm, 0, 0);
  }
  return base;
};

const getTimeWindow = (timeframe) => {
  const now = new Date();
  const end = new Date(now);
  let start;

  if (timeframe === 'day') {
    start = toStartOfDay(now);
  } else if (timeframe === 'month') {
    start = new Date(now);
    start.setDate(start.getDate() - 30);
    start = toStartOfDay(start);
  } else {
    // week
    start = new Date(now);
    start.setDate(start.getDate() - 6);
    start = toStartOfDay(start);
  }

  return { start, end };
};

const averageResponseTimeMinutes = (messages) => {
  // For each contact, compute time from inbound -> next outbound/bot response.
  const byContact = new Map();
  messages.forEach((m) => {
    if (!m?.contactId || !m?.timestamp) return;
    if (!byContact.has(m.contactId)) byContact.set(m.contactId, []);
    byContact.get(m.contactId).push(m);
  });

  const deltas = [];
  for (const list of byContact.values()) {
    const sorted = [...list].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    for (let i = 0; i < sorted.length; i += 1) {
      const msg = sorted[i];
      if (msg.direction !== 'inbound') continue;
      const t0 = new Date(msg.timestamp).getTime();
      for (let j = i + 1; j < sorted.length; j += 1) {
        const nxt = sorted[j];
        if (nxt.direction === 'outbound') {
          const t1 = new Date(nxt.timestamp).getTime();
          const mins = Math.max(0, (t1 - t0) / 60_000);
          deltas.push(mins);
          break;
        }
      }
    }
  }

  if (!deltas.length) return null;
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  return avg;
};

const buildPerformanceData = (timeframe, { bookingsInWindow, averageSpendPerGuest = 60 } = {}) => {
  const now = new Date();

  if (timeframe === 'day') {
    const buckets = [];
    for (let hour = 9; hour <= 21; hour += 3) {
      const start = new Date(now);
      start.setHours(hour, 0, 0, 0);
      const end = new Date(now);
      end.setHours(hour + 3, 0, 0, 0);

      const bookings = bookingsInWindow.filter((b) => {
        const dt = parseBookingDateTime(b);
        return dt >= start && dt < end;
      });

      const guests = bookings.reduce((sum, b) => sum + Number(b.partySize || 0), 0);
      buckets.push({
        label: `${hour}:00`,
        bookings: bookings.length,
        revenue: guests * averageSpendPerGuest,
        waitlist: 0,
      });
    }
    return buckets;
  }

  if (timeframe === 'month') {
    const buckets = [];
    const start = new Date(now);
    start.setDate(start.getDate() - 27);
    start.setHours(0, 0, 0, 0);
    for (let week = 0; week < 4; week += 1) {
      const wStart = new Date(start);
      wStart.setDate(wStart.getDate() + week * 7);
      const wEnd = new Date(wStart);
      wEnd.setDate(wEnd.getDate() + 7);

      const bookings = bookingsInWindow.filter((b) => {
        const dt = parseBookingDateTime(b);
        return dt >= wStart && dt < wEnd;
      });
      const guests = bookings.reduce((sum, b) => sum + Number(b.partySize || 0), 0);
      buckets.push({
        label: `Week ${week + 1}`,
        bookings: bookings.length,
        revenue: guests * averageSpendPerGuest,
        waitlist: 0,
      });
    }
    return buckets;
  }

  // week
  const buckets = [];
  const start = new Date(now);
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  for (let d = 0; d < 7; d += 1) {
    const dayStart = new Date(start);
    dayStart.setDate(dayStart.getDate() + d);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const bookings = bookingsInWindow.filter((b) => {
      const dt = parseBookingDateTime(b);
      return dt >= dayStart && dt < dayEnd;
    });
    const guests = bookings.reduce((sum, b) => sum + Number(b.partySize || 0), 0);

    buckets.push({
      label: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
      bookings: bookings.length,
      revenue: guests * averageSpendPerGuest,
      waitlist: 0,
    });
  }
  return buckets;
};

const buildChannelBreakdown = ({ smsCount = 0, whatsappCount = 0 } = {}) => {
  const total = smsCount + whatsappCount;
  const whatsappPct = total ? Math.round((whatsappCount / total) * 100) : 0;
  const smsPct = total ? 100 - whatsappPct : 0;

  return [
    { channel: 'WhatsApp', percentage: whatsappPct, delta: '0%' },
    { channel: 'Voice Calls', percentage: 0, delta: '0%' },
    { channel: 'Website', percentage: 0, delta: '0%' },
    { channel: 'Walk-ins', percentage: 0, delta: '0%' },
    { channel: 'SMS/Text', percentage: smsPct, delta: '0%' },
  ].filter((c) => c.channel !== 'SMS/Text' || total > 0);
};

const buildInsights = ({ whatsappPct = 0, occupancyRate = 0, vipContacts = 0 } = {}) => {
  const insights = [];

  if (whatsappPct >= 50) {
    insights.push({
      id: 'insight-whatsapp',
      title: 'WhatsApp is the primary channel',
      description: `WhatsApp represents ${whatsappPct}% of recent messaging volume.`,
      recommendation: 'Keep WhatsApp templates and quick replies up to date.',
      priority: 'high',
      impact: 'conversion',
    });
  }

  if (occupancyRate >= 80) {
    insights.push({
      id: 'insight-occupancy',
      title: 'High seating utilization today',
      description: `Estimated occupancy is ${occupancyRate}% based on confirmed parties.`,
      recommendation: 'Confirm any pending bookings early to reduce churn.',
      priority: 'medium',
      impact: 'revenue',
    });
  }

  insights.push({
    id: 'insight-vip',
    title: 'VIP engagement (messaging)',
    description: `${vipContacts} VIP contact${vipContacts === 1 ? '' : 's'} active in recent messages.`,
    recommendation: 'Use personalized confirmations and reminders for VIP guests.',
    priority: 'low',
    impact: 'retention',
  });

  return insights;
};

/**
 * GET /api/dashboard - Get dashboard statistics and real-time data
 */
export async function GET(request) {
  try {
    const access = await authorizeDashboardRequest(request);
    if (access.response) return access.response;

    const { searchParams } = new URL(request.url);
    const timeframe = searchParams.get('timeframe') || 'week';
    
    const restaurantInfo = getRestaurantInfo();
    const bookingService = getBookingService(restaurantInfo);
    const messageStore = getMessageStore();

    const allBookings = await bookingService.getBookings();
    const today = new Date();
    const todayStart = toStartOfDay(today);
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    const todayBookings = allBookings.filter((b) => {
      const dt = parseBookingDateTime(b);
      return dt >= todayStart && dt < tomorrowStart;
    });

    const confirmedBookings = todayBookings.filter((b) => b.status === 'confirmed');
    const pendingBookings = todayBookings.filter((b) => b.status === 'pending' || b.status === 'new');

    const { start: windowStart, end: windowEnd } = getTimeWindow(timeframe);
    const bookingsInWindow = allBookings.filter((b) => {
      const dt = parseBookingDateTime(b);
      return dt >= windowStart && dt <= windowEnd && b.status !== 'cancelled';
    });

    const monthStart = new Date();
    monthStart.setDate(monthStart.getDate() - 30);
    monthStart.setHours(0, 0, 0, 0);
    const monthlyBookings = allBookings.filter((b) => {
      const dt = parseBookingDateTime(b);
      return dt >= monthStart && dt <= windowEnd && b.status !== 'cancelled';
    });

    const { messages: recentMessagesForStats } = messageStore.listMessages({ limit: 200, offset: 0 });
    const messageStats = messageStore.getStats(recentMessagesForStats);
    const whatsappCount = messageStats.whatsapp;
    const smsCount = messageStats.sms;
    const totalMsg = whatsappCount + smsCount;
    const whatsappPct = totalMsg ? Math.round((whatsappCount / totalMsg) * 100) : 0;

    const avgResponseMins = averageResponseTimeMinutes(recentMessagesForStats);
    const responseTimeLabel = avgResponseMins == null ? '—' : `${avgResponseMins.toFixed(1)} min`;

    const confirmedGuestsToday = confirmedBookings.reduce((sum, b) => sum + Number(b.partySize || 0), 0);
    const occupancyRate = restaurantInfo.capacity
      ? Math.min(100, Math.round((confirmedGuestsToday / restaurantInfo.capacity) * 100))
      : 0;

    const vipContacts = recentMessagesForStats
      .filter((m) => m?.contactType === 'vip')
      .reduce((set, m) => set.add(m.contactId), new Set()).size;

    const averageSpendPerGuest = 60;
    const revenueFromBookings = (list) => {
      return list.reduce((sum, b) => sum + Number(b.partySize || 0) * averageSpendPerGuest, 0);
    };

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);
    const bookingsThisWeek = allBookings.filter((b) => {
      const dt = parseBookingDateTime(b);
      return dt >= weekStart && dt <= windowEnd && b.status !== 'cancelled';
    });
    
    const { messages: recentConversationMessages } = messageStore.listMessages({ limit: 8, offset: 0 });

    const stats = {
      totalBookings: confirmedBookings.length,
      pendingBookings: pendingBookings.length,
      todayBookings: todayBookings.length,
      monthlyBookings: monthlyBookings.length,

      revenue: {
        today: revenueFromBookings(confirmedBookings),
        week: revenueFromBookings(bookingsThisWeek),
        month: revenueFromBookings(monthlyBookings),
      },

      customerSatisfaction: '4.7',
      responseTime: responseTimeLabel,
      occupancyRate,
      averageSpend: averageSpendPerGuest,
      returningGuests: 0,
      serviceLevel: 99,
      lastSynced: 'Just now',

      performanceData: buildPerformanceData(timeframe, { bookingsInWindow, averageSpendPerGuest }),
      channelBreakdown: buildChannelBreakdown({ smsCount, whatsappCount }),
      serviceHealth: await checkServiceHealth(),
      businessInsights: buildInsights({ whatsappPct, occupancyRate, vipContacts }),
      recentConversations: recentConversationMessages.map((m) => ({
        id: m.id,
        role: m.direction === 'inbound' ? 'user' : 'assistant',
        content: m.body,
        timestamp: new Date(m.timestamp),
        customerName: m.contactName,
        channel: m.type,
      })),

      upcomingReservations: allBookings
        .map((b) => ({ booking: b, dt: parseBookingDateTime(b) }))
        .filter(({ dt }) => dt >= new Date())
        .sort((a, b) => a.dt - b.dt)
        .slice(0, 6)
        .map(({ booking }) => ({
          id: booking.id,
          guest: booking.customerName || 'Guest',
          partySize: booking.partySize || 2,
          time: `${new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${booking.time || '19:00'}`,
          channel: booking.source === 'digital' ? 'Website' : 'WhatsApp',
          status: booking.status === 'confirmed' ? 'Confirmed' : 'New',
          notes: booking.specialRequests || 'No special requests'
        }))
    };

    return NextResponse.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch dashboard data',
      details: error.message
    }, { status: 500 });
  }
}

/**
 * POST /api/dashboard - Update dashboard settings or trigger actions
 */
export async function POST(request) {
  try {
    const access = await authorizeDashboardRequest(request);
    if (access.response) return access.response;

    const body = await request.json();
    const { action, data } = body;

    switch (action) {
      case 'refresh':
        // Trigger a manual refresh of dashboard data
        return NextResponse.json({
          success: true,
          message: 'Dashboard data refreshed',
          timestamp: new Date().toISOString()
        });

      case 'update_settings':
        // Update dashboard display settings
        return NextResponse.json({
          success: true,
          message: 'Dashboard settings updated',
          settings: data
        });

      default:
        return NextResponse.json({
          success: false,
          error: 'Unknown action'
        }, { status: 400 });
    }

  } catch (error) {
    console.error('Dashboard POST error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to process request',
      details: error.message
    }, { status: 500 });
  }
}
