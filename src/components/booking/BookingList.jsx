'use client';

import React, { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useBooking } from '../../hooks';

/**
 * BookingList Component
 * Displays list of bookings with filtering
 */
export default function BookingList({ filters = {} }) {
  const { t } = useLocale();
  const { bookings, fetchBookings, cancelBooking, deleteBooking, isLoading } = useBooking();
  const [selectedBooking, setSelectedBooking] = useState(null);

  const getStatusLabel = (status) => {
    const label = t(`bookingList.status.${status}`);
    return label.startsWith('bookingList.status.') ? status : label;
  };

  useEffect(() => {
    fetchBookings(filters);
  }, [filters, fetchBookings]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const handleCancel = async (bookingId) => {
    if (confirm(t('bookingList.confirm.cancel'))) {
      try {
        await cancelBooking(bookingId);
      } catch (error) {
        alert(`${t('bookingList.errors.cancelFailed')}: ${error.message}`);
      }
    }
  };

  const handleDelete = async (bookingId) => {
    if (confirm(t('bookingList.confirm.delete'))) {
      try {
        await deleteBooking(bookingId);
      } catch (error) {
        alert(`${t('bookingList.errors.deleteFailed')}: ${error.message}`);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chiron-primary"></div>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-6xl mb-4 block">📅</span>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('bookingList.emptyTitle')}</h3>
        <p className="text-gray-600">{t('bookingList.emptySubtitle')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => (
        <div
          key={booking.id}
          className="chiron-card border border-gray-200 hover:shadow-lg transition-shadow duration-200"
        >
          <div className="flex items-start justify-between">
            {/* Booking Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h4 className="text-lg font-semibold text-gray-900">
                  {booking.customerName}
                </h4>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusColor(booking.status)}`}>
                  {getStatusLabel(booking.status)}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 mb-1">
                    <span className="font-semibold">📅 {t('bookingList.labels.date')}:</span> {booking.date}
                  </p>
                  <p className="text-gray-600 mb-1">
                    <span className="font-semibold">🕐 {t('bookingList.labels.time')}:</span> {booking.time}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-semibold">👥 {t('bookingList.labels.partySize')}:</span> {booking.partySize}
                  </p>
                </div>

                <div>
                  <p className="text-gray-600 mb-1">
                    <span className="font-semibold">📞 {t('bookingList.labels.phone')}:</span> {booking.customerPhone}
                  </p>
                  {booking.customerEmail && (
                    <p className="text-gray-600 mb-1">
                      <span className="font-semibold">📧 {t('bookingList.labels.email')}:</span> {booking.customerEmail}
                    </p>
                  )}
                </div>
              </div>

              {booking.specialRequests && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">💬 {t('bookingList.labels.specialRequests')}:</span>
                    <br />
                    {booking.specialRequests}
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 ml-4">
              <button
                onClick={() => setSelectedBooking(booking)}
                className="chiron-btn-secondary text-sm px-4 py-2"
                  title={t('bookingList.actions.view')}
              >
                  👁️ {t('bookingList.actions.view')}
              </button>

              {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                <button
                  onClick={() => handleCancel(booking.id)}
                  className="chiron-btn-secondary text-sm px-4 py-2 border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                  title={t('bookingList.actions.cancel')}
                >
                  ❌ {t('bookingList.actions.cancel')}
                </button>
              )}

              <button
                onClick={() => handleDelete(booking.id)}
                className="chiron-btn-secondary text-sm px-4 py-2 border-red-300 text-red-700 hover:bg-red-50"
                  title={t('bookingList.actions.delete')}
              >
                  🗑️ {t('bookingList.actions.delete')}
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Booking Details Modal (placeholder) */}
      {selectedBooking && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="chiron-card max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold mb-4">{t('bookingList.detailsTitle')}</h3>
            <pre className="text-sm bg-gray-100 p-4 rounded-lg overflow-auto">
              {JSON.stringify(selectedBooking, null, 2)}
            </pre>
            <button
              onClick={() => setSelectedBooking(null)}
              className="chiron-btn-primary mt-4"
            >
              {t('bookingList.actions.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
