import { NextResponse } from 'next/server';
import { authorizeDashboardRequest } from '../../../../lib/server/dashboard-auth';

export async function GET(request) {
  const access = await authorizeDashboardRequest(request);
  if (access.response) return access.response;

  return NextResponse.json({
    ok: true,
    restaurantId: access.restaurantId,
    role: access.role,
    entitlement: access.entitlement,
  });
}
