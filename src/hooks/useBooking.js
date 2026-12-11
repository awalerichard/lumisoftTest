'use client';

import { useState, useCallback } from 'react';

/**
 * Custom hook for managing bookings
 * Handles create, read, update, delete operations
 */
export function useBooking() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch all bookings
   */
  const fetchBookings = useCallback(async (filters = {}) => {
    setIsLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await fetch(`/api/bookings?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }

      const data = await response.json();
      setBookings(data.bookings || []);
      return data.bookings;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Create a new booking
   */
  const createBooking = useCallback(async (bookingData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        throw new Error('Failed to create booking');
      }

      const data = await response.json();
      const newBooking = data.booking;

      setBookings(prev => [...prev, newBooking]);
      return newBooking;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Update an existing booking
   */
  const updateBooking = useCallback(async (bookingId, updates) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update booking');
      }

      const data = await response.json();
      const updatedBooking = data.booking;

      setBookings(prev =>
        prev.map(booking =>
          booking.id === bookingId ? updatedBooking : booking
        )
      );

      return updatedBooking;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Cancel a booking
   */
  const cancelBooking = useCallback(async (bookingId) => {
    return updateBooking(bookingId, { status: 'cancelled' });
  }, [updateBooking]);

  /**
   * Delete a booking
   */
  const deleteBooking = useCallback(async (bookingId) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete booking');
      }

      setBookings(prev => prev.filter(booking => booking.id !== bookingId));
      return true;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Check availability for a specific date/time
   */
  const checkAvailability = useCallback(async (date, time, partySize) => {
    try {
      const response = await fetch('/api/bookings/availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ date, time, partySize }),
      });

      if (!response.ok) {
        throw new Error('Failed to check availability');
      }

      const data = await response.json();
      return data.available;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, []);

  /**
   * Get booking by ID
   */
  const getBooking = useCallback((bookingId) => {
    return bookings.find(booking => booking.id === bookingId);
  }, [bookings]);

  /**
   * Get bookings for a specific date
   */
  const getBookingsByDate = useCallback((date) => {
    return bookings.filter(booking => booking.date === date);
  }, [bookings]);

  return {
    bookings,
    isLoading,
    error,
    fetchBookings,
    createBooking,
    updateBooking,
    cancelBooking,
    deleteBooking,
    checkAvailability,
    getBooking,
    getBookingsByDate,
  };
}
