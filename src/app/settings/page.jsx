'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import styles from './Settings.module.css';
import { getAccessToken } from '../../lib/supabaseClient';
import { useLocale } from '../../contexts/LocaleContext';

const DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

// Passcode Modal Component
function PasscodeModal({ isOpen, onClose, onVerify, loading, error }) {
  const [passcode, setPasscode] = useState('');
  const { t } = useLocale();

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerify(passcode);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.modalTitle}>{t('settings.passcode.title')}</h3>
        <p className={styles.modalSubtitle}>
          {t('settings.passcode.subtitle')}
        </p>
        <form onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="passcode">{t('settings.passcode.label')}</label>
            <input
              id="passcode"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={t('settings.passcode.placeholder')}
              autoFocus
              disabled={loading}
              className={styles.input}
            />
          </div>
          {error && <div className={styles.errorText}>{error}</div>}
          <div className={styles.modalActions}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className={styles.secondaryButton}
            >
              {t('settings.passcode.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading || !passcode}
              className={styles.primaryButton}
            >
              {loading ? t('settings.passcode.verifying') : t('settings.passcode.verifySave')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SettingsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLocale();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('restaurant');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [calendarStatus, setCalendarStatus] = useState({ connected: false, expired: false });
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarError, setCalendarError] = useState(null);
  const [passcodeModal, setPasscodeModal] = useState({ isOpen: false, pendingSection: null, pendingData: null });
  const [passcodeVerifying, setPasscodeVerifying] = useState(false);
  const [passcodeError, setPasscodeError] = useState(null);

  const buildAuthHeaders = async (includeJson = false) => {
    let token = null;
    try {
      token = await getAccessToken();
    } catch (error) {
      console.warn('Unable to load Supabase access token, falling back to admin session cookie.', error);
    }

    return {
      ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  };

  // Load settings on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    const tab = searchParams?.get('tab');
    if (tab === 'restaurant' || tab === 'access') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === 'calendar') {
      fetchCalendarStatus();
    }
  }, [activeTab]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const headers = await buildAuthHeaders();
      const settingsResponse = await fetch('/api/settings', {
        headers,
        credentials: 'include',
      });
      if (!settingsResponse.ok) {
        if (settingsResponse.status === 401) {
          throw new Error(t('settings.errors.signInAgain'));
        }
        if (settingsResponse.status === 403) {
          throw new Error(t('settings.errors.noAccess'));
        }
        throw new Error(t('settings.errors.loadFailed'));
      }
      
      const result = await settingsResponse.json();
      if (result?.data?.restaurant) {
        console.log('[MCP] primary restaurant:', result.data.restaurant, '(source: settings)');
      }
      setSettings(result.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error loading settings:', err);
      if (err.message === t('settings.errors.signInAgain')) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (section, data, passcode = null) => {
    // Critical sections require passcode verification
    const requiresPasscode = ['restaurant', 'access'].includes(section);
    
    if (requiresPasscode && !passcode) {
      // Open passcode modal instead of saving directly
      setPasscodeModal({ isOpen: true, pendingSection: section, pendingData: data });
      return;
    }

    try {
      setSaving(true);
      setError(null);
      const headers = await buildAuthHeaders(true);
      const saveResponse = await fetch('/api/settings', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ section, data, passcode })
      });

      if (!saveResponse.ok) {
        if (saveResponse.status === 401) {
          throw new Error(t('settings.errors.signInAgain'));
        }
        if (saveResponse.status === 403) {
          throw new Error(t('settings.errors.noAccess'));
        }
        throw new Error(t('settings.errors.saveFailed'));
      }

      const result = await saveResponse.json();
      
      // Update local state
      setSettings(prev => ({
        ...prev,
        [section]: result.data[section]
      }));

      if (section === 'access') {
        setSettings(prev => ({
          ...prev,
          access: {
            ...prev.access,
            adminPasscode: ''
          }
        }));
      }
      
      const sectionLabel = t(`settings.sections.${section}`) || section;
      setSuccessMessage(t('settings.successMessage', { section: sectionLabel }));
      setTimeout(() => setSuccessMessage(''), 3000);
      
      // Close passcode modal if it was open
      setPasscodeModal({ isOpen: false, pendingSection: null, pendingData: null });
      setPasscodeError(null);
      
    } catch (err) {
      setError(err.message);
      if (err.message === t('settings.errors.signInAgain')) {
        router.push('/login');
      }
      console.error('Error saving settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const handlePasscodeVerify = async (passcode) => {
    setPasscodeVerifying(true);
    setPasscodeError(null);

    try {
      // Verify passcode with backend
      const headers = await buildAuthHeaders(true);
      const verifyResponse = await fetch('/api/admin/verify-passcode', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ passcode })
      });

      if (!verifyResponse.ok) {
        const result = await verifyResponse.json().catch(() => ({}));
        throw new Error(result.message || t('settings.passcode.invalid'));
      }

      // Passcode valid, proceed with save
      await saveSettings(passcodeModal.pendingSection, passcodeModal.pendingData, passcode);
    } catch (err) {
      setPasscodeError(err.message);
    } finally {
      setPasscodeVerifying(false);
    }
  };

  const handlePasscodeClose = () => {
    setPasscodeModal({ isOpen: false, pendingSection: null, pendingData: null });
    setPasscodeError(null);
  };

  const handleInputChange = (section, field, value, subfield = null) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: subfield 
          ? { ...prev[section][field], [subfield]: value }
          : value
      }
    }));
  };

  const fetchCalendarStatus = async () => {
    try {
      setCalendarLoading(true);
      setCalendarError(null);
      const headers = await buildAuthHeaders();
      const statusResponse = await fetch('/api/integrations/google-calendar/status', {
        headers,
        credentials: 'include',
      });

      if (!statusResponse.ok) {
        throw new Error(t('settings.errors.calendarStatusFailed'));
      }

      const result = await statusResponse.json();
      setCalendarStatus({
        connected: Boolean(result.connected),
        expired: Boolean(result.expired),
      });
    } catch (err) {
      setCalendarError(err.message);
      if (err.message === t('settings.errors.signInAgain')) {
        router.push('/login');
      }
    } finally {
      setCalendarLoading(false);
    }
  };

  const handleConnectGoogle = async () => {
    try {
      setCalendarLoading(true);
      setCalendarError(null);
      const headers = await buildAuthHeaders();
      const connectResponse = await fetch('/api/integrations/google-calendar/connect', {
        headers,
        credentials: 'include',
      });

      const result = await connectResponse.json();
      if (!connectResponse.ok || !result.url) {
        throw new Error(t('settings.errors.calendarConnectFailed'));
      }

      window.location.href = result.url;
    } catch (err) {
      setCalendarError(err.message);
      if (err.message === t('settings.errors.signInAgain')) {
        router.push('/login');
      }
    } finally {
      setCalendarLoading(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    try {
      setCalendarLoading(true);
      setCalendarError(null);
      const headers = await buildAuthHeaders();
      const disconnectResponse = await fetch('/api/integrations/google-calendar/disconnect', {
        method: 'POST',
        headers,
        credentials: 'include',
      });

      if (!disconnectResponse.ok) {
        throw new Error(t('settings.errors.calendarDisconnectFailed'));
      }

      setCalendarStatus({ connected: false, expired: false });
    } catch (err) {
      setCalendarError(err.message);
      if (err.message === t('settings.errors.signInAgain')) {
        router.push('/login');
      }
    } finally {
      setCalendarLoading(false);
    }
  };

  const handleSave = (section) => {
    if (settings && settings[section]) {
      saveSettings(section, settings[section]);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingCard}>
          <div className={styles.spinner}></div>
            <h2>{t('settings.loadingTitle')}</h2>
            <p>{t('settings.loadingSubtitle')}</p>
        </div>
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div className={styles.container}>
        <div className={styles.errorCard}>
          <h2>{t('settings.errorTitle')}</h2>
          <p>{error}</p>
          <button onClick={fetchSettings} className={styles.primaryButton}>
            {t('settings.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerLeft}>
            <button 
              onClick={() => router.push('/dashboard')} 
              className={styles.backButton}
            >
              {t('settings.backToDashboard')}
            </button>
            <div className={styles.headerInfo}>
              <div className={styles.logoContainer}>
                <Image
                  src="/mlogo1.png"
                  alt={t('settings.logoAlt')}
                  width={40}
                  height={40}
                  className={styles.logo}
                />
              </div>
              <div>
                <h1 className={styles.title}>{t('settings.title')}</h1>
                <p className={styles.subtitle}>{t('settings.subtitle')}</p>
              </div>
            </div>
          </div>
          {successMessage && (
            <div className={styles.successAlert}>
              ✓ {successMessage}
            </div>
          )}
          {error && (
            <div className={styles.errorAlert}>
              ⚠ {error}
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={styles.tabNavigation}>
        {[
          { id: 'restaurant', label: t('settings.tabs.restaurant'), icon: '🏪' },
          ...(settings?.access ? [{ id: 'access', label: t('settings.tabs.access'), icon: '🔐' }] : []),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`${styles.tabButton} ${activeTab === tab.id ? styles.active : ''}`}
          >
            <span className={styles.tabIcon}>{tab.icon}</span>
            <span className={styles.tabLabel}>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className={styles.content}>
        {activeTab === 'restaurant' && (
          <RestaurantSettings 
            settings={settings?.restaurant || {}} 
            onChange={(field, value, subfield) => handleInputChange('restaurant', field, value, subfield)}
            onSave={() => handleSave('restaurant')}
            saving={saving}
          />
        )}
        
        {activeTab === 'access' && (
          <AccessSettings
            settings={settings?.access || {}}
            onChange={(field, value) => handleInputChange('access', field, value)}
            onSave={() => handleSave('access')}
            saving={saving}
          />
        )}
      </div>

      {/* Passcode Verification Modal */}
      <PasscodeModal
        isOpen={passcodeModal.isOpen}
        onClose={handlePasscodeClose}
        onVerify={handlePasscodeVerify}
        loading={passcodeVerifying}
        error={passcodeError}
      />
    </div>
  );
}

export default function SettingsPage() {
  const { t } = useLocale();
  return (
    <Suspense
      fallback={
        <div className={styles.container}>
          <div className={styles.loadingCard}>
            <div className={styles.spinner}></div>
            <h2>{t('settings.loadingTitle')}</h2>
            <p>{t('settings.loadingSubtitle')}</p>
          </div>
        </div>
      }
    >
      <SettingsPageContent />
    </Suspense>
  );
}

function CalendarSyncSettings({ status, loading, error, onConnect, onDisconnect, onRefresh }) {
  const { t } = useLocale();
  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.calendar.title')}</h2>
        <p>{t('settings.calendar.subtitle')}</p>
      </div>

      <div className={styles.settingCard}>
        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h3>Google Calendar</h3>
            <p>
              {status.connected
                ? status.expired
                  ? t('settings.calendar.statusExpired')
                  : t('settings.calendar.statusConnected')
                : t('settings.calendar.statusDisconnected')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={onConnect}
              disabled={loading}
            >
              {status.connected ? t('settings.calendar.reconnect') : t('settings.calendar.connect')}
            </button>
            {status.connected && (
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={onDisconnect}
                disabled={loading}
              >
                {t('settings.calendar.disconnect')}
              </button>
            )}
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onRefresh}
              disabled={loading}
            >
              {t('settings.calendar.refresh')}
            </button>
          </div>
        </div>
        {error && (
          <p className={styles.errorAlert} style={{ marginTop: '0.75rem' }}>
            ⚠ {error}
          </p>
        )}
      </div>
    </div>
  );
}

// Restaurant Settings Component
function RestaurantSettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.restaurant.title')}</h2>
        <p>{t('settings.restaurant.subtitle')}</p>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.name')}</label>
          <input
            type="text"
            value={settings.name || ''}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder={t('settings.restaurant.namePlaceholder')}
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.phone')}</label>
          <input
            type="tel"
            value={settings.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder={t('settings.restaurant.phonePlaceholder')}
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.email')}</label>
          <input
            type="email"
            value={settings.email || ''}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder={t('settings.restaurant.emailPlaceholder')}
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.website')}</label>
          <input
            type="url"
            value={settings.website || ''}
            onChange={(e) => onChange('website', e.target.value)}
            placeholder={t('settings.restaurant.websitePlaceholder')}
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.address')}</label>
          <textarea
            value={settings.address || ''}
            onChange={(e) => onChange('address', e.target.value)}
            placeholder={t('settings.restaurant.addressPlaceholder')}
            rows="3"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.cuisine')}</label>
          <input
            type="text"
            value={settings.cuisine || ''}
            onChange={(e) => onChange('cuisine', e.target.value)}
            placeholder={t('settings.restaurant.cuisinePlaceholder')}
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.capacity')}</label>
          <input
            type="number"
            value={settings.capacity || 0}
            onChange={(e) => onChange('capacity', parseInt(e.target.value))}
            min="1"
            max="500"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.restaurant.priceRange')}</label>
          <select
            value={settings.priceRange || '$'}
            onChange={(e) => onChange('priceRange', e.target.value)}
          >
            <option value="$">{t('settings.restaurant.priceOptions.budget')}</option>
            <option value="$$">{t('settings.restaurant.priceOptions.moderate')}</option>
            <option value="$$$">{t('settings.restaurant.priceOptions.upscale')}</option>
            <option value="$$$$">{t('settings.restaurant.priceOptions.fineDining')}</option>
          </select>
        </div>
      </div>

      {/* Hours Section */}
      <div className={styles.hoursSection}>
        <h3>{t('settings.restaurant.hoursTitle')}</h3>
        {DAYS_OF_WEEK.map(day => {
          const dayHours = settings.hours?.[day] || { open: '11:00', close: '22:00', closed: false };
          return (
            <div key={day} className={styles.dayHours}>
              <div className={styles.dayName}>
                {t(`settings.days.${day}`)}
              </div>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={!dayHours.closed}
                  onChange={(e) => onChange('hours', { ...dayHours, closed: !e.target.checked }, day)}
                />
                {t('settings.restaurant.openLabel')}
              </label>
              {!dayHours.closed && (
                <>
                  <input
                    type="time"
                    value={dayHours.open}
                    onChange={(e) => onChange('hours', { ...dayHours, open: e.target.value }, day)}
                  />
                  <span>{t('settings.restaurant.toLabel')}</span>
                  <input
                    type="time"
                    value={dayHours.close}
                    onChange={(e) => onChange('hours', { ...dayHours, close: e.target.value }, day)}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      <button 
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.restaurant.save')}
      </button>
    </div>
  );
}

// Contact Settings Component
function ContactSettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  const contacts = Object.entries(settings);

  const addContact = () => {
    const newKey = `contact_${Date.now()}`;
    onChange(newKey, {
      name: '',
      phone: '',
      email: '',
      role: 'Staff',
      notifications: {
        whatsapp: false,
        sms: false,
        voice: false,
        emergency: false
      }
    });
  };

  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.contacts.title')}</h2>
        <p>{t('settings.contacts.subtitle')}</p>
        <button onClick={addContact} className={styles.secondaryButton}>
          {t('settings.contacts.add')}
        </button>
      </div>

      {contacts.map(([key, contact]) => (
        <div key={key} className={styles.contactCard}>
          <div className={styles.contactHeader}>
            <h3>{contact.name || t('settings.contacts.newContact')}</h3>
            <span className={styles.contactRole}>{contact.role}</span>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label>{t('settings.contacts.name')}</label>
              <input
                type="text"
                value={contact.name || ''}
                onChange={(e) => onChange(key, { ...contact, name: e.target.value })}
                placeholder={t('settings.contacts.namePlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.contacts.phone')}</label>
              <input
                type="tel"
                value={contact.phone || ''}
                onChange={(e) => onChange(key, { ...contact, phone: e.target.value })}
                placeholder={t('settings.contacts.phonePlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.contacts.email')}</label>
              <input
                type="email"
                value={contact.email || ''}
                onChange={(e) => onChange(key, { ...contact, email: e.target.value })}
                placeholder={t('settings.contacts.emailPlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.contacts.role')}</label>
              <select
                value={contact.role || 'Staff'}
                onChange={(e) => onChange(key, { ...contact, role: e.target.value })}
              >
                <option value="Owner">{t('settings.contacts.roles.owner')}</option>
                <option value="Manager">{t('settings.contacts.roles.manager')}</option>
                <option value="Staff">{t('settings.contacts.roles.staff')}</option>
                <option value="Support">{t('settings.contacts.roles.support')}</option>
                <option value="Chef">{t('settings.contacts.roles.chef')}</option>
              </select>
            </div>
          </div>

          <div className={styles.notificationPrefs}>
            <h4>{t('settings.contacts.notifications')}</h4>
            <div className={styles.checkboxGrid}>
              {Object.entries(contact.notifications || {}).map(([type, enabled]) => (
                <label key={type} className={styles.checkbox}>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => onChange(key, {
                      ...contact,
                      notifications: {
                        ...contact.notifications,
                        [type]: e.target.checked
                      }
                    })}
                  />
                  {t(`settings.contacts.notificationTypes.${type}`)}
                </label>
              ))}
            </div>
          </div>
        </div>
      ))}

      <button 
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.contacts.save')}
      </button>
    </div>
  );
}

// AI Settings Component  
function AISettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  const provider = settings.aiProvider || settings.provider || 'openai';
  const displayModel = provider === 'openai'
    ? (settings.openaiModel || settings.model || 'gpt-4')
    : (settings.geminiModel || settings.model || 'gemini-1.5-flash');

  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.ai.title')}</h2>
        <p>{t('settings.ai.subtitle')}</p>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.inputGroup}>
          <label>{t('settings.ai.provider')}</label>
          <select
            value={provider}
            onChange={(e) => {
              onChange('aiProvider', e.target.value);
              onChange('provider', e.target.value);
            }}
          >
            <option value="gemini">{t('settings.ai.providers.gemini')}</option>
            <option value="openai">{t('settings.ai.providers.openai')}</option>
          </select>
          <small className={styles.helperText}>{t('settings.ai.providerHelp')}</small>
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.ai.model')}</label>
          <select
            value={displayModel}
            onChange={(e) => {
              const value = e.target.value;
              if (provider === 'openai') {
                onChange('openaiModel', value);
              } else {
                onChange('geminiModel', value);
              }
              onChange('model', value);
            }}
          >
            {provider === 'gemini' ? (
              <>
                <option value="gemini-1.5-flash">{t('settings.ai.models.geminiFlash')}</option>
                <option value="gemini-1.5-pro">{t('settings.ai.models.geminiPro')}</option>
              </>
            ) : (
              <>
                <option value="gpt-3.5-turbo">{t('settings.ai.models.gpt35')}</option>
                <option value="gpt-4">{t('settings.ai.models.gpt4')}</option>
                <option value="gpt-4-turbo">{t('settings.ai.models.gpt4Turbo')}</option>
              </>
            )}
          </select>
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.ai.temperatureLabel', { value: settings.temperature || 0.7 })}</label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={settings.temperature || 0.7}
            onChange={(e) => onChange('temperature', parseFloat(e.target.value))}
          />
          <small>{t('settings.ai.temperatureHelp')}</small>
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.ai.maxTokens')}</label>
          <input
            type="number"
            value={settings.maxTokens || 1000}
            onChange={(e) => onChange('maxTokens', parseInt(e.target.value))}
            min="100"
            max="4000"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.ai.systemPrompt')}</label>
          <textarea
            value={settings.systemPrompt || ''}
            onChange={(e) => onChange('systemPrompt', e.target.value)}
            placeholder={t('settings.ai.systemPromptPlaceholder')}
            rows="4"
          />
        </div>
      </div>

      {/* Personality Settings */}
      <div className={styles.personalitySection}>
        <h3>{t('settings.ai.personalityTitle')}</h3>
        <div className={styles.formGrid}>
          <div className={styles.inputGroup}>
            <label>{t('settings.ai.personalityTone')}</label>
            <select
              value={settings.personality?.tone || 'friendly'}
              onChange={(e) => onChange('personality', e.target.value, 'tone')}
            >
              <option value="professional">{t('settings.ai.tone.professional')}</option>
              <option value="friendly">{t('settings.ai.tone.friendly')}</option>
              <option value="casual">{t('settings.ai.tone.casual')}</option>
              <option value="formal">{t('settings.ai.tone.formal')}</option>
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label>{t('settings.ai.responseStyle')}</label>
            <select
              value={settings.personality?.responseStyle || 'concise'}
              onChange={(e) => onChange('personality', e.target.value, 'responseStyle')}
            >
              <option value="concise">{t('settings.ai.responseStyles.concise')}</option>
              <option value="detailed">{t('settings.ai.responseStyles.detailed')}</option>
              <option value="conversational">{t('settings.ai.responseStyles.conversational')}</option>
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label>{t('settings.ai.language')}</label>
            <select
              value={settings.personality?.language || 'en'}
              onChange={(e) => onChange('personality', e.target.value, 'language')}
            >
              <option value="en">{t('settings.ai.languages.en')}</option>
              <option value="es">{t('settings.ai.languages.es')}</option>
              <option value="fr">{t('settings.ai.languages.fr')}</option>
            </select>
          </div>
        </div>

        <div className={styles.checkboxGrid}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={settings.personality?.useEmojis || false}
              onChange={(e) => onChange('personality', e.target.checked, 'useEmojis')}
            />
            {t('settings.ai.useEmojis')}
          </label>
        </div>
      </div>

      {/* Capabilities */}
      <div className={styles.capabilitiesSection}>
        <h3>{t('settings.ai.capabilitiesTitle')}</h3>
        <div className={styles.checkboxGrid}>
          {Object.entries(settings.capabilities || {}).map(([capability, enabled]) => (
            <label key={capability} className={styles.checkbox}>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => onChange('capabilities', e.target.checked, capability)}
              />
              {t(`settings.ai.capabilities.${capability}`)}
            </label>
          ))}
        </div>
      </div>

      <button 
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.ai.save')}
      </button>
    </div>
  );
}

// Communication Settings Component
function CommunicationSettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.communication.title')}</h2>
        <p>{t('settings.communication.subtitle')}</p>
      </div>

      {/* WhatsApp Settings */}
      <div className={styles.channelCard}>
        <div className={styles.channelHeader}>
          <h3>{t('settings.communication.whatsappTitle')}</h3>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.whatsapp?.enabled || false}
              onChange={(e) => onChange('whatsapp', e.target.checked, 'enabled')}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {settings.whatsapp?.enabled && (
          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label>{t('settings.communication.whatsapp.businessAccountId')}</label>
              <input
                type="text"
                value={settings.whatsapp?.businessAccountId || ''}
                onChange={(e) => onChange('whatsapp', e.target.value, 'businessAccountId')}
                placeholder={t('settings.communication.whatsapp.businessAccountPlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.whatsapp.phoneNumberId')}</label>
              <input
                type="text"
                value={settings.whatsapp?.phoneNumberId || ''}
                onChange={(e) => onChange('whatsapp', e.target.value, 'phoneNumberId')}
                placeholder={t('settings.communication.whatsapp.phoneNumberPlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.whatsapp.webhookUrl')}</label>
              <input
                type="url"
                value={settings.whatsapp?.webhookUrl || ''}
                onChange={(e) => onChange('whatsapp', e.target.value, 'webhookUrl')}
                placeholder={t('settings.communication.whatsapp.webhookPlaceholder')}
              />
            </div>

            <div className={styles.checkboxGrid}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.whatsapp?.autoRespond || false}
                  onChange={(e) => onChange('whatsapp', e.target.checked, 'autoRespond')}
                />
                {t('settings.communication.whatsapp.autoRespond')}
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.whatsapp?.businessHours || false}
                  onChange={(e) => onChange('whatsapp', e.target.checked, 'businessHours')}
                />
                {t('settings.communication.whatsapp.businessHours')}
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Voice & SMS (carrier-agnostic) */}
      <div className={styles.channelCard}>
        <div className={styles.channelHeader}>
          <h3>{t('settings.communication.voiceSmsTitle')}</h3>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.telnyx?.enabled || false}
              onChange={(e) => onChange('telnyx', e.target.checked, 'enabled')}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {settings.telnyx?.enabled && (
          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label>{t('settings.communication.voiceSms.apiKey')}</label>
              <input
                type="password"
                value={settings.telnyx?.apiKey || ''}
                onChange={(e) => onChange('telnyx', e.target.value, 'apiKey')}
                placeholder={t('settings.communication.voiceSms.apiKeyPlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.voiceSms.connectionId')}</label>
              <input
                type="text"
                value={settings.telnyx?.connectionId || ''}
                onChange={(e) => onChange('telnyx', e.target.value, 'connectionId')}
                placeholder={t('settings.communication.voiceSms.connectionPlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.voiceSms.inboundNumber')}</label>
              <input
                type="tel"
                value={settings.telnyx?.phoneNumber || ''}
                onChange={(e) => onChange('telnyx', e.target.value, 'phoneNumber')}
                placeholder={t('settings.communication.voiceSms.inboundNumberPlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.voiceSms.voiceLanguage')}</label>
              <select
                value={settings.telnyx?.voice?.language || 'en-US'}
                onChange={(e) => onChange('telnyx', { ...settings.telnyx.voice, language: e.target.value }, 'voice')}
              >
                <option value="en-US">{t('settings.communication.voiceSms.languages.enUS')}</option>
                <option value="es-ES">{t('settings.communication.voiceSms.languages.es')}</option>
                <option value="fr-FR">{t('settings.communication.voiceSms.languages.fr')}</option>
              </select>
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.voiceSms.voiceType')}</label>
              <select
                value={settings.telnyx?.voice?.voice || 'standard-female'}
                onChange={(e) => onChange('telnyx', { ...settings.telnyx.voice, voice: e.target.value }, 'voice')}
              >
                <option value="standard-female">{t('settings.communication.voiceSms.voiceTypes.female')}</option>
                <option value="standard-male">{t('settings.communication.voiceSms.voiceTypes.male')}</option>
              </select>
            </div>

            <div className={styles.checkboxGrid}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.telnyx?.voice?.enabled || false}
                  onChange={(e) => onChange('telnyx', { ...settings.telnyx.voice, enabled: e.target.checked }, 'voice')}
                />
                {t('settings.communication.voiceSms.enableVoice')}
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.telnyx?.sms?.enabled || false}
                  onChange={(e) => onChange('telnyx', { ...settings.telnyx.sms, enabled: e.target.checked }, 'sms')}
                />
                {t('settings.communication.voiceSms.enableSms')}
              </label>
            </div>
            <div className={styles.inputGroup}>
              <small className={styles.helperText}>{t('settings.communication.voiceSms.helper')}</small>
            </div>
          </div>
        )}
      </div>

      {/* Email Settings */}
      <div className={styles.channelCard}>
        <div className={styles.channelHeader}>
          <h3>{t('settings.communication.emailTitle')}</h3>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.email?.enabled || false}
              onChange={(e) => onChange('email', e.target.checked, 'enabled')}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {settings.email?.enabled && (
          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label>{t('settings.communication.email.host')}</label>
              <input
                type="text"
                value={settings.email?.host || ''}
                onChange={(e) => onChange('email', e.target.value, 'host')}
                placeholder={t('settings.communication.email.hostPlaceholder')}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.email.port')}</label>
              <input
                type="number"
                value={settings.email?.port || 587}
                onChange={(e) => onChange('email', parseInt(e.target.value), 'port')}
                min="1"
                max="65535"
              />
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.communication.email.from')}</label>
              <input
                type="email"
                value={settings.email?.from || ''}
                onChange={(e) => onChange('email', e.target.value, 'from')}
                placeholder={t('settings.communication.email.fromPlaceholder')}
              />
            </div>

            <div className={styles.checkboxGrid}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.email?.secure || false}
                  onChange={(e) => onChange('email', e.target.checked, 'secure')}
                />
                {t('settings.communication.email.secure')}
              </label>
            </div>
          </div>
        )}
      </div>

      <button 
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.communication.save')}
      </button>
    </div>
  );
}

// Booking Settings Component
function BookingSettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.booking.title')}</h2>
        <p>{t('settings.booking.subtitle')}</p>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.inputGroup}>
          <label>{t('settings.booking.maxAdvanceDays')}</label>
          <input
            type="number"
            value={settings.maxAdvanceDays || 30}
            onChange={(e) => onChange('maxAdvanceDays', parseInt(e.target.value))}
            min="1"
            max="365"
          />
          <small>{t('settings.booking.maxAdvanceHelp')}</small>
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.booking.minAdvanceHours')}</label>
          <input
            type="number"
            value={settings.minAdvanceHours || 2}
            onChange={(e) => onChange('minAdvanceHours', parseInt(e.target.value))}
            min="0"
            max="48"
          />
          <small>{t('settings.booking.minAdvanceHelp')}</small>
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.booking.maxPartySize')}</label>
          <input
            type="number"
            value={settings.maxPartySize || 12}
            onChange={(e) => onChange('maxPartySize', parseInt(e.target.value))}
            min="1"
            max="50"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.booking.defaultDuration')}</label>
          <input
            type="number"
            value={settings.defaultDuration || 90}
            onChange={(e) => onChange('defaultDuration', parseInt(e.target.value))}
            min="30"
            max="240"
            step="15"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.booking.reminderHours')}</label>
          <input
            type="number"
            value={settings.reminderHours || 24}
            onChange={(e) => onChange('reminderHours', parseInt(e.target.value))}
            min="1"
            max="168"
          />
        </div>
      </div>

      <div className={styles.checkboxGrid}>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.confirmationRequired || false}
            onChange={(e) => onChange('confirmationRequired', e.target.checked)}
          />
          {t('settings.booking.requireConfirmation')}
        </label>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.waitlistEnabled || false}
            onChange={(e) => onChange('waitlistEnabled', e.target.checked)}
          />
          {t('settings.booking.enableWaitlist')}
        </label>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.onlineBookingEnabled || false}
            onChange={(e) => onChange('onlineBookingEnabled', e.target.checked)}
          />
          {t('settings.booking.enableOnline')}
        </label>
      </div>

      <button 
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.booking.save')}
      </button>
    </div>
  );
}

// Notification Settings Component
function NotificationSettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  const notificationTypes = [
    { key: 'newBooking', label: t('settings.notifications.types.newBooking'), description: t('settings.notifications.descriptions.newBooking') },
    { key: 'cancellation', label: t('settings.notifications.types.cancellation'), description: t('settings.notifications.descriptions.cancellation') },
    { key: 'modification', label: t('settings.notifications.types.modification'), description: t('settings.notifications.descriptions.modification') },
    { key: 'reminder', label: t('settings.notifications.types.reminder'), description: t('settings.notifications.descriptions.reminder') },
    { key: 'emergency', label: t('settings.notifications.types.emergency'), description: t('settings.notifications.descriptions.emergency') }
  ];

  const channels = [
    { key: 'whatsapp', label: t('settings.notifications.channels.whatsapp'), icon: '📱' },
    { key: 'sms', label: t('settings.notifications.channels.sms'), icon: '💬' },
    { key: 'email', label: t('settings.notifications.channels.email'), icon: '📧' },
    { key: 'voice', label: t('settings.notifications.channels.voice'), icon: '📞' }
  ];

  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.notifications.title')}</h2>
        <p>{t('settings.notifications.subtitle')}</p>
      </div>

      <div className={styles.notificationMatrix}>
        <div className={styles.matrixHeader}>
          <div></div>
          {channels.map(channel => (
            <div key={channel.key} className={styles.channelHeader}>
              <span>{channel.icon}</span>
              <span>{channel.label}</span>
            </div>
          ))}
        </div>

        {notificationTypes.map(notification => (
          <div key={notification.key} className={styles.notificationRow}>
            <div className={styles.notificationInfo}>
              <h4>{notification.label}</h4>
              <p>{notification.description}</p>
            </div>
            {channels.map(channel => (
              <div key={channel.key} className={styles.channelToggle}>
                <label className={styles.checkbox}>
                  <input
                    type="checkbox"
                    checked={settings[notification.key]?.[channel.key] || false}
                    onChange={(e) => onChange(notification.key, e.target.checked, channel.key)}
                  />
                </label>
              </div>
            ))}
          </div>
        ))}
      </div>

      <button 
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.notifications.save')}
      </button>
    </div>
  );
}

// Access Settings Component
function AccessSettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.access.title')}</h2>
        <p>{t('settings.access.subtitle')}</p>
      </div>

      <div className={styles.settingCard}>
        <div className={styles.inputGroup}>
          <label>{t('settings.access.restaurantId')}</label>
          <input type="text" value={settings.restaurantId || ''} readOnly />
          <small>{t('settings.access.restaurantIdHelp')}</small>
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.access.restaurantSlug')}</label>
          <input type="text" value={settings.restaurantSlug || ''} readOnly />
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.access.passcode')}</label>
          <input
            type="password"
            value={settings.adminPasscode || ''}
            onChange={(e) => onChange('adminPasscode', e.target.value)}
            placeholder={t('settings.access.passcodePlaceholder')}
          />
          <small>{t('settings.access.passcodeHelp')}</small>
        </div>

        <div className={styles.inputGroup}>
          <label>{t('settings.access.lastPasscodeUpdate')}</label>
          <input type="text" value={settings.adminPasscodeUpdatedAt || t('settings.access.notSet')} readOnly />
        </div>
      </div>

      <button
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.access.save')}
      </button>
    </div>
  );
}

// Message Viewing Settings Component
function MessageViewingSettings({ settings, onChange, onSave, saving }) {
  const { t } = useLocale();
  return (
    <div className={styles.settingsSection}>
      <div className={styles.sectionHeader}>
        <h2>{t('settings.messageViewing.title')}</h2>
        <p>{t('settings.messageViewing.subtitle')}</p>
      </div>

      {/* Enable/Disable Message Viewing */}
      <div className={styles.settingCard}>
        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <h3>{t('settings.messageViewing.enableTitle')}</h3>
            <p>{t('settings.messageViewing.enableSubtitle')}</p>
          </div>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.enabled || false}
              onChange={(e) => onChange('enabled', e.target.checked)}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </div>

      {settings.enabled && (
        <>
          {/* Auto-Refresh Settings */}
          <div className={styles.settingCard}>
            <h3>{t('settings.messageViewing.autoRefreshTitle')}</h3>
            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <label>{t('settings.messageViewing.autoRefreshLabel')}</label>
                <p>{t('settings.messageViewing.autoRefreshHelp')}</p>
              </div>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={settings.autoRefresh || false}
                  onChange={(e) => onChange('autoRefresh', e.target.checked)}
                />
                <span className={styles.slider}></span>
              </label>
            </div>

            {settings.autoRefresh && (
              <div className={styles.inputGroup}>
                <label>{t('settings.messageViewing.refreshInterval')}</label>
                <input
                  type="number"
                  min="10"
                  max="300"
                  value={settings.refreshInterval || 30}
                  onChange={(e) => onChange('refreshInterval', parseInt(e.target.value))}
                  placeholder={t('settings.messageViewing.refreshIntervalPlaceholder')}
                />
                <small>{t('settings.messageViewing.refreshIntervalHelp')}</small>
              </div>
            )}
          </div>

          {/* Channel Filters */}
          <div className={styles.settingCard}>
            <h3>{t('settings.messageViewing.channelFiltersTitle')}</h3>
            <p className={styles.cardDescription}>
              {t('settings.messageViewing.channelFiltersSubtitle')}
            </p>
            
            <div className={styles.checkboxGrid}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.showSMS !== false}
                  onChange={(e) => onChange('showSMS', e.target.checked)}
                />
                {t('settings.messageViewing.showSms')}
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.showWhatsApp !== false}
                  onChange={(e) => onChange('showWhatsApp', e.target.checked)}
                />
                {t('settings.messageViewing.showWhatsapp')}
              </label>
            </div>
          </div>

          {/* Message Direction Filters */}
          <div className={styles.settingCard}>
            <h3>{t('settings.messageViewing.directionTitle')}</h3>
            <p className={styles.cardDescription}>
              {t('settings.messageViewing.directionSubtitle')}
            </p>
            
            <div className={styles.checkboxGrid}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.showInbound !== false}
                  onChange={(e) => onChange('showInbound', e.target.checked)}
                />
                {t('settings.messageViewing.showInbound')}
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.showOutbound !== false}
                  onChange={(e) => onChange('showOutbound', e.target.checked)}
                />
                {t('settings.messageViewing.showOutbound')}
              </label>
            </div>
          </div>

          {/* Bot vs Manual Filter */}
          <div className={styles.settingCard}>
            <h3>{t('settings.messageViewing.botManualTitle')}</h3>
            <p className={styles.cardDescription}>
              {t('settings.messageViewing.botManualSubtitle')}
            </p>
            
            <div className={styles.checkboxGrid}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.showBotMessages !== false}
                  onChange={(e) => onChange('showBotMessages', e.target.checked)}
                />
                {t('settings.messageViewing.showBot')}
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.showManualMessages !== false}
                  onChange={(e) => onChange('showManualMessages', e.target.checked)}
                />
                {t('settings.messageViewing.showManual')}
              </label>
            </div>
          </div>

          {/* Privacy & Data Retention */}
          <div className={styles.settingCard}>
            <h3>{t('settings.messageViewing.privacyTitle')}</h3>
            <p className={styles.cardDescription}>
              {t('settings.messageViewing.privacySubtitle')}
            </p>

            <div className={styles.inputGroup}>
              <label>{t('settings.messageViewing.retentionLabel')}</label>
              <select
                value={settings.retentionDays || 90}
                onChange={(e) => onChange('retentionDays', parseInt(e.target.value))}
              >
                <option value="7">{t('settings.messageViewing.retentionOptions.days7')}</option>
                <option value="30">{t('settings.messageViewing.retentionOptions.days30')}</option>
                <option value="60">{t('settings.messageViewing.retentionOptions.days60')}</option>
                <option value="90">{t('settings.messageViewing.retentionOptions.days90')}</option>
                <option value="180">{t('settings.messageViewing.retentionOptions.days180')}</option>
                <option value="365">{t('settings.messageViewing.retentionOptions.days365')}</option>
              </select>
              <small>{t('settings.messageViewing.retentionHelp')}</small>
            </div>

            <div className={styles.checkboxGrid}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.anonymizePhoneNumbers !== false}
                  onChange={(e) => onChange('anonymizePhoneNumbers', e.target.checked)}
                />
                {t('settings.messageViewing.anonymize')}
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={settings.gdprCompliant !== false}
                  onChange={(e) => onChange('gdprCompliant', e.target.checked)}
                />
                {t('settings.messageViewing.gdprMode')}
              </label>
            </div>
          </div>

          {/* Display Preferences */}
          <div className={styles.settingCard}>
            <h3>{t('settings.messageViewing.displayTitle')}</h3>
            
            <div className={styles.inputGroup}>
              <label>{t('settings.messageViewing.messagesPerPage')}</label>
              <select
                value={settings.messagesPerPage || 50}
                onChange={(e) => onChange('messagesPerPage', parseInt(e.target.value))}
              >
                <option value="25">{t('settings.messageViewing.pageSizeOptions.25')}</option>
                <option value="50">{t('settings.messageViewing.pageSizeOptions.50')}</option>
                <option value="100">{t('settings.messageViewing.pageSizeOptions.100')}</option>
                <option value="200">{t('settings.messageViewing.pageSizeOptions.200')}</option>
              </select>
            </div>

            <div className={styles.inputGroup}>
              <label>{t('settings.messageViewing.defaultView')}</label>
              <select
                value={settings.defaultView || 'conversations'}
                onChange={(e) => onChange('defaultView', e.target.value)}
              >
                <option value="conversations">{t('settings.messageViewing.defaultViewOptions.conversations')}</option>
                <option value="messages">{t('settings.messageViewing.defaultViewOptions.messages')}</option>
              </select>
            </div>
          </div>

          {/* GDPR Notice */}
          <div className={styles.gdprNotice}>
            <div className={styles.noticeIcon}>🔒</div>
            <div className={styles.noticeContent}>
              <h4>{t('settings.messageViewing.gdprNoticeTitle')}</h4>
              <ul>
                <li>{t('settings.messageViewing.gdprNoticeItems.anonymized')}</li>
                <li>{t('settings.messageViewing.gdprNoticeItems.retention')}</li>
                <li>{t('settings.messageViewing.gdprNoticeItems.noSharing')}</li>
                <li>{t('settings.messageViewing.gdprNoticeItems.deletion')}</li>
                <li>{t('settings.messageViewing.gdprNoticeItems.audit')}</li>
              </ul>
            </div>
          </div>
        </>
      )}

      <button 
        onClick={onSave}
        disabled={saving}
        className={`${styles.primaryButton} ${saving ? styles.loading : ''}`}
      >
        {saving ? t('settings.saving') : t('settings.messageViewing.save')}
      </button>
    </div>
  );
}