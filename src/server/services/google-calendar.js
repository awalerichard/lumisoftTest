import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const googleClientId = process.env.GOOGLE_CALENDAR_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET;

const getAuthClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const getServiceClient = () => {
  if (!supabaseUrl || !supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const getUserFromAuthHeader = async (authHeader) => {
  const token = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) return null;

  const authClient = getAuthClient();
  if (!authClient) return null;

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data?.user) return null;

  return data.user;
};

const refreshAccessToken = async (refreshToken) => {
  if (!googleClientId || !googleClientSecret || !refreshToken) return null;

  const params = new URLSearchParams({
    client_id: googleClientId,
    client_secret: googleClientSecret,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GOOGLE_REFRESH_FAILED: ${text}`);
  }

  return response.json();
};

const buildEventPayload = (booking, restaurant) => {
  const date = booking.date instanceof Date ? booking.date : new Date(booking.date);
  const [hours, minutes] = String(booking.time || '19:00').split(':');
  const startDate = new Date(date);
  startDate.setHours(Number.parseInt(hours, 10), Number.parseInt(minutes || '0', 10), 0, 0);

  const durationMinutes = booking.durationMinutes || 120;
  const endDate = new Date(startDate);
  endDate.setMinutes(endDate.getMinutes() + durationMinutes);

  const restaurantName = restaurant?.name || 'Mesa Restaurant';
  const address = restaurant?.address || 'Restaurant';
  const phone = restaurant?.phone || '';
  const descriptionLines = [
    `Reservation for ${booking.customerName}`,
    `Party size: ${booking.partySize}`,
    phone ? `Contact: ${phone}` : null,
    booking.specialRequests ? `Notes: ${booking.specialRequests}` : null,
  ].filter(Boolean);

  const timeZone = restaurant?.timezone || process.env.RESTAURANT_TIMEZONE || 'UTC';

  return {
    summary: `${restaurantName} Reservation`,
    location: address,
    description: descriptionLines.join('\n'),
    start: {
      dateTime: startDate.toISOString(),
      timeZone,
    },
    end: {
      dateTime: endDate.toISOString(),
      timeZone,
    },
  };
};

const createCalendarEvent = async (accessToken, event) => {
  const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GOOGLE_EVENT_CREATE_FAILED: ${text}`);
  }

  return response.json();
};

const updateCalendarEvent = async (accessToken, eventId, event) => {
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GOOGLE_EVENT_UPDATE_FAILED: ${text}`);
  }

  return response.json();
};

const deleteCalendarEvent = async (accessToken, eventId) => {
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok && response.status !== 404) {
    const text = await response.text();
    throw new Error(`GOOGLE_EVENT_DELETE_FAILED: ${text}`);
  }

  return true;
};

const getIntegrationForUser = async (userId) => {
  const service = getServiceClient();
  if (!service) return { integration: null, service: null };

  const { data: integration, error } = await service
    .from('calendar_integrations')
    .select('id, access_token, refresh_token, expires_at')
    .eq('user_id', userId)
    .eq('provider', 'google')
    .maybeSingle();

  if (error) throw error;

  return { integration, service };
};

const ensureAccessToken = async (integration, service) => {
  if (!integration?.access_token) return null;

  let accessToken = integration.access_token;
  const expired = integration.expires_at ? new Date(integration.expires_at) <= new Date() : false;

  if (expired && integration.refresh_token) {
    const refreshed = await refreshAccessToken(integration.refresh_token);
    accessToken = refreshed.access_token;
    const expiresAt = new Date(Date.now() + (refreshed.expires_in || 0) * 1000).toISOString();

    await service
      .from('calendar_integrations')
      .update({
        access_token: accessToken,
        expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      })
      .eq('id', integration.id);
  }

  return accessToken || null;
};

export async function syncBookingToGoogleCalendar({ booking, restaurant, authHeader }) {
  try {
    if (!booking) return { ok: false, reason: 'missing_booking' };

    const user = await getUserFromAuthHeader(authHeader);
    if (!user) return { ok: false, reason: 'no_user' };

    const { integration, service } = await getIntegrationForUser(user.id);
    if (!service) return { ok: false, reason: 'missing_service' };
    if (!integration?.access_token) return { ok: false, reason: 'not_connected' };

    const accessToken = await ensureAccessToken(integration, service);
    if (!accessToken) return { ok: false, reason: 'missing_token' };

    const event = buildEventPayload(booking, restaurant);
    const created = await createCalendarEvent(accessToken, event);

    return { ok: true, eventId: created?.id || null };
  } catch (error) {
    console.error('[google-calendar] sync failed', error);
    return { ok: false, reason: 'error', error };
  }
}

export async function updateBookingInGoogleCalendar({ booking, restaurant, authHeader }) {
  try {
    if (!booking) return { ok: false, reason: 'missing_booking' };

    const user = await getUserFromAuthHeader(authHeader);
    if (!user) return { ok: false, reason: 'no_user' };

    const { integration, service } = await getIntegrationForUser(user.id);
    if (!service) return { ok: false, reason: 'missing_service' };
    if (!integration?.access_token) return { ok: false, reason: 'not_connected' };

    const accessToken = await ensureAccessToken(integration, service);
    if (!accessToken) return { ok: false, reason: 'missing_token' };

    const event = buildEventPayload(booking, restaurant);

    if (booking.googleEventId) {
      const updated = await updateCalendarEvent(accessToken, booking.googleEventId, event);
      return { ok: true, eventId: updated?.id || booking.googleEventId };
    }

    const created = await createCalendarEvent(accessToken, event);
    return { ok: true, eventId: created?.id || null };
  } catch (error) {
    console.error('[google-calendar] update failed', error);
    return { ok: false, reason: 'error', error };
  }
}

export async function cancelBookingInGoogleCalendar({ booking, authHeader }) {
  try {
    if (!booking?.googleEventId) return { ok: false, reason: 'no_event' };

    const user = await getUserFromAuthHeader(authHeader);
    if (!user) return { ok: false, reason: 'no_user' };

    const { integration, service } = await getIntegrationForUser(user.id);
    if (!service) return { ok: false, reason: 'missing_service' };
    if (!integration?.access_token) return { ok: false, reason: 'not_connected' };

    const accessToken = await ensureAccessToken(integration, service);
    if (!accessToken) return { ok: false, reason: 'missing_token' };

    await deleteCalendarEvent(accessToken, booking.googleEventId);
    return { ok: true };
  } catch (error) {
    console.error('[google-calendar] cancel failed', error);
    return { ok: false, reason: 'error', error };
  }
}
