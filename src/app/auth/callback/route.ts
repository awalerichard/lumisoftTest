import { NextResponse, type NextRequest } from 'next/server';
import { createClient, type EmailOtpType, type Session } from '@supabase/supabase-js';

const SUPPORTED_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

const destinationFor = (type: string | null) =>
  type === 'recovery' ? '/reset-password' : '/auth/complete';

const errorRedirect = (request: NextRequest, code = 'auth_callback_failed') => {
  const url = new URL('/login', request.url);
  url.searchParams.set('error', code);
  return NextResponse.redirect(url);
};

const redirectWithSession = (
  request: NextRequest,
  session: Session,
  type: string | null,
) => {
  const url = new URL(destinationFor(type), request.url);

  // Fragments are not sent to servers or included in HTTP logs. The existing
  // browser Supabase client consumes these tokens and persists the session.
  url.hash = new URLSearchParams({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    token_type: session.token_type || 'bearer',
    expires_in: String(session.expires_in || 3600),
    type: type || 'email',
  }).toString();

  return NextResponse.redirect(url);
};

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const error = url.searchParams.get('error');
  const errorCode = url.searchParams.get('error_code');

  if (error || errorCode) {
    return errorRedirect(request, errorCode || 'auth_callback_failed');
  }

  const type = url.searchParams.get('type');
  const tokenHash = url.searchParams.get('token_hash');
  const code = url.searchParams.get('code');
  const accessToken = url.searchParams.get('access_token');
  const refreshToken = url.searchParams.get('refresh_token');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return errorRedirect(request, 'auth_not_configured');
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // token_hash links can be verified fully on the server because they do not
  // depend on browser-local PKCE state.
  if (tokenHash && type && SUPPORTED_OTP_TYPES.has(type as EmailOtpType)) {
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as EmailOtpType,
    });

    if (verifyError || !data.session) {
      return errorRedirect(request, 'invalid_or_expired_link');
    }

    return redirectWithSession(request, data.session, type);
  }

  // PKCE's code_verifier is stored by the existing browser Supabase client,
  // so the code must be exchanged by /auth/complete in that same browser.
  if (code) {
    const completeUrl = new URL('/auth/complete', request.url);
    completeUrl.searchParams.set('code', code);
    if (type) completeUrl.searchParams.set('type', type);
    return NextResponse.redirect(completeUrl);
  }

  // Support query-token links while moving the credentials into a fragment.
  if (accessToken && refreshToken) {
    const completeUrl = new URL(destinationFor(type), request.url);
    completeUrl.hash = new URLSearchParams({
      access_token: accessToken,
      refresh_token: refreshToken,
      type: type || 'email',
    }).toString();
    return NextResponse.redirect(completeUrl);
  }

  // Supabase implicit links put credentials and `type` in the URL fragment.
  // Browsers do not send fragments to this handler. Redirecting without a new
  // fragment preserves the original one for /auth/complete to consume.
  return NextResponse.redirect(new URL('/auth/complete', request.url));
}
