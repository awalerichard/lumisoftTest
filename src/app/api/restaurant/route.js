import { NextResponse } from 'next/server';
import { authorizeDashboardRequest } from '../../../lib/server/dashboard-auth';

export async function GET(req) {
  const access = await authorizeDashboardRequest(req);
  if (access.response) return access.response;

  const { data: restaurant, error } = await access.service
    .from('restaurants')
    .select('id, owner_id, name, phone, email, timezone, address, city, postal_code, country, website, cuisine_type, created_at, updated_at')
    .eq('id', access.restaurantId)
    .maybeSingle();

  if (error || !restaurant) {
    return NextResponse.json(
      { code: 'RESTAURANT_NOT_FOUND', message: 'Restaurant not found' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    restaurant,
    membership: { role: access.role, status: 'active' },
  });
}
