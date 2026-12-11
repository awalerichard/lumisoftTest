const { Router } = require('express');
const { requireDashboardAuth } = require('../middleware/admin-session');

const router = Router();

router.use(requireDashboardAuth);

const getRestaurantInfo = () => ({
  name: process.env.RESTAURANT_NAME || 'Demo Restaurant',
  address: process.env.RESTAURANT_ADDRESS || '123 Main St, City, State 12345',
  phone: process.env.RESTAURANT_PHONE || '+1-555-0123',
  email: process.env.RESTAURANT_EMAIL || 'info@restaurant.com',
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
  description: 'A cozy neighborhood restaurant serving fresh, locally-sourced dishes.',
  priceRange: '$$',
  capacity: 80,
  amenities: ['Outdoor Seating', 'Full Bar', 'Private Dining', 'Takeout', 'Delivery'],
  countryCode: process.env.RESTAURANT_COUNTRY || 'US',
  currency: process.env.RESTAURANT_CURRENCY || 'EUR',
  timezone: process.env.RESTAURANT_TIMEZONE || 'UTC',
});

let bookingModulePromise;

const loadBookingModule = async () => {
  if (!bookingModulePromise) {
    bookingModulePromise = import('../../lib/booking-service.js');
  }
  return bookingModulePromise;
};

const getBookingService = async () => {
  const mod = await loadBookingModule();
  return mod.getBookingService(getRestaurantInfo());
};

router.get('/', async (req, res) => {
  try {
    const dateParam = req.query?.date;
    const customerPhone = req.query?.customerPhone;
    const bookingService = await getBookingService();

    let bookings;

    if (customerPhone) {
      bookings = await bookingService.getBookingsByCustomer(customerPhone);
    } else if (dateParam) {
      const date = new Date(dateParam);
      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date format. Use YYYY-MM-DD',
        });
      }
      bookings = await bookingService.getBookings(date);
    } else {
      bookings = await bookingService.getBookings();
    }

    return res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings',
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body || {};
    const requiredFields = ['customerName', 'customerPhone', 'date', 'time', 'partySize'];
    const missingFields = requiredFields.filter((field) => !body[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    const bookingService = await getBookingService();
    const booking = await bookingService.createBooking(body);

    return res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully',
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to create booking';
    const statusCode = errorMessage.includes('not available') ||
      errorMessage.includes('Invalid') ||
      errorMessage.includes('Cannot create') ? 400 : 500;

    return res.status(statusCode).json({
      success: false,
      error: errorMessage,
    });
  }
});

module.exports = router;