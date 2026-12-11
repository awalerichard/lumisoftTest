'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

const BookingContext = createContext(null);

/**
 * Booking Context Provider
 * Manages global booking state
 */
export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filters, setFilters] = useState({
    status: 'all',
    date: null,
  });

  const addBooking = useCallback((booking) => {
    setBookings(prev => [...prev, booking]);
  }, []);

  const updateBooking = useCallback((bookingId, updates) => {
    setBookings(prev =>
      prev.map(booking =>
        booking.id === bookingId ? { ...booking, ...updates } : booking
      )
    );
  }, []);

  const removeBooking = useCallback((bookingId) => {
    setBookings(prev => prev.filter(booking => booking.id !== bookingId));
  }, []);

  const getBookingsByDate = useCallback((date) => {
    return bookings.filter(booking => booking.date === date);
  }, [bookings]);

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const value = {
    bookings,
    selectedDate,
    filters,
    setSelectedDate,
    updateFilters,
    addBooking,
    updateBooking,
    removeBooking,
    getBookingsByDate,
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookingContext() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookingContext must be used within BookingProvider');
  }
  return context;
}
