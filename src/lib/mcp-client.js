import { getAccessToken } from './supabaseClient';

export async function getPrimaryRestaurant() {
  const token = await getAccessToken();
  const response = await fetch('/api/restaurant', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`Restaurant request failed (${response.status})`);
  }

  if (!payload || typeof payload !== 'object' || !payload.restaurant) {
    throw new Error('Restaurant response did not include a restaurant payload');
  }

  return { ...payload, source: 'local' };
}
