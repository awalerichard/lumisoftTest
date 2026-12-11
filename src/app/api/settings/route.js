import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import adminSession from '../../../server/utils/admin-session';

// Prefer server-side Supabase credentials but fall back to public envs so the
// API route still works in preview environments where only the public values
// might be set.
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const defaultAiProvider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
const defaultOpenAiModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const defaultGeminiModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const defaultAiModel = defaultAiProvider === 'gemini' ? defaultGeminiModel : defaultOpenAiModel;

const safeCompare = (input = '', expected = '') => {
  const inputBuffer = Buffer.from(String(input));
  const expectedBuffer = Buffer.from(String(expected));
  if (inputBuffer.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(inputBuffer, expectedBuffer);
};

const normalizeAiSettings = (ai) => {
  const aiProvider = (ai.aiProvider || ai.provider || defaultAiProvider).toLowerCase();
  const openaiModel = ai.openaiModel || defaultOpenAiModel;
  const geminiModel = ai.geminiModel || defaultGeminiModel;
  const model = ai.model || (aiProvider === 'gemini' ? geminiModel : openaiModel);

  return {
    ...ai,
    aiProvider,
    provider: aiProvider,
    openaiModel,
    geminiModel,
    model,
    temperature: ai.temperature ?? 0.7,
    maxTokens: ai.maxTokens ?? 1000,
    personality: {
      tone: 'friendly',
      responseStyle: 'concise',
      language: 'en',
      useEmojis: true,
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

const defaultSettings = {
  // Restaurant Information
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
      sunday: { open: '10:00', close: '21:00', closed: false }
    },
    capacity: parseInt(process.env.RESTAURANT_CAPACITY) || 80,
    cuisine: process.env.RESTAURANT_CUISINE || 'Modern American',
    priceRange: process.env.RESTAURANT_PRICE_RANGE || '$$'
  },

  // Contact Information  
  contacts: {
    owner: {
      name: process.env.OWNER_NAME || 'Restaurant Owner',
      phone: process.env.OWNER_PHONE || '+1-555-0100',
      email: process.env.OWNER_EMAIL || 'owner@mesarestaurant.com',
      role: 'Owner',
      notifications: {
        whatsapp: true,
        sms: true,
        voice: true,
        emergency: true
      }
    },
    manager: {
      name: process.env.MANAGER_NAME || 'Restaurant Manager',
      phone: process.env.MANAGER_PHONE || '+1-555-0101',
      email: process.env.MANAGER_EMAIL || 'manager@mesarestaurant.com',
      role: 'Manager',
      notifications: {
        whatsapp: true,
        sms: true,
        voice: true,
        emergency: true
      }
    },
    support: {
      name: process.env.SUPPORT_NAME || 'Support Team',
      phone: process.env.SUPPORT_PHONE || '+1-555-0102',
      email: process.env.SUPPORT_EMAIL || 'support@mesarestaurant.com',
      role: 'Support',
      notifications: {
        whatsapp: true,
        sms: false,
        voice: false,
        emergency: false
      }
    }
  },

  // AI Configuration
  ai: {
    aiProvider: defaultAiProvider,
    provider: defaultAiProvider,
    model: defaultAiModel,
    openaiModel: defaultOpenAiModel,
    geminiModel: defaultGeminiModel,
    temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
    maxTokens: parseInt(process.env.AI_MAX_TOKENS) || 1000,
    systemPrompt: process.env.AI_SYSTEM_PROMPT || 'You are Mesa AI, a helpful restaurant assistant. Be friendly, professional, and efficient.',
    personality: {
      tone: 'friendly',
      formality: 'casual',
      responseStyle: 'concise',
      useEmojis: true,
      language: 'en'
    },
    capabilities: {
      bookings: true,
      recommendations: true,
      complaints: true,
      generalInfo: true,
      promotions: true
    }
  },

  // Communication Settings
  communication: {
    whatsapp: {
      enabled: !!(process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN),
      businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '',
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
      webhookUrl: process.env.WHATSAPP_WEBHOOK_URL || '',
      autoRespond: true,
      businessHours: true
    },
    telnyx: {
      enabled: !!process.env.TELNYX_API_KEY,
      apiKey: process.env.TELNYX_API_KEY || '',
      connectionId: process.env.TELNYX_CONNECTION_ID || '',
      phoneNumber: process.env.TELNYX_PHONE_NUMBER || '',
      voice: {
        enabled: true,
        language: 'en-US',
        voice: 'standard-female'
      },
      sms: {
        enabled: true,
        autoRespond: true
      }
    },
    email: {
      enabled: !!process.env.EMAIL_HOST,
      host: process.env.EMAIL_HOST || '',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      from: process.env.EMAIL_FROM || 'Mesa AI <noreply@mesarestaurant.com>'
    }
  },

  // Booking Settings
  booking: {
    maxAdvanceDays: parseInt(process.env.MAX_ADVANCE_DAYS) || 30,
    minAdvanceHours: parseInt(process.env.MIN_ADVANCE_HOURS) || 2,
    maxPartySize: parseInt(process.env.MAX_PARTY_SIZE) || 12,
    defaultDuration: parseInt(process.env.DEFAULT_DURATION) || 90,
    confirmationRequired: true,
    reminderHours: 24,
    waitlistEnabled: true,
    onlineBookingEnabled: true
  },

  // Notification Settings
  notifications: {
    newBooking: {
      whatsapp: true,
      sms: true,
      email: true,
      voice: false
    },
    cancellation: {
      whatsapp: true,
      sms: true,
      email: true,
      voice: false
    },
    modification: {
      whatsapp: true,
      sms: false,
      email: true,
      voice: false
    },
    reminder: {
      whatsapp: true,
      sms: true,
      email: false,
      voice: false
    },
    emergency: {
      whatsapp: true,
      sms: true,
      email: true,
      voice: true
    }
  },

  // Message Viewing Settings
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
    defaultView: 'conversations'
  },

  // Access Settings (admin session / worker passcode)
  access: {
    restaurantId: '',
    restaurantSlug: '',
    adminPasscodeUpdatedAt: null,
  }
};

defaultSettings.ai = normalizeAiSettings(defaultSettings.ai);

const isMissingTable = (error) =>
  error?.code === '42P01' || error?.message?.toLowerCase?.().includes('does not exist');

const getServiceClient = () => {
  if (!supabaseUrl || !supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const getAuthClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const fetchRestaurantProfile = async (restaurantId) => {
  const service = getServiceClient();
  if (!service) throw new Error('Supabase service key missing');

  const { data, error } = await service
    .from('restaurants')
    .select('id, name, phone, email, address, city, postal_code, country, timezone, website, cuisine_type')
    .eq('id', restaurantId)
    .maybeSingle();

  if (error) {
    if (isMissingTable(error)) return null;
    throw error;
  }

  return data;
};

const sanitizeSettings = (settings) => {
  if (!settings || typeof settings !== 'object') return settings;
  const { adminAuth, ...rest } = settings;
  return rest;
};

const hashAdminPasscode = (passcode, salt) =>
  crypto.pbkdf2Sync(String(passcode), String(salt), 120000, 32, 'sha256').toString('base64');

const getAdminFromRequest = (request) => {
  try {
    const cookieHeader = request.headers.get('cookie') || '';
    if (!cookieHeader) return null;
    const { getAdminSession } = adminSession || {};
    if (typeof getAdminSession !== 'function') return null;
    const { session } = getAdminSession({ headers: { cookie: cookieHeader } }) || {};
    return session || null;
  } catch (error) {
    return null;
  }
};

const getUserFromRequest = async (request) => {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) return { error: 'UNAUTHENTICATED', status: 401 };

  const authClient = getAuthClient();
  if (!authClient) return { error: 'CONFIG', status: 500 };

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data?.user) return { error: 'UNAUTHENTICATED', status: 401 };

  return { user: data.user, token };
};

const loadSettings = async (restaurantId) => {
  const service = getServiceClient();
  if (!service) throw new Error('Supabase service key missing');

  const [{ data: settingsRow, error: settingsError }, restaurantProfile] = await Promise.all([
    service
      .from('restaurant_settings')
      .select('settings')
      .eq('restaurant_id', restaurantId)
      .maybeSingle(),
    fetchRestaurantProfile(restaurantId),
  ]);

  if (settingsError && !isMissingTable(settingsError)) {
    throw settingsError;
  }

  const stored = settingsRow?.settings || {};

  const mergedRestaurant = {
    ...defaultSettings.restaurant,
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

  const mergedSettings = {
    ...defaultSettings,
    ...stored,
    restaurant: mergedRestaurant,
    access: {
      ...defaultSettings.access,
      ...(stored.access || {}),
      restaurantId,
      restaurantSlug: stored.access?.restaurantSlug || '',
    },
    ai: normalizeAiSettings({
      ...defaultSettings.ai,
      ...(stored.ai || {}),
    }),
  };

  if (!settingsRow?.settings && !settingsError) {
    await saveSettings(restaurantId, mergedSettings);
  }

  return mergedSettings;
};

const saveSettings = async (restaurantId, settings) => {
  const service = getServiceClient();
  if (!service) throw new Error('Supabase service key missing');

  const payload = {
    restaurant_id: restaurantId,
    settings,
    updated_at: new Date().toISOString(),
  };

  const { error } = await service
    .from('restaurant_settings')
    .upsert(payload, { onConflict: 'restaurant_id' });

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

  const service = getServiceClient();
  if (!service) throw new Error('Supabase service key missing');

  const { error } = await service
    .from('restaurants')
    .update(updates)
    .eq('id', restaurantId);

  if (error) throw error;
};

const resolveRestaurantId = async (userId) => {
  const service = getServiceClient();
  if (!service) throw new Error('Supabase service key missing');

  const { data: membership, error: membershipError } = await service
    .from('restaurant_members')
    .select('restaurant_id, role, status')
    .eq('user_id', userId)
    .eq('status', 'active')
    .limit(1)
    .maybeSingle();

  if (membershipError && !isMissingTable(membershipError)) {
    throw membershipError;
  }

  if (membership?.restaurant_id) {
    return { restaurantId: membership.restaurant_id, memberRole: membership.role };
  }

  const { data: owned, error: ownedError } = await service
    .from('restaurants')
    .select('id')
    .eq('owner_id', userId)
    .limit(1)
    .maybeSingle();

  if (ownedError) {
    if (isMissingTable(ownedError)) return { error: 'NO_RESTAURANT', status: 403 };
    throw ownedError;
  }

  if (owned?.id) {
    return { restaurantId: owned.id, memberRole: 'owner' };
  }

  return { error: 'NO_RESTAURANT', status: 403 };
};

const getSettingsForRequest = async (request) => {
  const admin = getAdminFromRequest(request);
  if (admin?.restaurantId) {
    const settings = await loadSettings(admin.restaurantId);
    return {
      settings,
      restaurantId: admin.restaurantId,
      role: admin.role || 'admin',
      authType: 'admin-session',
    };
  }

  const userResult = await getUserFromRequest(request);
  if (userResult.error) return { error: userResult.error, status: userResult.status || 401 };

  const membership = await resolveRestaurantId(userResult.user.id);
  if (membership.error) return membership;

  const settings = await loadSettings(membership.restaurantId);
  return { settings, restaurantId: membership.restaurantId, role: membership.memberRole || 'member' };
};

const ensureOwnerOrAdmin = (role) => {
  if (!['owner', 'admin'].includes(role)) {
    return { error: 'FORBIDDEN', status: 403 };
  }
  return null;
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const section = searchParams.get('section');

    const result = await getSettingsForRequest(request);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 401 }
      );
    }

    const accessError = ensureOwnerOrAdmin(result.role);
    if (accessError) {
      return NextResponse.json(
        { success: false, error: accessError.error },
        { status: accessError.status }
      );
    }

    const { settings, role } = result;
    const safeSettings = sanitizeSettings(settings);

    if (!['owner', 'admin'].includes(role)) {
      delete safeSettings.access;
    }

    if (section && safeSettings[section]) {
      return NextResponse.json({
        success: true,
        data: { [section]: safeSettings[section] },
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      success: true,
      data: safeSettings,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const updates = await request.json();
    const { section, data, passcode } = updates;

    if (!section || !data) {
      return NextResponse.json(
        { success: false, error: 'Section and data are required' },
        { status: 400 }
      );
    }

    const result = await getSettingsForRequest(request);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 401 }
      );
    }

    const accessError = ensureOwnerOrAdmin(result.role);
    if (accessError) {
      return NextResponse.json(
        { success: false, error: accessError.error },
        { status: accessError.status }
      );
    }

    const { settings, restaurantId, role } = result;

    // Critical sections require passcode verification
    const requiresPasscode = ['restaurant', 'access'].includes(section);
    
    if (requiresPasscode && passcode) {
      // Verify passcode if provided
      const adminAuth = settings.adminAuth || settings.dashboardAuth || {};
      let passcodeValid = false;

      if (adminAuth?.passcodeHash && adminAuth?.passcodeSalt) {
        const candidateHash = hashAdminPasscode(passcode, adminAuth.passcodeSalt);
        passcodeValid = safeCompare(candidateHash, adminAuth.passcodeHash);
      } else if (
        process.env.ADMIN_DASHBOARD_PASSCODE
        && String(process.env.ADMIN_DASHBOARD_RESTAURANT_ID) === String(restaurantId)
      ) {
        // Fallback for development
        passcodeValid = safeCompare(passcode, process.env.ADMIN_DASHBOARD_PASSCODE);
      }

      if (!passcodeValid) {
        return NextResponse.json(
          { success: false, error: 'Invalid passcode' },
          { status: 401 }
        );
      }
    }

    if (section === 'access' && !['owner', 'admin'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    if (!Object.prototype.hasOwnProperty.call(settings, section)) {
      return NextResponse.json(
        { success: false, error: `Invalid section: ${section}` },
        { status: 400 }
      );
    }

    let nextSettings = {
      ...settings,
      [section]: section === 'ai'
        ? normalizeAiSettings({
            ...settings.ai,
            ...data,
          })
        : {
            ...settings[section],
            ...data,
          },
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

      // Never persist raw passcodes in settings
      if (nextSettings.access?.adminPasscode) {
        const { adminPasscode, ...restAccess } = nextSettings.access;
        nextSettings = { ...nextSettings, access: restAccess };
      }
    }

    await saveSettings(restaurantId, nextSettings);

    if (section === 'restaurant') {
      await persistRestaurantProfile(restaurantId, nextSettings.restaurant);
    }

    return NextResponse.json({
      success: true,
      message: `${section} settings updated successfully`,
      data: { [section]: sanitizeSettings(nextSettings)[section] },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const updates = await request.json();

    const validSections = ['restaurant', 'contacts', 'ai', 'communication', 'booking', 'notifications', 'messageViewing', 'access'];
    const invalidSections = Object.keys(updates).filter((key) => !validSections.includes(key));

    if (invalidSections.length > 0) {
      return NextResponse.json(
        { success: false, error: `Invalid sections: ${invalidSections.join(', ')}` },
        { status: 400 }
      );
    }

    const result = await getSettingsForRequest(request);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 401 }
      );
    }

    const accessError = ensureOwnerOrAdmin(result.role);
    if (accessError) {
      return NextResponse.json(
        { success: false, error: accessError.error },
        { status: accessError.status }
      );
    }

    const { settings, restaurantId, role } = result;
    if (updates?.access && !['owner', 'admin'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN' },
        { status: 403 }
      );
    }
    const nextSettings = {
      ...settings,
      ...updates,
    };

    if (nextSettings.ai) {
      nextSettings.ai = normalizeAiSettings(nextSettings.ai);
    }

    await saveSettings(restaurantId, nextSettings);

    if (updates.restaurant) {
      await persistRestaurantProfile(restaurantId, nextSettings.restaurant);
    }

    return NextResponse.json({
      success: true,
      message: 'All settings updated successfully',
      data: sanitizeSettings(nextSettings),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings PUT error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update all settings' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const section = searchParams.get('section');
    const key = searchParams.get('key');

    if (!section) {
      return NextResponse.json(
        { success: false, error: 'Section parameter is required' },
        { status: 400 }
      );
    }

    const result = await getSettingsForRequest(request);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 401 }
      );
    }

    const accessError = ensureOwnerOrAdmin(result.role);
    if (accessError) {
      return NextResponse.json(
        { success: false, error: accessError.error },
        { status: accessError.status }
      );
    }

    const { settings, restaurantId, role } = result;

    if (section === 'access' && !['owner', 'admin'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    if (!Object.prototype.hasOwnProperty.call(settings, section)) {
      return NextResponse.json(
        { success: false, error: `Invalid section: ${section}` },
        { status: 400 }
      );
    }

    const nextSection = { ...settings[section] };

    if (key) {
      if (Object.prototype.hasOwnProperty.call(nextSection, key)) {
        delete nextSection[key];
      }
    } else {
      return NextResponse.json(
        { success: false, error: 'Cannot delete entire sections. Use PUT to reset to defaults.' },
        { status: 400 }
      );
    }

    const nextSettings = {
      ...settings,
      [section]: nextSection,
    };

    if (section === 'ai') {
      nextSettings.ai = normalizeAiSettings(nextSettings.ai);
    }

    await saveSettings(restaurantId, nextSettings);

    return NextResponse.json({
      success: true,
      message: key ? `Deleted ${key} from ${section}` : `Reset ${section} section`,
      data: { [section]: sanitizeSettings(nextSettings)[section] },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Settings DELETE error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete setting' },
      { status: 500 }
    );
  }
}
