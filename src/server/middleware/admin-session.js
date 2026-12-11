const { config } = require('../config');
const { getAdminSession, refreshAdminSession, clearSessionCookie, resolveSameSite } = require('../utils/admin-session');

function requireAdminSession(req, res, next) {
  const { session } = getAdminSession(req);
  if (!session) {
    clearSessionCookie(res);
    return res.status(401).json({ status: 'error', message: 'Unauthorized' });
  }

  req.admin = session;
  refreshAdminSession(res, session);
  return next();
}

function requireDashboardAuth(req, res, next) {
  const { session } = getAdminSession(req);
  if (session) {
    req.admin = session;
    refreshAdminSession(res, session);
    return next();
  }

  return require('./require-auth').requireAuth(req, res, next);
}

function requireAdminOrigin(req, res, next) {
  const method = (req.method || 'GET').toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return next();

  const sameSite = resolveSameSite();
  if (sameSite !== 'none') return next();

  const origin = req.headers.origin;
  const expected = config.adminSession.dashboardOrigin || config.cors.origin;

  if (!origin || !expected || expected === '*') {
    return res.status(403).json({ status: 'error', message: 'Forbidden' });
  }

  try {
    const originHost = new URL(origin).origin;
    const expectedHost = new URL(expected).origin;
    if (originHost !== expectedHost) {
      return res.status(403).json({ status: 'error', message: 'Forbidden' });
    }
  } catch (error) {
    return res.status(403).json({ status: 'error', message: 'Forbidden' });
  }

  return next();
}

module.exports = {
  requireAdminSession,
  requireDashboardAuth,
  requireAdminOrigin,
};
