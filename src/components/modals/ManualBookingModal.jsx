/**
 * Manual Booking Modal
 * Form for creating manual restaurant bookings with calendar integration
 */

'use client';

import { useState } from 'react';
import Modal from './Modal';
import { addToiOSCalendar, addToGoogleCalendar, detectPlatform } from '../../lib/calendar-utils';
import { useLocale } from '../../contexts/LocaleContext';

export default function ManualBookingModal({ isOpen, onClose, onSubmit }) {
  const { t } = useLocale();
  const [formData, setFormData] = useState({
    guestName: '',
    email: '',
    phone: '',
    partySize: 2,
    date: '',
    time: '',
    notes: '',
    addToCalendar: false,
    calendarType: detectPlatform() === 'ios' || detectPlatform() === 'mac' ? 'ios' : 'google'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Submit booking
      await onSubmit(formData);

      // Add to calendar if requested
      if (formData.addToCalendar) {
        const bookingDetails = {
          guestName: formData.guestName,
          partySize: formData.partySize,
          date: formData.date,
          time: formData.time,
          restaurantName: 'Your Restaurant',
          restaurantAddress: 'Restaurant Address',
          phone: formData.phone,
          notes: formData.notes
        };

        if (formData.calendarType === 'ios') {
          addToiOSCalendar(bookingDetails);
        } else {
          addToGoogleCalendar(bookingDetails);
        }
      }

      // Reset form
      setFormData({
        guestName: '',
        email: '',
        phone: '',
        partySize: 2,
        date: '',
        time: '',
        notes: '',
        addToCalendar: false,
        calendarType: detectPlatform() === 'ios' || detectPlatform() === 'mac' ? 'ios' : 'google'
      });

      onClose();
    } catch (error) {
      console.error('Error creating booking:', error);
      alert(t('modals.manualBooking.errors.createFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get today's date for min date attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('modals.manualBooking.title')} size="md" icon="➕">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Guest Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('modals.manualBooking.sections.guestInfo')}</h3>
          
          <div>
            <label htmlFor="guestName" className="block text-sm font-medium text-gray-700 mb-1">
              {t('modals.manualBooking.labels.guestName')} *
            </label>
            <input
              type="text"
              id="guestName"
              name="guestName"
              value={formData.guestName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              placeholder={t('modals.manualBooking.placeholders.guestName')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                {t('modals.manualBooking.labels.email')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
                placeholder={t('modals.manualBooking.placeholders.email')}
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                {t('modals.manualBooking.labels.phone')} *
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
                placeholder={t('modals.manualBooking.placeholders.phone')}
              />
            </div>
          </div>
        </div>

        {/* Booking Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('modals.manualBooking.sections.bookingDetails')}</h3>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="partySize" className="block text-sm font-medium text-gray-700 mb-1">
                {t('modals.manualBooking.labels.partySize')} *
              </label>
              <select
                id="partySize"
                name="partySize"
                value={formData.partySize}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              >
                {[...Array(20)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1} {i === 0 ? t('modals.manualBooking.labels.guest') : t('modals.manualBooking.labels.guests')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                {t('modals.manualBooking.labels.date')} *
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                min={today}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
                {t('modals.manualBooking.labels.time')} *
              </label>
              <input
                type="time"
                id="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
              {t('modals.manualBooking.labels.notes')}
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
              placeholder={t('modals.manualBooking.placeholders.notes')}
            />
          </div>
        </div>

        {/* Calendar Integration */}
        <div className="space-y-4 border-t pt-4">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="addToCalendar"
              name="addToCalendar"
              checked={formData.addToCalendar}
              onChange={handleChange}
              className="w-4 h-4 text-chiron-primary focus:ring-chiron-primary border-gray-300 rounded"
            />
            <label htmlFor="addToCalendar" className="ml-2 text-sm font-medium text-gray-700">
              {t('modals.manualBooking.labels.addToCalendar')}
            </label>
          </div>

          {formData.addToCalendar && (
            <div className="ml-6 space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="calendarType"
                  value="ios"
                  checked={formData.calendarType === 'ios'}
                  onChange={handleChange}
                  className="w-4 h-4 text-chiron-primary focus:ring-chiron-primary"
                />
                <span className="ml-2 text-sm text-gray-700">
                  📱 {t('modals.manualBooking.labels.iosCalendar')}
                </span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="calendarType"
                  value="google"
                  checked={formData.calendarType === 'google'}
                  onChange={handleChange}
                  className="w-4 h-4 text-chiron-primary focus:ring-chiron-primary"
                />
                <span className="ml-2 text-sm text-gray-700">
                  📅 {t('modals.manualBooking.labels.googleCalendar')}
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="modal-btn-group">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="modal-btn-secondary"
          >
            {t('modals.manualBooking.actions.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="modal-btn-primary"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin inline-block">⏳</span>
                {t('modals.manualBooking.actions.creating')}
              </>
            ) : (
              <>
                <span>✓</span>
                {t('modals.manualBooking.actions.create')}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
