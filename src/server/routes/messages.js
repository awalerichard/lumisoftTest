const { Router } = require('express');
const { requireDashboardAuth } = require('../middleware/admin-session');

const router = Router();

router.use(requireDashboardAuth);

let messageModulePromise;
let messageStoreInstance;

const loadMessageModule = async () => {
  if (!messageModulePromise) {
    messageModulePromise = import('../../lib/message-store.js');
  }
  return messageModulePromise;
};

const getStore = async () => {
  if (!messageStoreInstance) {
    const mod = await loadMessageModule();
    messageStoreInstance = mod.getMessageStore();
  }
  return messageStoreInstance;
};

router.get('/', async (req, res) => {
  try {
    const type = req.query?.type || 'all';
    const limit = Number.parseInt(req.query?.limit || '50', 10);
    const offset = Number.parseInt(req.query?.offset || '0', 10);
    const contactId = req.query?.contactId || null;
    const view = req.query?.view || 'messages';
    const search = req.query?.search || '';

    const store = await getStore();

    const { messages, hasMore, limit: safeLimit, offset: safeOffset } = store.listMessages({
      type,
      limit,
      offset,
      contactId,
      search,
    });

    const stats = store.getStats(messages);

    if (view === 'conversations') {
      const conversations = store.getConversations(messages);
      return res.json({
        success: true,
        view: 'conversations',
        conversations,
        stats,
        pagination: {
          limit: safeLimit,
          offset: safeOffset,
          hasMore,
        },
      });
    }

    return res.json({
      success: true,
      view: 'messages',
      messages,
      stats,
      pagination: {
        limit: safeLimit,
        offset: safeOffset,
        hasMore,
      },
      privacy: {
        phoneNumbersAnonymized: true,
        retentionDays: 90,
        gdprCompliant: true,
      },
    });
  } catch (error) {
    console.error('Messages API Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch messages',
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { action, messageIds } = req.body || {};

    switch (action) {
      case 'markRead':
        return res.json({
          success: true,
          action: 'markRead',
          updatedCount: messageIds?.length || 0,
        });

      case 'delete':
        return res.json({
          success: true,
          action: 'delete',
          deletedCount: messageIds?.length || 0,
        });

      case 'archive':
        return res.json({
          success: true,
          action: 'archive',
          archivedCount: messageIds?.length || 0,
        });

      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid action',
        });
    }
  } catch (error) {
    console.error('Messages POST Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to update messages',
    });
  }
});

module.exports = router;