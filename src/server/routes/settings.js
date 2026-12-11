const { Router } = require('express');
const crypto = require('crypto');
const { getSupabaseAdmin } = require('../utils/supabase');
const { requireAuth } = require('../middleware/require-auth');
const { resolveRestaurantContext, requireEntitlementActive } = require('../middleware/access-control');
const { requireDashboardAuth } = require('../middleware/admin-session');

const router = Router();

router.use(requireDashboardAuth);

const defaultAiProvider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
const defaultOpenAiModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const defaultGeminiModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const defaultAiModel = defaultAiProvider === 'gemini' ? defaultGeminiModel : defaultOpenAiModel;

const normalizeAiSettings = (ai = {}) => {
  const aiProvider = (ai.aiProvider || ai.provider || defaultAiProvider).toLowerCase();
  const openaiModel = ai.openaiModel || defaultOpenAiModel;
  const geminiModel = ai.geminiModel || defaultGeminiModel;
  const model = ai.model || (aiProvider === 'gemini' ? geminiModel : openaiModel);

  return {
    aiProvider,
    provider: aiProvider,
    model,
    openaiModel,
    geminiModel,
    temperature: ai.temperature ?? 0.7,
    maxTokens: ai.maxTokens ?? 1000,
    systemPrompt: ai.systemPrompt || 'You are Mesa AI, a helpful restaurant assistant. Be friendly, professional, and efficient.',
    personality: {
      tone: 'friendly',
      formality: 'casual',
      responseStyle: 'concise',
      useEmojis: true,
      language: 'en',
      ...(ai.personality || {}),
    },
    capabilities: {
      bookings: true,
      recommendations: true,
      complaints: true,
      generalInfo: true,
      promotions: true,
      ...(ai.capabilities || {}),
    },
  };
};

const buildDefaultSettings = () => ({
  restaurant: {
    name: process.env.RESTAURANT_NAME || 'Mesa Restaurant',
    address: process.env.RESTAURANT_ADDRESS || '123 Main St, City, State 12345',
    phone: process.env.RESTAURANT_PHONE || '+1-555-0123',
    email: process.env.RESTAURANT_EMAIL || 'info@mesarestaurant.com',
    website: process.env.RESTAURANT_WEBSITE || 'https://mesarestaurant.com',
    hours: {
      monday: { open: '11:00', close: '22:00', closed: false },
      tuesday: { open: '11:00', close: '22:00', closed: false },
      wednesday: { open: '11:00', close: '22:00', closed: false },
      thursday: { open: '11:00', close: '22:00', closed: false },
      friday: { open: '11:00', close: '23:00', closed: false },
      saturday: { open: '10:00', close: '23:00', closed: false },
      sunday: { open: '10:00', close: '21:00', closed: false },
    },
    capacity: Number.parseInt(process.env.RESTAURANT_CAPACITY || '80', 10),
    cuisine: process.env.RESTAURANT_CUISINE || 'Modern American',
    priceRange: process.env.RESTAURANT_PRICE_RANGE || '$$',
  },
  contacts: {
    owner: {
      name: process.env.OWNER_NAME || 'Restaurant Owner',
      phone: process.env.OWNER_PHONE || '+1-555-0100',
      email: process.env.OWNER_EMAIL || 'owner@mesarestaurant.com',
      role: 'Owner',
      notifications: { whatsapp: true, sms: true, voice: true, emergency: true },
    },
    manager: {
      name: process.env.MANAGER_NAME || 'Restaurant Manager',
      phone: process.env.MANAGER_PHONE || '+1-555-0101',
      email: process.env.MANAGER_EMAIL || 'manager@mesarestaurant.com',
      role: 'Manager',
      notifications: { whatsapp: true, sms: true, voice: true, emergency: true },
    },
    support: {
      name: process.env.SUPPORT_NAME || 'Support Team',
      phone: process.env.SUPPORT_PHONE || '+1-555-0102',
      email: process.env.SUPPORT_EMAIL || 'support@mesarestaurant.com',
      role: 'Support',
      notifications: { whatsapp: true, sms: false, voice: false, emergency: false },
    },
  },
  ai: normalizeAiSettings(),
  communication: {
    whatsapp: {
      enabled: Boolean(process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN),
      businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '',
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
      webhookUrl: process.env.WHATSAPP_WEBHOOK_URL || '',
      autoRespond: true,
      businessHours: true,
    },
    telnyx: {
      enabled: Boolean(process.env.TELNYX_API_KEY),
      apiKey: process.env.TELNYX_API_KEY || '',
      connectionId: process.env.TELNYX_CONNECTION_ID || '',
      phoneNumber: process.env.TELNYX_PHONE_NUMBER || '',
      voice: { enabled: true, language: 'en-US', voice: 'standard-female' },
      sms: { enabled: true, autoRespond: true },
    },
    email: {
      enabled: Boolean(process.env.EMAIL_HOST),
      host: process.env.EMAIL_HOST || '',
      port: Number.parseInt(process.env.EMAIL_PORT || '587', 10),
      secure: process.env.EMAIL_SECURE === 'true',
      from: process.env.EMAIL_FROM || 'Mesa AI <noreply@mesarestaurant.com>',
    },
  },
  booking: {
    maxAdvanceDays: Number.parseInt(process.env.MAX_ADVANCE_DAYS || '30', 10),
    minAdvanceHours: Number.parseInt(process.env.MIN_ADVANCE_HOURS || '2', 10),
    maxPartySize: Number.parseInt(process.env.MAX_PARTY_SIZE || '12', 10),
    defaultDuration: Number.parseInt(process.env.DEFAULT_DURATION || '90', 10),
    confirmationRequired: true,
    reminderHours: 24,
    waitlistEnabled: true,
    onlineBookingEnabled: true,
  },
  notifications: {
    newBooking: { whatsapp: true, sms: true, email: true, voice: false },
    cancellation: { whatsapp: true, sms: true, email: true, voice: false },
    modification: { whatsapp: true, sms: false, email: true, voice: false },
    reminder: { whatsapp: true, sms: true, email: false, voice: false },
    emergency: { whatsapp: true, sms: true, email: true, voice: true },
  },
  messageViewing: {
    enabled: true,
    autoRefresh: true,
    refreshInterval: 30,
    showSMS: true,
    showWhatsApp: true,
    showInbound: true,
    showOutbound: true,
    showBotMessages: true,
    showManualMessages: true,
    retentionDays: 90,
    anonymizePhoneNumbers: true,
    gdprCompliant: true,
    messagesPerPage: 50,
    defaultView: 'conversations',
  },
  access: {
    restaurantId: '',
    restaurantSlug: '',
    adminPasscodeUpdatedAt: null,
  },
});
const sanitizeSettings = (settings) => {
  if (!settings || typeof settings !== 'object') return settings;
  const { adminAuth, ...rest } = settings;
  return rest;
};

const hashAdminPasscode = (passcode, salt) =>
  crypto.pbkdf2Sync(String(passcode), String(salt), 120000, 32, 'sha256').toString('base64');

const loadSettings = async (restaurantId) => {
  if (!restaurantId) {
    throw new Error('Missing restaurant context');
  }
  const supabase = await getSupabaseAdmin();
  const defaults = buildDefaultSettings();

  const [{ data: settingsRow }, { data: restaurantProfile }] = await Promise.all([
    supabase
      .from('restaurant_settings')
      .select('settings')
      .eq('restaurant_id', restaurantId)
      .maybeSingle(),
    supabase
      .from('restaurants')
      .select('id, name, phone, email, address, city, postal_code, country, cuisine_type')
      .eq('id', restaurantId)
      .maybeSingle(),
  ]);

  if (
    restaurantProfile
    && restaurantProfile.id
    && String(restaurantProfile.id) !== String(restaurantId)
  ) {
    throw new Error('Restaurant context mismatch');
  }

  const stored = settingsRow?.settings || {};
  const mergedRestaurant = {
    ...defaults.restaurant,
    ...(stored.restaurant || {}),
  };

  if (restaurantProfile) {
    mergedRestaurant.name = restaurantProfile.name || mergedRestaurant.name;
    mergedRestaurant.phone = restaurantProfile.phone || mergedRestaurant.phone;
    mergedRestaurant.email = restaurantProfile.email || mergedRestaurant.email;
    mergedRestaurant.cuisine = restaurantProfile.cuisine_type || mergedRestaurant.cuisine;
    const addressParts = [
      restaurantProfile.address,
      restaurantProfile.city,
      restaurantProfile.postal_code,
      restaurantProfile.country,
    ].filter(Boolean);
    if (addressParts.length) {
      mergedRestaurant.address = addressParts.join(', ');
    }
  }

  return {
    ...defaults,
    ...stored,
    restaurant: mergedRestaurant,
    access: {
      ...defaults.access,
      ...(stored.access || {}),
      restaurantId,
      restaurantSlug: stored.access?.restaurantSlug || '',
    },
    ai: normalizeAiSettings({
      ...defaults.ai,
      ...(stored.ai || {}),
    }),
  };
};

const saveSettings = async (restaurantId, settings) => {
  const supabase = await getSupabaseAdmin();
  const payload = {
    restaurant_id: restaurantId,
    settings,
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from('restaurant_settings').upsert(payload, { onConflict: 'restaurant_id' });
  if (error) throw error;
};

const persistRestaurantProfile = async (restaurantId, restaurant) => {
  if (!restaurantId || !restaurant) return;

  const updates = {};
  if (restaurant.name?.trim()) updates.name = restaurant.name.trim();
  if (restaurant.phone?.trim()) updates.phone = restaurant.phone.trim();
  if (restaurant.email?.trim()) updates.email = restaurant.email.trim().toLowerCase();
  if (restaurant.address?.trim()) updates.address = restaurant.address.trim();
  if (restaurant.cuisine?.trim()) updates.cuisine_type = restaurant.cuisine.trim();

  if (!Object.keys(updates).length) return;

  const supabase = await getSupabaseAdmin();
  const { error } = await supabase.from('restaurants').update(updates).eq('id', restaurantId);
  if (error) {
    console.warn('[Settings] Unable to persist restaurant profile fields', error);
  }
};

router.use(requireAuth, resolveRestaurantContext, requireEntitlementActive);

router.get('/', async (req, res) => {
  try {
    const section = req.query?.section;
    if (!req.restaurantId) {
      return res.status(400).json({ success: false, error: 'Missing restaurant context' });
    }
    const settings = await loadSettings(req.restaurantId);
    const safeSettings = sanitizeSettings(settings);

    if (section && Object.prototype.hasOwnProperty.call(safeSettings, section)) {
      return res.json({
        success: true,
        data: { [section]: safeSettings[section] },
        timestamp: new Date().toISOString(),
      });
    }

    return res.json({
      success: true,
      data: safeSettings,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings GET error:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch settings' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { section, data } = req.body || {};
    if (!section || !data) {
      return res.status(400).json({ success: false, error: 'Section and data are required' });
    }

    if (!req.restaurantId) {
      return res.status(400).json({ success: false, error: 'Missing restaurant context' });
    }

    const settings = await loadSettings(req.restaurantId);
    if (!Object.prototype.hasOwnProperty.call(settings, section)) {
      return res.status(400).json({ success: false, error: `Invalid section: ${section}` });
    }

    let nextSettings = {
      ...settings,
      [section]: section === 'ai'
        ? normalizeAiSettings({ ...settings.ai, ...data })
        : { ...settings[section], ...data },
    };

    if (section === 'access') {
      const adminPasscode = data?.adminPasscode;
      if (adminPasscode) {
        const passcodeSalt = crypto.randomBytes(16).toString('base64');
        const passcodeHash = hashAdminPasscode(adminPasscode, passcodeSalt);
        nextSettings = {
          ...nextSettings,
          adminAuth: {
            passcodeSalt,
            passcodeHash,
          },
          access: {
            ...nextSettings.access,
            adminPasscodeUpdatedAt: new Date().toISOString(),
          },
        };
      }

      if (nextSettings.access?.adminPasscode) {
        const { adminPasscode, ...restAccess } = nextSettings.access;
        nextSettings = { ...nextSettings, access: restAccess };
      }
    }

    await saveSettings(req.restaurantId, nextSettings);

    if (section === 'restaurant') {
      await persistRestaurantProfile(req.restaurantId, nextSettings.restaurant);
    }

    return res.json({
      success: true,
      message: `${section} settings updated successfully`,
      data: { [section]: sanitizeSettings(nextSettings)[section] },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings POST error:', error);
    return res.status(500).json({ success: false, error: 'Failed to update settings' });
  }
});

router.put('/', async (req, res) => {
  try {
    const updates = req.body || {};
    const validSections = ['restaurant', 'contacts', 'ai', 'communication', 'booking', 'notifications', 'messageViewing', 'access'];
    const invalid = Object.keys(updates).filter((key) => !validSections.includes(key));
    if (invalid.length > 0) {
      return res.status(400).json({ success: false, error: `Invalid sections: ${invalid.join(', ')}` });
    }

    if (!req.restaurantId) {
      return res.status(400).json({ success: false, error: 'Missing restaurant context' });
    }

    const settings = await loadSettings(req.restaurantId);
    let nextSettings = {
      ...settings,
      ...updates,
    };

    if (nextSettings.ai) {
      nextSettings = { ...nextSettings, ai: normalizeAiSettings(nextSettings.ai) };
    }

    await saveSettings(req.restaurantId, nextSettings);

    if (updates.restaurant) {
      await persistRestaurantProfile(req.restaurantId, nextSettings.restaurant);
    }

    return res.json({
      success: true,
      message: 'All settings updated successfully',
      data: sanitizeSettings(nextSettings),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings PUT error:', error);
    return res.status(500).json({ success: false, error: 'Failed to update all settings' });
  }
});

router.delete('/', async (req, res) => {
  try {
    const section = req.query?.section;
    const key = req.query?.key;

    if (!section) {
      return res.status(400).json({ success: false, error: 'Section parameter is required' });
    }

    if (!req.restaurantId) {
      return res.status(400).json({ success: false, error: 'Missing restaurant context' });
    }

    const settings = await loadSettings(req.restaurantId);
    if (!Object.prototype.hasOwnProperty.call(settings, section)) {
      return res.status(400).json({ success: false, error: `Invalid section: ${section}` });
    }

    if (!key) {
      return res.status(400).json({ success: false, error: 'Cannot delete entire sections. Use PUT to reset.' });
    }

    const nextSection = { ...settings[section] };
    if (Object.prototype.hasOwnProperty.call(nextSection, key)) {
      delete nextSection[key];
    }

    const nextSettings = { ...settings, [section]: nextSection };
    if (section === 'ai') {
      nextSettings.ai = normalizeAiSettings(nextSettings.ai);
    }

    await saveSettings(req.restaurantId, nextSettings);

    return res.json({
      success: true,
      data: { [section]: sanitizeSettings(nextSettings)[section] },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings DELETE error:', error);
    return res.status(500).json({ success: false, error: 'Failed to delete setting' });
  }
});

module.exports = router;
