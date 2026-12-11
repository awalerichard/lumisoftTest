const jwt = require('jsonwebtoken');
const cookie = require('cookie');
const { config } = require('../config');

const DEFAULT_COOKIE_NAME = 'mesa_admin_session';

const getCookieName = () => config.adminSession.cookieName || DEFAULT_COOKIE_NAME;

const resolveSameSite = () => {
  if (config.adminSession.sameSite) return config.adminSession.sameSite;

  const dashboardOrigin = config.adminSession.dashboardOrigin;
  const backendOrigin = config.publicBaseUrl;

  if (!dashboardOrigin || dashboardOrigin === '*') return 'lax';

  try {
    const dashboard = new URL(dashboardOrigin).origin;
    const backend = new URL(backendOrigin).origin;
    return dashboard === backend ? 'lax' : 'none';
  } catch (error) {
    return 'lax';
  }
};

const buildCookieOptions = (expiresAtSeconds) => {
  const sameSite = resolveSameSite();
  const secure = config.isProduction || sameSite === 'none';

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    expires: new Date(expiresAtSeconds * 1000),
  };
};

const appendSetCookie = (res, value) => {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', value);
    return;
  }
  if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, value]);
    return;
  }
  res.setHeader('Set-Cookie', [existing, value]);
};

const buildClaims = ({ role, restaurantId, origIat }) => {
  const now = Math.floor(Date.now() / 1000);
  const issuedAt = origIat || now;
  const ttlSeconds = config.adminSession.ttlSeconds;
  const absoluteTtlSeconds = config.adminSession.absoluteTtlSeconds;
  const absoluteExpiresAt = issuedAt + absoluteTtlSeconds;
  const exp = Math.min(now + ttlSeconds, absoluteExpiresAt);

  return {
    role,
    restaurantId,
    iat: now,
    exp,
    orig_iat: issuedAt,
  };
};

const getToken = (req) => {
  const header = req.headers?.cookie;
  if (!header) return null;
  const cookies = cookie.parse(header);
  return cookies[getCookieName()] || null;
};

const verifyToken = (token) => {
  if (!token) return null;
  if (!config.adminSession.secret) return null;

  try {
    const payload = jwt.verify(token, config.adminSession.secret);
    const now = Math.floor(Date.now() / 1000);
    const origIat = payload.orig_iat || payload.iat || now;
    const absoluteExpiresAt = origIat + config.adminSession.absoluteTtlSeconds;

    if (now >= absoluteExpiresAt) {
      return null;
    }

    return payload;
  } catch (error) {
    return null;
  }
};

const issueSessionCookie = (res, payload) => {
  const token = jwt.sign(payload, config.adminSession.secret, { algorithm: 'HS256' });
  const cookieValue = cookie.serialize(getCookieName(), token, buildCookieOptions(payload.exp));
  appendSetCookie(res, cookieValue);
};

const clearSessionCookie = (res) => {
  const cookieValue = cookie.serialize(getCookieName(), '', {
    httpOnly: true,
    secure: config.isProduction || resolveSameSite() === 'none',
    sameSite: resolveSameSite(),
    path: '/',
    expires: new Date(0),
  });
  appendSetCookie(res, cookieValue);
};

const getAdminSession = (req) => {
  const token = getToken(req);
  const payload = verifyToken(token);

  if (!payload || !payload.role) {
    return { session: null };
  }

  return {
    session: {
      role: payload.role,
      restaurantId: payload.restaurantId,
      origIat: payload.orig_iat,
      expiresAt: payload.exp * 1000,
    },
  };
};

const refreshAdminSession = (res, session) => {
  const claims = buildClaims({ role: session.role, restaurantId: session.restaurantId, origIat: session.origIat });
  issueSessionCookie(res, claims);
  return claims;
};

const createAdminSession = (res, { role = 'admin', restaurantId }) => {
  const claims = buildClaims({ role, restaurantId });
  issueSessionCookie(res, claims);
  return claims;
};

module.exports = {
  getAdminSession,
  refreshAdminSession,
  createAdminSession,
  clearSessionCookie,
  resolveSameSite,
};
