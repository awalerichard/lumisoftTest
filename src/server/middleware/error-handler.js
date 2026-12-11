const { logger } = require('../logger');

function notFound(req, res, next) {
  if (res.headersSent) {
    return next();
  }

  return res.status(404).json({
    status: 'error',
    message: 'Resource not found',
    path: req.originalUrl,
  });
}

function errorHandler(err, req, res, next) {
  logger.error(
    {
      err,
      path: req.originalUrl,
      method: req.method,
    },
    'Unhandled error in request',
  );

  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || err.statusCode || 500;
  const isOperational = err.isOperational || status < 500;

  return res.status(status).json({
    status: 'error',
    message: isOperational ? err.message : 'Internal server error',
    code: err.code,
  });
}

module.exports = {
  notFound,
  errorHandler,
};
