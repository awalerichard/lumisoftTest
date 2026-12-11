const { verifyAccessToken } = require('../utils/supabase');
const { logger } = require('../logger');

async function requireAuth(req, res, next) {
  const requestId = req.id || req.headers['x-request-id'];
  try {
    const authorization = req.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
    const user = await verifyAccessToken(token);

    req.user = {
      id: user.id,
      email: user.email,
    };

    return next();
  } catch (error) {
    const status = error.status === 401 ? 401 : 500;
    logger.warn({ err: error, requestId, path: req.originalUrl }, 'Auth verification failed');
    return res.status(status).json({ status: 'error', message: status === 401 ? 'Unauthorized' : 'Auth verification failed' });
  }
}

module.exports = {
  requireAuth,
};
