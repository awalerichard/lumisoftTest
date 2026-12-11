import { NextResponse } from 'next/server';

/**
 * GET /api/telnyx/config
 * Returns Telnyx configuration (non-sensitive data only)
 */
export async function GET() {
  return NextResponse.json({
    connectionId: process.env.TELNYX_CONNECTION_ID || null,
    phoneNumber: process.env.TELNYX_PHONE_NUMBER || null,
    isConfigured: Boolean(process.env.TELNYX_API_KEY || process.env.TELNYX_CONNECTION_ID),
  });
}