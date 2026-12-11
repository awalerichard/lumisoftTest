const http = require('http');
const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const helmet = require('helmet');
const { config } = require('./config');
const { logger } = require('./logger');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/error-handler');

const app = express();

app.set('trust proxy', true);

const corsOptions = config.cors.origin === '*'
  ? { origin: true, credentials: true }
  : { origin: config.cors.origin, credentials: true };

if (config.cors.enabled) {
  app.use(cors(corsOptions));
}

app.use(helmet({
  contentSecurityPolicy: false,
}));
app.use(express.json({
  limit: '2mb',
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  },
}));
app.use(express.urlencoded({
  extended: true,
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  },
}));
app.use(pinoHttp({ logger }));

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Chiron voice and messaging backend is running',
  });
});

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

let server = null;

process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason }, 'Unhandled promise rejection');
});

process.on('uncaughtException', (error) => {
  logger.fatal({ err: error }, 'Uncaught exception');
  if (config.isProduction) {
    process.exit(1);
  }
});

if (require.main === module) {
  const start = (portToUse, attempt = 0) => {
    const serverInstance = http.createServer(app);
    server = serverInstance;

    serverInstance.listen(portToUse, () => {
      logger.info({ port: portToUse, env: config.env }, 'Chiron backend listening');
    });

    serverInstance.on('error', (err) => {
      if (err.code === 'EADDRINUSE' && attempt < 3) {
        const nextPort = portToUse + 1;
        logger.warn({ port: portToUse, nextPort }, 'Port in use, retrying on next port');
        setTimeout(() => start(nextPort, attempt + 1), 250);
        return;
      }

      logger.fatal({ err }, 'Failed to start backend server');
      process.exit(1);
    });
  };

  start(config.port);
}

module.exports = {
  app,
  server,
};
