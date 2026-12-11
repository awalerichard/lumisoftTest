const { Router } = require('express');
const healthRouter = require('./health');
const restaurantsRouter = require('./restaurants');
const restaurantRouter = require('./restaurant');
const dashboardRouter = require('./dashboard');
const bookingsRouter = require('./bookings');
const messagesRouter = require('./messages');
const settingsRouter = require('./settings');
const whatsappRouter = require('./whatsapp');
const telnyxVoiceRouter = require('./telnyx-voice');
const authRouter = require('./auth');
const invitesRouter = require('./invites');
const adminSessionRouter = require('./admin-session');

const router = Router();

router.use('/', healthRouter);
router.use('/', authRouter);
router.use('/', restaurantRouter);
router.use('/restaurants', restaurantsRouter);
router.use('/dashboard', dashboardRouter);
router.use('/bookings', bookingsRouter);
router.use('/messages', messagesRouter);
router.use('/settings', settingsRouter);
router.use('/admin', adminSessionRouter);
router.use('/invites', invitesRouter);
router.use('/webhooks', whatsappRouter);
router.use('/telnyx', telnyxVoiceRouter);

module.exports = router;
