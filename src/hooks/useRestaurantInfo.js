'use client';

import { useState, useEffect } from 'react';

/**
 * Custom hook for restaurant information
 * Fetches and manages restaurant details
 */
export function useRestaurantInfo() {
  const [info, setInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRestaurantInfo();
  }, []);

  const fetchRestaurantInfo = async () => {
    try {
      const response = await fetch('/api/restaurant/info');
      
      if (!response.ok) {
        throw new Error('Failed to fetch restaurant information');
      }

      const data = await response.json();
      setInfo(data);
    } catch (err) {
      setError(err.message);
      // Fallback to default info
      setInfo({
        name: 'Demo Restaurant',
        address: '123 Main St, City, State 12345',
        phone: '+1-555-0123',
        email: 'info@restaurant.com',
        hours: {
          Monday: '11:00 AM - 10:00 PM',
          Tuesday: '11:00 AM - 10:00 PM',
          Wednesday: '11:00 AM - 10:00 PM',
          Thursday: '11:00 AM - 10:00 PM',
          Friday: '11:00 AM - 11:00 PM',
          Saturday: '10:00 AM - 11:00 PM',
          Sunday: '10:00 AM - 9:00 PM',
        },
        cuisine: ['Italian', 'American'],
        description: 'A cozy neighborhood restaurant',
        priceRange: '$$',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    info,
    isLoading,
    error,
    refresh: fetchRestaurantInfo,
  };
}
