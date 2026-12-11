import { NextResponse } from 'next/server';
import { getBookingService } from '../../../lib/booking-service';
import { syncReservationWithPartners } from '../../../server/services/reservation-integrations';
import { syncBookingToGoogleCalendar } from '../../../server/services/google-calendar';
import { createClient } from '@supabase/supabase-js';

// Sample restaurant info - in production this would come from database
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

/**
 * GET /api/bookings - Get all bookings or bookings for a specific date
 */
export async function GET(request) {
  try {
    // Verify Supabase auth
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    const customerPhone = searchParams.get('customerPhone');

    const bookingService = getBookingService(getRestaurantInfo());

    let bookings;

    if (customerPhone) {
      // Get bookings for specific customer
      bookings = await bookingService.getBookingsByCustomer(customerPhone);
    } else if (dateParam) {
      // Get bookings for specific date
      const date = new Date(dateParam);
      if (isNaN(date.getTime())) {
        return NextResponse.json({
          success: false,
          error: 'Invalid date format. Use YYYY-MM-DD',
        }, { status: 400 });
      }
      bookings = await bookingService.getBookings(date);
    } else {
      // Get all bookings
      bookings = await bookingService.getBookings();
    }

    return NextResponse.json({
      success: true,
      data: bookings,
    });

  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch bookings',
    }, { status: 500 });
  }
}

/**
 * POST /api/bookings - Create a new booking
 */
export async function POST(request) {
  try {
    const body = await request.json();

    // Validate required fields
    const requiredFields = ['customerName', 'customerPhone', 'date', 'time', 'partySize'];
    const missingFields = requiredFields.filter(field => !body[field]);

    if (missingFields.length > 0) {
      return NextResponse.json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`,
      }, { status: 400 });
    }

    const bookingService = getBookingService(getRestaurantInfo());
    let booking = await bookingService.createBooking(body);
    await syncReservationWithPartners(booking, 'upsert');

    const calendarResult = await syncBookingToGoogleCalendar({
      booking,
      restaurant: getRestaurantInfo(),
      authHeader: request.headers.get('authorization'),
    });

    if (calendarResult?.ok && calendarResult.eventId) {
      const updated = await bookingService.updateBooking(booking.id, {
        googleEventId: calendarResult.eventId,
      });
      if (updated) {
        booking = updated;
      }
    }

    return NextResponse.json({
      success: true,
      data: booking,
      message: 'Booking created successfully',
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating booking:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to create booking';
    const statusCode = errorMessage.includes('not available') || 
                      errorMessage.includes('Invalid') || 
                      errorMessage.includes('Cannot create') ? 400 : 500;

    return NextResponse.json({
      success: false,
      error: errorMessage,
    }, { status: statusCode });
  }
}