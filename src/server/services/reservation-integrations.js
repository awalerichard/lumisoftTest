import crypto from 'node:crypto';

const PROVIDER_CONFIG = {
  thefork: {
    name: 'TheFork',
    countries: ['IT', 'FR', 'BE'],
    baseUrl: 'https://api.thefork.com/v1',
    getHeaders: () => {
      const apiKey = process.env.THEFORK_API_KEY;
      const partnerId = process.env.THEFORK_PARTNER_ID;
      if (!apiKey || !partnerId) return null;
      return {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        'X-Partner-Id': partnerId,
      };
    },
    endpoints: {
      upsert: '/reservations',
      update: '/reservations',
      cancel: '/reservations/cancel',
      availability: '/availability',
    },
  },
  quandoo: {
    name: 'Quandoo',
    countries: ['DE'],
    baseUrl: 'https://api.quandoo.com/v1',
    getHeaders: () => {
      const apiKey = process.env.QUANDOO_API_KEY;
      if (!apiKey) return null;
      return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      };
    },
    endpoints: {
      upsert: '/partners/reservations',
      update: '/partners/reservations',
      cancel: '/partners/reservations/cancel',
      availability: '/partners/availability',
    },
  },
  tableonline: {
    name: 'TableOnline',
    countries: ['FI'],
    baseUrl: 'https://api.tableonline.fi/v2',
    getHeaders: () => {
      const apiKey = process.env.TABLEONLINE_API_KEY;
      const tenantId = process.env.TABLEONLINE_TENANT_ID;
      if (!apiKey || !tenantId) return null;
      return {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        'X-Tenant-Id': tenantId,
      };
    },
    endpoints: {
      upsert: '/bookings',
      update: '/bookings',
      cancel: '/bookings/cancel',
      availability: '/availability',
    },
  },
};

const COUNTRY_PROVIDER_MAP = Object.entries(PROVIDER_CONFIG).reduce((map, [key, config]) => {
  config.countries.forEach((countryCode) => {
    if (!map[countryCode]) {
      map[countryCode] = [];
    }
    map[countryCode].push(key);
  });
  return map;
}, {});

const hashValue = (value) => {
  if (!value) return undefined;
  return crypto.createHash('sha256').update(value).digest('hex');
};


const buildSanitizedPayload = (booking) => {
  if (!booking) return null;
  return {
    reservationId: booking.id,
    scheduledDate: booking.date instanceof Date ? booking.date.toISOString() : booking.date,
    time: booking.time,
    covers: booking.partySize,
    notes: booking.specialRequests,
    status: booking.status,
    source: booking.source,
    countryCode: booking.countryCode,
    locale: booking.locale,
    pii: {
      customerName: booking.customerName,
      // Hash the phone/email to avoid leaking raw PII when not strictly required.
      phoneHash: hashValue(booking.customerPhone),
      emailHash: hashValue(booking.customerEmail),
    },
  };
};

const callProvider = async (providerKey, action, payload) => {
  const config = PROVIDER_CONFIG[providerKey];
  if (!config) return { ok: false, reason: 'missing_config' };

  const headers = config.getHeaders?.();
  if (!headers) {
    console.warn(`[reservation-integrations] Skipping ${config.name}: credentials missing`);
    return { ok: false, reason: 'missing_credentials' };
  }

  const endpoint = config.endpoints?.[action];
  if (!endpoint) return { ok: false, reason: 'missing_endpoint' };

  const method = action === 'cancel' ? 'DELETE' : action === 'update' ? 'PUT' : 'POST';
  const body = action === 'cancel' ? JSON.stringify({ reservationId: payload?.reservationId }) : JSON.stringify(payload);

  try {
    const response = await fetch(`${config.baseUrl}${endpoint}`, {
      method,
      headers,
      body,
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error(`[reservation-integrations] ${config.name} responded with ${response.status}`);
      return { ok: false, reason: 'bad_response', status: response.status };
    }

    return { ok: true };
  } catch (error) {
    console.error(`[reservation-integrations] ${config.name} error`, error);
    return { ok: false, reason: 'network_error', error };
  }
};

export async function syncReservationWithPartners(booking, action = 'upsert') {
  if (!booking?.countryCode) return;

  const providerKeys = COUNTRY_PROVIDER_MAP[booking.countryCode];
  if (!providerKeys?.length) return;

  const payload = buildSanitizedPayload(booking);
  if (!payload) return;

  await Promise.all(
    providerKeys.map((providerKey) => callProvider(providerKey, action, payload))
  );
}

export async function fetchPartnerAvailability(countryCode, date, partySize) {
  const providerKeys = COUNTRY_PROVIDER_MAP[countryCode];
  if (!providerKeys?.length) return [];

  const availabilityPayload = {
    date: date instanceof Date ? date.toISOString().split('T')[0] : date,
    partySize,
  };

  const results = await Promise.all(
    providerKeys.map(async (providerKey) => {
      const config = PROVIDER_CONFIG[providerKey];
      const headers = config.getHeaders?.();
      if (!headers) return null;

      try {
        const response = await fetch(`${config.baseUrl}${config.endpoints.availability}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(availabilityPayload),
          cache: 'no-store',
        });

        if (!response.ok) {
          console.error(`[reservation-integrations] Availability error from ${config.name}`);
          return null;
        }

        const data = await response.json();
        return { provider: config.name, slots: data.slots || [] };
      } catch (error) {
        console.error(`[reservation-integrations] Availability fetch failed for ${config.name}`, error);
        return null;
      }
    })
  );

  return results.filter(Boolean);
}

export const reservationProvidersSummary = Object.entries(PROVIDER_CONFIG).map(([key, config]) => ({
  key,
  name: config.name,
  countries: config.countries,
}));
