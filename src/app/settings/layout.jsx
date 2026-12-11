import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import crypto from 'crypto';
import adminSession from '../../server/utils/admin-session';

const ROLE_COOKIE_NAME = 'mesa_role';
const roleCookieSecret = process.env.SETTINGS_ROLE_SECRET || process.env.ADMIN_SESSION_SECRET;

const getCookieValue = (cookieHeader, name) => {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
};

const safeEqual = (left, right) => {
  const leftBuffer = Buffer.from(left || '');
  const rightBuffer = Buffer.from(right || '');
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
};

const resolveRoleFromCookie = (cookieHeader) => {
  if (!roleCookieSecret) return { role: null, reason: 'missing-secret' };
  const raw = getCookieValue(cookieHeader, ROLE_COOKIE_NAME);
  if (!raw) return { role: null, reason: 'cookie-missing' };

  const [role, restaurantId, expiresAt, signature] = raw.split('|');
  if (!role || !expiresAt || !signature) return { role: null, reason: 'cookie-malformed' };

  const payload = `${role}|${restaurantId || ''}|${expiresAt}`;
  const expectedSignature = crypto
    .createHmac('sha256', roleCookieSecret)
    .update(payload)
    .digest('hex');

  if (!safeEqual(signature, expectedSignature)) {
    return { role: null, reason: 'cookie-invalid-signature' };
  }

  const expiresAtMs = Number(expiresAt);
  if (!Number.isFinite(expiresAtMs) || Date.now() > expiresAtMs) {
    return { role: null, reason: 'cookie-expired' };
  }

  return { role: role.toLowerCase(), reason: null };
};

export default function SettingsLayout({ children }) {
  const cookieHeader = headers().get('cookie') || '';

  const { session } = adminSession?.getAdminSession
    ? adminSession.getAdminSession({ headers: { cookie: cookieHeader } })
    : { session: null };

  const adminRole = session?.role?.toLowerCase();
  if (adminRole === 'owner' || adminRole === 'admin') {
    return children;
  }

  const roleResult = resolveRoleFromCookie(cookieHeader);
  if (roleResult.role === 'owner' || roleResult.role === 'admin') {
    return children;
  }

  console.warn('[SettingsGate] access denied', {
    adminRole: adminRole || null,
    role: roleResult.role || null,
    reason: roleResult.reason || 'unknown',
  });

  redirect('/access-denied/settings');
}
