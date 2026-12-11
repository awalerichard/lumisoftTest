import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { authorizeDashboardRequest } from '../../../../lib/server/dashboard-auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const safeCompare = (input = '', expected = '') => {
  const inputBuffer = Buffer.from(String(input));
  const expectedBuffer = Buffer.from(String(expected));
  if (inputBuffer.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(inputBuffer, expectedBuffer);
};

const hashPasscode = (passcode, salt) =>
  crypto.pbkdf2Sync(String(passcode), String(salt), 120000, 32, 'sha256').toString('base64');

export async function POST(req) {
  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json(
      { message: 'Server configuration error' },
      { status: 500 }
    );
  }

  const access = await authorizeDashboardRequest(req);
  if (access.response) return access.response;
  const restaurantId = access.restaurantId;

  const body = await req.json().catch(() => ({}));
  const { passcode } = body;

  if (!passcode) {
    return NextResponse.json(
      { message: 'Passcode is required' },
      { status: 400 }
    );
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: settingsData } = await supabase
      .from('restaurant_settings')
      .select('settings')
      .eq('restaurant_id', restaurantId)
      .maybeSingle();

    const settings = settingsData?.settings || {};
    const adminAuth = settings.adminAuth || settings.dashboardAuth || null;

    let passcodeValid = false;

    if (adminAuth?.passcodeHash && adminAuth?.passcodeSalt) {
      const candidateHash = hashPasscode(passcode, adminAuth.passcodeSalt);
      passcodeValid = safeCompare(candidateHash, adminAuth.passcodeHash);
    } else if (
      process.env.ADMIN_DASHBOARD_PASSCODE
      && String(process.env.ADMIN_DASHBOARD_RESTAURANT_ID) === String(restaurantId)
    ) {
      // Fallback for development only
      passcodeValid = safeCompare(passcode, process.env.ADMIN_DASHBOARD_PASSCODE);
    }

    if (!passcodeValid) {
      return NextResponse.json(
        { message: 'Invalid passcode' },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Passcode verification error:', error);
    return NextResponse.json(
      { message: 'Verification failed' },
      { status: 500 }
    );
  }
}
