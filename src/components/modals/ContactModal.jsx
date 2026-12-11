'use client';

import { useState, useEffect } from 'react';
import Modal from './Modal';
import { useLocale } from '../../contexts/LocaleContext';

export default function ContactModal({ isOpen, onClose, contact = null }) {
  const { t } = useLocale();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    whatsapp: '',
    role: 'staff',
    notifications: {
      reservations: true,
      emergencies: true,
      dailyReports: false,
      systemAlerts: true
    }
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState(null);

  useEffect(() => {
    if (contact) {
      setFormData({
        ...contact,
        whatsapp: contact.whatsapp || contact.phone
      });
    } else {
      setFormData({
        name: '',
        phone: '',
        email: '',
        whatsapp: '',
        role: 'staff',
        notifications: {
          reservations: true,
          emergencies: true,
          dailyReports: false,
          systemAlerts: true
        }
      });
    }
  }, [contact, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('notifications.')) {
      const notificationKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          [notificationKey]: checked
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }

    // Auto-fill WhatsApp with phone number if empty
    if (name === 'phone' && !formData.whatsapp) {
      setFormData(prev => ({
        ...prev,
        whatsapp: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          id: contact?.id
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save contact');
      }

      alert(t('modals.contact.success', { action: contact ? t('modals.contact.actions.updated') : t('modals.contact.actions.created') }));
      onClose();
      
    } catch (error) {
      console.error('Contact save error:', error);
      alert(`${t('modals.contact.errors.saveFailed')}: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const testCommunication = async (channel) => {
    const testPhone = formData.whatsapp || formData.phone;
    if (!testPhone) {
      alert(t('modals.contact.errors.missingPhone'));
      return;
    }

    setTestResults({ [channel]: 'testing...' });

    try {
      const response = await fetch('/api/communication/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: testPhone,
          message: t('modals.contact.testMessage', {
            channel,
            name: formData.name || t('modals.contact.placeholders.contact')
          }),
          channel: channel,
          priority: 'low'
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setTestResults(prev => ({ ...prev, [channel]: '✅ Success' }));
      } else {
        setTestResults(prev => ({ ...prev, [channel]: `❌ ${result.error}` }));
      }
    } catch (error) {
      setTestResults(prev => ({ ...prev, [channel]: `❌ ${error.message}` }));
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="contact-modal">
        <div className="modal-header">
          <h2 className="modal-title">
            {contact ? t('modals.contact.title.edit') : t('modals.contact.title.add')}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">{t('modals.contact.labels.name')} *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
                placeholder={t('modals.contact.placeholders.name')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('modals.contact.labels.role')}</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="form-select"
              >
                <option value="owner">{t('modals.contact.roles.owner')}</option>
                <option value="manager">{t('modals.contact.roles.manager')}</option>
                <option value="staff">{t('modals.contact.roles.staff')}</option>
                <option value="chef">{t('modals.contact.roles.chef')}</option>
                <option value="server">{t('modals.contact.roles.server')}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('modals.contact.labels.phone')} *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="form-input"
                placeholder={t('modals.contact.placeholders.phone')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('modals.contact.labels.whatsapp')}</label>
              <input
                type="tel"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleChange}
                className="form-input"
                placeholder={t('modals.contact.placeholders.phone')}
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">{t('modals.contact.labels.email')}</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                placeholder={t('modals.contact.placeholders.email')}
              />
            </div>
          </div>

          <div className="notifications-section">
            <h3 className="section-title">{t('modals.contact.sections.notifications')}</h3>
            <div className="checkbox-grid">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="notifications.reservations"
                  checked={formData.notifications.reservations}
                  onChange={handleChange}
                />
                <span>{t('modals.contact.notifications.reservations')}</span>
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="notifications.emergencies"
                  checked={formData.notifications.emergencies}
                  onChange={handleChange}
                />
                <span>{t('modals.contact.notifications.emergencies')}</span>
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="notifications.dailyReports"
                  checked={formData.notifications.dailyReports}
                  onChange={handleChange}
                />
                <span>{t('modals.contact.notifications.dailyReports')}</span>
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="notifications.systemAlerts"
                  checked={formData.notifications.systemAlerts}
                  onChange={handleChange}
                />
                <span>{t('modals.contact.notifications.systemAlerts')}</span>
              </label>
            </div>
          </div>

          <div className="test-section">
            <h3 className="section-title">{t('modals.contact.sections.testing')}</h3>
            <div className="test-buttons">
              <button
                type="button"
                onClick={() => testCommunication('whatsapp')}
                className="test-button whatsapp"
                disabled={!formData.whatsapp}
              >
                💬 {t('modals.contact.testButtons.whatsapp')}
                {testResults?.whatsapp && <span className="test-result">{testResults.whatsapp}</span>}
              </button>
              
              <button
                type="button"
                onClick={() => testCommunication('voice')}
                className="test-button voice"
                disabled={!formData.phone}
              >
                📞 {t('modals.contact.testButtons.voice')}
                {testResults?.voice && <span className="test-result">{testResults.voice}</span>}
              </button>
              
              <button
                type="button"
                onClick={() => testCommunication('sms')}
                className="test-button sms"
                disabled={!formData.phone}
              >
                📱 {t('modals.contact.testButtons.sms')}
                {testResults?.sms && <span className="test-result">{testResults.sms}</span>}
              </button>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="secondary-button"
              disabled={isSubmitting}
            >
              {t('modals.contact.actions.cancel')}
            </button>
            <button
              type="submit"
              className="primary-button"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t('modals.contact.actions.saving')
                : contact
                  ? t('modals.contact.actions.update')
                  : t('modals.contact.actions.add')}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .contact-modal {
          max-width: 600px;
          width: 90%;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-label {
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .form-input, .form-select {
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 0.9rem;
          transition: border-color 0.2s;
        }

        .form-input:focus, .form-select:focus {
          outline: none;
          border-color: #04043d;
        }

        .notifications-section, .test-section {
          margin: 2rem 0;
          padding: 1.5rem;
          background: #f9fafb;
          border-radius: 12px;
        }

        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: #374151;
          margin: 0 0 1rem 0;
        }

        .checkbox-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #374151;
        }

        .test-buttons {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .test-button {
          padding: 0.75rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
        }

        .test-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .test-button.whatsapp:not(:disabled):hover {
          border-color: #25d366;
          background: #25d366;
          color: white;
        }

        .test-button.voice:not(:disabled):hover {
          border-color: #04043d;
          background: #04043d;
          color: white;
        }

        .test-button.sms:not(:disabled):hover {
          border-color: #8b5cf6;
          background: #8b5cf6;
          color: white;
        }

        .test-result {
          font-size: 0.7rem;
          margin-top: 0.25rem;
        }

        .modal-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e5e7eb;
        }

        .primary-button, .secondary-button {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .primary-button {
          background: linear-gradient(90deg, #04043d 0%, #04043d 25%, #7b1627 65%, #af152f 100%);
          color: white;
          border: none;
        }

        .primary-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(4, 4, 61, 0.3);
        }

        .secondary-button {
          background: white;
          color: #6b7280;
          border: 1px solid #d1d5db;
        }

        .secondary-button:hover {
          background: #f9fafb;
        }

        @media (max-width: 640px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
          
          .checkbox-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </Modal>
  );
}