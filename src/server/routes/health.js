const { Router } = require('express');

const router = Router();

router.get('/health', (req, res) => {
  res.json({ ok: true });
});

router.get('/healthz', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

router.get('/readyz', (req, res) => {
  const isReady = true; // Placeholder hook for dependency checks
  if (!isReady) {
    return res.status(503).json({ status: 'error', message: 'Service unavailable' });
  }

  return res.json({ status: 'ok' });
});

module.exports = router;
