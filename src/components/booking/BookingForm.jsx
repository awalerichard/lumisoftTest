'use client';

import React, { useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useBooking } from '../../hooks';

/**
 * BookingForm Component
 * Form for creating new bookings
 */
export default function BookingForm({ onSuccess, onCancel }) {
  const { t } = useLocale();
  const { createBooking, checkAvailability, isLoading } = useBooking();
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    partySize: 2,
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    specialRequests: '',
  });
  const [errors, setErrors] = useState({});
  const [isChecking, setIsChecking] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.date) newErrors.date = t('bookingForm.errors.dateRequired');
    if (!formData.time) newErrors.time = t('bookingForm.errors.timeRequired');
    if (!formData.partySize || formData.partySize < 1) newErrors.partySize = t('bookingForm.errors.partySizeMin');
    if (!formData.customerName) newErrors.customerName = t('bookingForm.errors.nameRequired');
    if (!formData.customerPhone) newErrors.customerPhone = t('bookingForm.errors.phoneRequired');
    if (formData.customerEmail && !/\S+@\S+\.\S+/.test(formData.customerEmail)) {
      newErrors.customerEmail = t('bookingForm.errors.invalidEmail');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    // Check availability first
    setIsChecking(true);
    const available = await checkAvailability(formData.date, formData.time, formData.partySize);
    setIsChecking(false);

    if (!available) {
      setErrors({ general: t('bookingForm.errors.unavailable') });
      return;
    }

    try {
      const booking = await createBooking(formData);
      
      if (onSuccess) {
        onSuccess(booking);
      }
    } catch (error) {
      setErrors({ general: error.message || t('bookingForm.errors.createFailed') });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-900">{t('bookingForm.title')}</h3>

      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {errors.general}
        </div>
      )}

      {/* Date and Time */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t('bookingForm.labels.date')} *
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            min={new Date().toISOString().split('T')[0]}
            className={`
              w-full px-4 py-3 rounded-lg border
              ${errors.date ? 'border-red-300' : 'border-gray-300'}
              focus:ring-2 focus:ring-chiron-primary focus:border-transparent
            `}
          />
          {errors.date && <p className="text-red-600 text-sm mt-1">{errors.date}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t('bookingForm.labels.time')} *
          </label>
          <input
            type="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            className={`
              w-full px-4 py-3 rounded-lg border
              ${errors.time ? 'border-red-300' : 'border-gray-300'}
              focus:ring-2 focus:ring-chiron-primary focus:border-transparent
            `}
          />
          {errors.time && <p className="text-red-600 text-sm mt-1">{errors.time}</p>}
        </div>
      </div>

      {/* Party Size */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {t('bookingForm.labels.partySize')} *
        </label>
        <input
          type="number"
          name="partySize"
          value={formData.partySize}
          onChange={handleChange}
          min="1"
          max="20"
          className={`
            w-full px-4 py-3 rounded-lg border
            ${errors.partySize ? 'border-red-300' : 'border-gray-300'}
            focus:ring-2 focus:ring-chiron-primary focus:border-transparent
          `}
        />
        {errors.partySize && <p className="text-red-600 text-sm mt-1">{errors.partySize}</p>}
      </div>

      {/* Customer Information */}
      <div className="space-y-4">
        <h4 className="font-semibold text-gray-900">{t('bookingForm.labels.customerInfo')}</h4>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t('bookingForm.labels.name')} *
          </label>
          <input
            type="text"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            placeholder={t('bookingForm.placeholders.name')}
            className={`
              w-full px-4 py-3 rounded-lg border
              ${errors.customerName ? 'border-red-300' : 'border-gray-300'}
              focus:ring-2 focus:ring-chiron-primary focus:border-transparent
            `}
          />
          {errors.customerName && <p className="text-red-600 text-sm mt-1">{errors.customerName}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t('bookingForm.labels.phone')} *
          </label>
          <input
            type="tel"
            name="customerPhone"
            value={formData.customerPhone}
            onChange={handleChange}
            placeholder={t('bookingForm.placeholders.phone')}
            className={`
              w-full px-4 py-3 rounded-lg border
              ${errors.customerPhone ? 'border-red-300' : 'border-gray-300'}
              focus:ring-2 focus:ring-chiron-primary focus:border-transparent
            `}
          />
          {errors.customerPhone && <p className="text-red-600 text-sm mt-1">{errors.customerPhone}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t('bookingForm.labels.emailOptional')}
          </label>
          <input
            type="email"
            name="customerEmail"
            value={formData.customerEmail}
            onChange={handleChange}
            placeholder={t('bookingForm.placeholders.email')}
            className={`
              w-full px-4 py-3 rounded-lg border
              ${errors.customerEmail ? 'border-red-300' : 'border-gray-300'}
              focus:ring-2 focus:ring-chiron-primary focus:border-transparent
            `}
          />
          {errors.customerEmail && <p className="text-red-600 text-sm mt-1">{errors.customerEmail}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t('bookingForm.labels.specialRequestsOptional')}
          </label>
          <textarea
            name="specialRequests"
            value={formData.specialRequests}
            onChange={handleChange}
            placeholder={t('bookingForm.placeholders.specialRequests')}
            rows={3}
            className="
              w-full px-4 py-3 rounded-lg border border-gray-300
              focus:ring-2 focus:ring-chiron-primary focus:border-transparent
              resize-none
            "
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={isLoading || isChecking}
          className="flex-1 chiron-btn-primary py-3 rounded-lg disabled:opacity-50"
        >
          {isChecking
            ? t('bookingForm.actions.checking')
            : isLoading
              ? t('bookingForm.actions.creating')
              : t('bookingForm.actions.create')}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="chiron-btn-secondary py-3 rounded-lg px-6"
          >
            {t('bookingForm.actions.cancel')}
          </button>
        )}
      </div>
    </form>
  );
}
