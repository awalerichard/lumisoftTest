import { format, isAfter, isBefore, startOfDay, endOfDay, parse } from 'date-fns';

export class InMemoryBookingService {
  constructor(restaurantInfo) {
    this.bookings = new Map();
    this.restaurantInfo = restaurantInfo;
    
    // Seed demo data only when explicitly enabled
    const seedDemoData = process.env.SEED_DEMO_DATA === 'true';
    if (seedDemoData) {
      this.initializeSampleBookings();
    }
  }

  initializeSampleBookings() {
    const sampleBookings = [
      {
        id: 'booking_1',
        customerName: 'John Smith',
        customerPhone: '+1-555-0101',
        customerEmail: 'john@example.com',
        date: new Date(),
        time: '19:00',
        partySize: 4,
        specialRequests: 'Window seat preferred',
        status: 'confirmed',
        source: 'digital',
        countryCode: this.restaurantInfo?.countryCode || 'US',
        locale: 'en-US',
        createdAt: new Date(Date.now() - 86400000), // Yesterday
        updatedAt: new Date(Date.now() - 86400000),
      },
      {
        id: 'booking_2',
        customerName: 'Sarah Johnson',
        customerPhone: '+1-555-0102',
        date: new Date(),
        time: '20:00',
        partySize: 2,
        status: 'confirmed',
        source: 'digital',
        countryCode: this.restaurantInfo?.countryCode || 'US',
        locale: 'en-US',
        createdAt: new Date(Date.now() - 3600000), // 1 hour ago
        updatedAt: new Date(Date.now() - 3600000),
      },
    ];

    sampleBookings.forEach(booking => {
      this.bookings.set(booking.id, booking);
    });
  }

  async createBooking(request) {
    // Generate unique booking ID
    const bookingId = `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Parse the date and validate
    const bookingDate = new Date(request.date);
    if (isNaN(bookingDate.getTime())) {
      throw new Error('Invalid date provided');
    }

    // Validate time format (HH:MM)
    if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(request.time)) {
      throw new Error('Invalid time format. Use HH:MM format');
    }

    // Check availability
    const isAvailable = await this.checkAvailability(bookingDate, request.time, request.partySize);
    if (!isAvailable) {
      throw new Error('The requested time slot is not available');
    }

    // Validate party size
    if (request.partySize < 1 || request.partySize > 20) {
      throw new Error('Party size must be between 1 and 20 people');
    }

    // Validate booking is not in the past
    const bookingDateTime = parse(`${request.date} ${request.time}`, 'yyyy-MM-dd HH:mm', new Date());
    if (isBefore(bookingDateTime, new Date())) {
      throw new Error('Cannot create booking for past date/time');
    }

    const booking = {
      id: bookingId,
      customerName: request.customerName,
      customerPhone: request.customerPhone,
      customerEmail: request.customerEmail,
      date: bookingDate,
      time: request.time,
      partySize: request.partySize,
      specialRequests: request.specialRequests,
      status: 'pending',
      source: request.source || 'digital',
      countryCode: request.countryCode || this.restaurantInfo?.countryCode || 'US',
      locale: request.locale || 'en-US',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.bookings.set(bookingId, booking);
    return booking;
  }

  async getBookings(date) {
    const allBookings = Array.from(this.bookings.values());
    
    if (!date) {
      return allBookings.sort((a, b) => a.date.getTime() - b.date.getTime());
    }

    // Filter bookings for specific date
    const startOfRequestedDay = startOfDay(date);
    const endOfRequestedDay = endOfDay(date);

    return allBookings
      .filter(booking => 
        isAfter(booking.date, startOfRequestedDay) || 
        booking.date.getTime() === startOfRequestedDay.getTime()
      )
      .filter(booking => 
        isBefore(booking.date, endOfRequestedDay) || 
        booking.date.getTime() === endOfRequestedDay.getTime()
      )
      .sort((a, b) => {
        if (a.date.getTime() === b.date.getTime()) {
          return a.time.localeCompare(b.time);
        }
        return a.date.getTime() - b.date.getTime();
      });
  }

  async getBookingById(id) {
    return this.bookings.get(id) || null;
  }

  async updateBooking(id, updates) {
    const existing = this.bookings.get(id);
    if (!existing) {
      return null;
    }

    // If updating date/time, check availability
    if (updates.date || updates.time || updates.partySize) {
      const newDate = updates.date || existing.date;
      const newTime = updates.time || existing.time;
      const newPartySize = updates.partySize || existing.partySize;

      const isAvailable = await this.checkAvailability(newDate, newTime, newPartySize, id);
      if (!isAvailable) {
        throw new Error('The requested time slot is not available');
      }
    }

    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };

    this.bookings.set(id, updated);
    return updated;
  }

  async cancelBooking(id) {
    const booking = this.bookings.get(id);
    if (!booking) {
      return null;
    }

    const updated = {
      ...booking,
      status: 'cancelled',
      updatedAt: new Date(),
    };

    this.bookings.set(id, updated);
    return updated;
  }

  async checkAvailability(date, time, partySize, excludeBookingId) {
    try {
      // Check if restaurant is open on this day/time
      const dayOfWeek = format(date, 'EEEE');
      const restaurantHours = this.restaurantInfo.hours[dayOfWeek];
      
      if (!restaurantHours || restaurantHours.toLowerCase().includes('closed')) {
        return false;
      }

      // Parse restaurant hours (e.g., "11:00 AM - 10:00 PM")
      const hoursMatch = restaurantHours.match(/(\d{1,2}:\d{2}\s*(?:AM|PM))\s*-\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/i);
      if (!hoursMatch) {
        // If can't parse hours, assume available (fallback)
        console.warn(`Could not parse hours for ${dayOfWeek}: ${restaurantHours}`);
      } else {
        const [, openTime, closeTime] = hoursMatch;
        
        // Convert requested time to 12-hour format for comparison
        const [hours, minutes] = time.split(':').map(Number);
        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
        const requestedTime12h = `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
        
        // Simple time comparison (this could be made more robust)
        if (requestedTime12h < openTime || requestedTime12h > closeTime) {
          return false;
        }
      }

      // Check capacity constraints
      if (partySize > this.getMaxPartySize()) {
        return false;
      }

      // Check existing bookings for conflicts
      const dayBookings = await this.getBookings(date);
      const conflictingBookings = dayBookings.filter(booking => {
        // Exclude the booking we're updating
        if (excludeBookingId && booking.id === excludeBookingId) {
          return false;
        }

        // Only consider confirmed and pending bookings
        if (booking.status === 'cancelled') {
          return false;
        }

        // Check for time conflicts (within 1.5 hours)
        const bookingTimeMinutes = this.timeToMinutes(booking.time);
        const requestedTimeMinutes = this.timeToMinutes(time);
        const timeDifference = Math.abs(bookingTimeMinutes - requestedTimeMinutes);
        
        return timeDifference < 90; // 90 minutes buffer
      });

      // Calculate total party size for conflicting time slots
      const totalConflictingPartySize = conflictingBookings.reduce(
        (total, booking) => total + booking.partySize,
        0
      );

      // Check if adding this party would exceed capacity
      const availableCapacity = this.restaurantInfo.capacity - totalConflictingPartySize;
      return availableCapacity >= partySize;

    } catch (error) {
      console.error('Error checking availability:', error);
      return false;
    }
  }

  async getAvailableTimeSlots(date, partySize) {
    const dayOfWeek = format(date, 'EEEE');
    const restaurantHours = this.restaurantInfo.hours[dayOfWeek];
    
    if (!restaurantHours || restaurantHours.toLowerCase().includes('closed')) {
      return [];
    }

    // Generate possible time slots (every 30 minutes)
    const timeSlots = [];
    
    // Parse opening hours to get start and end times
    const hoursMatch = restaurantHours.match(/(\d{1,2}:\d{2})\s*(?:AM|PM)\s*-\s*(\d{1,2}:\d{2})\s*(?:AM|PM)/i);
    
    if (!hoursMatch) {
      // Default time slots if can't parse hours
      const defaultSlots = [
        '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
        '20:00', '20:30', '21:00', '21:30', '22:00'
      ];
      
      // Filter available slots
      const availableSlots = [];
      for (const slot of defaultSlots) {
        if (await this.checkAvailability(date, slot, partySize)) {
          availableSlots.push(slot);
        }
      }
      
      return availableSlots;
    }

    // Generate time slots based on restaurant hours
    const commonSlots = [
      '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
      '20:00', '20:30', '21:00', '21:30', '22:00'
    ];

    const availableSlots = [];
    for (const slot of commonSlots) {
      if (await this.checkAvailability(date, slot, partySize)) {
        availableSlots.push(slot);
      }
    }

    return availableSlots;
  }

  timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  getMaxPartySize() {
    // Could be configurable, for now use a reasonable default
    return Math.min(20, Math.floor(this.restaurantInfo.capacity / 4));
  }

  // Utility methods for booking management
  
  async getBookingsByCustomer(customerPhone) {
    const allBookings = Array.from(this.bookings.values());
    return allBookings
      .filter(booking => booking.customerPhone === customerPhone)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getBookingStats(startDate, endDate) {
    const allBookings = Array.from(this.bookings.values());
    
    let filteredBookings = allBookings;
    if (startDate && endDate) {
      filteredBookings = allBookings.filter(booking => 
        booking.date >= startDate && booking.date <= endDate
      );
    }

    const stats = {
      total: filteredBookings.length,
      pending: filteredBookings.filter(b => b.status === 'pending').length,
      confirmed: filteredBookings.filter(b => b.status === 'confirmed').length,
      cancelled: filteredBookings.filter(b => b.status === 'cancelled').length,
      completed: filteredBookings.filter(b => b.status === 'completed').length,
      averagePartySize: filteredBookings.length > 0 
        ? filteredBookings.reduce((sum, b) => sum + b.partySize, 0) / filteredBookings.length 
        : 0,
    };

    return stats;
  }

  async confirmBooking(id) {
    return this.updateBooking(id, { status: 'confirmed' });
  }

  async completeBooking(id) {
    return this.updateBooking(id, { status: 'completed' });
  }
}

// Export singleton instance
let bookingServiceInstance = null;

export function getBookingService(restaurantInfo) {
  if (!bookingServiceInstance && restaurantInfo) {
    bookingServiceInstance = new InMemoryBookingService(restaurantInfo);
  }
  
  if (!bookingServiceInstance) {
    throw new Error('BookingService not initialized. Please provide restaurant info.');
  }
  
  return bookingServiceInstance;
}