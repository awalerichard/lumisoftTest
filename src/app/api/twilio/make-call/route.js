import { NextResponse } from 'next/server';

/**
 * POST /api/twilio/make-call
 * Intentionally disabled - outbound dialing is no longer supported
 */
export async function POST() {
  return NextResponse.json(
    {
      error: 'Outbound calling is disabled. The agent only handles inbound calls.',
    },
    { status: 410 }
  );
}
