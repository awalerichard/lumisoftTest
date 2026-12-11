/**
 * Broadcast Message Modal
 * Send promotional messages to loyalty customers
 */

'use client';

import { useState } from 'react';
import Modal from './Modal';
import { useLocale } from '../../contexts/LocaleContext';

export default function BroadcastMessageModal({ isOpen, onClose, onSubmit }) {
  const { t } = useLocale();
  const [formData, setFormData] = useState({
    audience: 'loyalty',
    subject: '',
    message: '',
    channel: 'whatsapp',
    scheduleType: 'now',
    scheduleDate: '',
    scheduleTime: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [charCount, setCharCount] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'message') {
      setCharCount(value.length);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onSubmit(formData);
      
      // Reset form
      setFormData({
        audience: 'loyalty',
        subject: '',
        message: '',
        channel: 'whatsapp',
        scheduleType: 'now',
        scheduleDate: '',
        scheduleTime: ''
      });
      setCharCount(0);
      
      onClose();
    } catch (error) {
      console.error('Error sending broadcast:', error);
      alert(t('modals.broadcast.errors.sendFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('modals.broadcast.title')} size="lg" icon="📢">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Audience Selection */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('modals.broadcast.sections.audience')}</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="audience" className="block text-sm font-medium text-gray-700 mb-1">
                {t('modals.broadcast.labels.segment')} *
              </label>
              <select
                id="audience"
                name="audience"
                value={formData.audience}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              >
                <option value="all">{t('modals.broadcast.options.audience.all')}</option>
                <option value="loyalty">{t('modals.broadcast.options.audience.loyalty')}</option>
                <option value="vip">{t('modals.broadcast.options.audience.vip')}</option>
                <option value="recent">{t('modals.broadcast.options.audience.recent')}</option>
                <option value="inactive">{t('modals.broadcast.options.audience.inactive')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="channel" className="block text-sm font-medium text-gray-700 mb-1">
                {t('modals.broadcast.labels.channel')} *
              </label>
              <select
                id="channel"
                name="channel"
                value={formData.channel}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              >
                <option value="whatsapp">💬 {t('modals.broadcast.options.channel.whatsapp')}</option>
                <option value="sms">📱 {t('modals.broadcast.options.channel.sms')}</option>
                <option value="email">📧 {t('modals.broadcast.options.channel.email')}</option>
              </select>
            </div>
          </div>

          {/* Estimated Reach */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">👥</span>
              <div>
                <p className="text-sm font-medium text-blue-900">{t('modals.broadcast.labels.estimatedReach')}</p>
                <p className="text-xs text-blue-700">
                  {formData.audience === 'all' && t('modals.broadcast.estimated.all')}
                  {formData.audience === 'loyalty' && t('modals.broadcast.estimated.loyalty')}
                  {formData.audience === 'vip' && t('modals.broadcast.estimated.vip')}
                  {formData.audience === 'recent' && t('modals.broadcast.estimated.recent')}
                  {formData.audience === 'inactive' && t('modals.broadcast.estimated.inactive')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Message Content */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('modals.broadcast.sections.content')}</h3>
          
          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
              {t('modals.broadcast.labels.subject')}
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              placeholder={t('modals.broadcast.placeholders.subject')}
            />
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
              {t('modals.broadcast.labels.message')} *
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows={6}
              maxLength={500}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              placeholder={t('modals.broadcast.placeholders.message')}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>{t('modals.broadcast.helper')}</span>
              <span>{t('modals.broadcast.charCount', { count: charCount })}</span>
            </div>
          </div>

          {/* Message Preview */}
          {formData.message && (
            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
              <p className="text-xs font-medium text-gray-500 mb-2">{t('modals.broadcast.preview')}</p>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                {formData.subject && (
                  <p className="font-semibold text-gray-900 mb-2">{formData.subject}</p>
                )}
                <p className="text-gray-700 whitespace-pre-wrap">{formData.message}</p>
              </div>
            </div>
          )}
        </div>

        {/* Scheduling */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('modals.broadcast.sections.scheduling')}</h3>
          
          <div className="space-y-3">
            <label className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="scheduleType"
                value="now"
                checked={formData.scheduleType === 'now'}
                onChange={handleChange}
                className="w-4 h-4 text-chiron-primary focus:ring-chiron-primary"
              />
              <span className="ml-3 text-sm text-gray-700">
                <span className="font-medium">{t('modals.broadcast.scheduling.sendNow')}</span>
                <span className="block text-xs text-gray-500">{t('modals.broadcast.scheduling.sendNowHint')}</span>
              </span>
            </label>

            <label className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="scheduleType"
                value="scheduled"
                checked={formData.scheduleType === 'scheduled'}
                onChange={handleChange}
                className="w-4 h-4 text-chiron-primary focus:ring-chiron-primary"
              />
              <span className="ml-3 text-sm text-gray-700">
                <span className="font-medium">{t('modals.broadcast.scheduling.schedule')}</span>
                <span className="block text-xs text-gray-500">{t('modals.broadcast.scheduling.scheduleHint')}</span>
              </span>
            </label>

            {formData.scheduleType === 'scheduled' && (
              <div className="ml-7 grid grid-cols-2 gap-4 mt-3">
                <div>
                  <label htmlFor="scheduleDate" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('modals.broadcast.labels.date')} *
                  </label>
                  <input
                    type="date"
                    id="scheduleDate"
                    name="scheduleDate"
                    value={formData.scheduleDate}
                    onChange={handleChange}
                    min={today}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="scheduleTime" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('modals.broadcast.labels.time')} *
                  </label>
                  <input
                    type="time"
                    id="scheduleTime"
                    name="scheduleTime"
                    value={formData.scheduleTime}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="modal-btn-group">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="modal-btn-secondary"
          >
            {t('modals.broadcast.actions.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="modal-btn-primary"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin inline-block">⏳</span>
                {t('modals.broadcast.actions.sending')}
              </>
            ) : (
              <>
                <span>📢</span>
                {formData.scheduleType === 'now'
                  ? t('modals.broadcast.actions.send')
                  : t('modals.broadcast.actions.schedule')}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
