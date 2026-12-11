import { NextResponse } from 'next/server';

/**
 * POST /api/telnyx/make-call
 * Outbound calling is disabled; Telnyx is inbound-only here.
 */
export async function POST() {
  return NextResponse.json(
    {
      message: 'Outbound calling is disabled. Telnyx is configured for inbound calls only.',
      provider: 'telnyx',
    },
    { status: 410 }
  );
}