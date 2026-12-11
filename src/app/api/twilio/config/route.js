import { NextResponse } from 'next/server';

/**
 * GET /api/twilio/config
 * Returns Twilio configuration (non-sensitive data only)
 */
export async function GET() {
  return NextResponse.json({
    accountSid: process.env.TWILIO_ACCOUNT_SID || null,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER || null,
    isConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
  });
}
