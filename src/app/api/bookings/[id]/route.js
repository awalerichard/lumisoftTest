import { NextResponse } from 'next/server';
import { getBookingService } from '../../../../lib/booking-service';
import { syncReservationWithPartners } from '../../../../server/services/reservation-integrations';
import {
  updateBookingInGoogleCalendar,
  cancelBookingInGoogleCalendar,
} from '../../../../server/services/google-calendar';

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
 * GET /api/bookings/[id] - Get a specific booking
 */
export async function GET(request, { params }) {
  try {
    const { id: bookingId } = await params;
    
    if (!bookingId) {
      return NextResponse.json({
        success: false,
        error: 'Booking ID is required',
      }, { status: 400 });
    }

    const bookingService = getBookingService(getRestaurantInfo());
    const booking = await bookingService.getBookingById(bookingId);

    if (!booking) {
      return NextResponse.json({
        success: false,
        error: 'Booking not found',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: booking,
    });

  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch booking',
    }, { status: 500 });
  }
}

/**
 * PUT /api/bookings/[id] - Update a booking
 */
export async function PUT(request, { params }) {
  try {
    const { id: bookingId } = await params;
    const updates = await request.json();

    if (!bookingId) {
      return NextResponse.json({
        success: false,
        error: 'Booking ID is required',
      }, { status: 400 });
    }

    const bookingService = getBookingService(getRestaurantInfo());
    let updatedBooking = await bookingService.updateBooking(bookingId, updates);

    if (!updatedBooking) {
      return NextResponse.json({
        success: false,
        error: 'Booking not found',
      }, { status: 404 });
    }

    await syncReservationWithPartners(updatedBooking, 'update');

    const calendarResult = await updateBookingInGoogleCalendar({
      booking: updatedBooking,
      restaurant: getRestaurantInfo(),
      authHeader: request.headers.get('authorization'),
    });

    if (calendarResult?.ok && calendarResult.eventId && !updatedBooking.googleEventId) {
      const updated = await bookingService.updateBooking(updatedBooking.id, {
        googleEventId: calendarResult.eventId,
      });
      if (updated) {
        updatedBooking = updated;
      }
    }

    return NextResponse.json({
      success: true,
      data: updatedBooking,
      message: 'Booking updated successfully',
    });

  } catch (error) {
    console.error('Error updating booking:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to update booking';
    const statusCode = errorMessage.includes('not available') ? 400 : 500;

    return NextResponse.json({
      success: false,
      error: errorMessage,
    }, { status: statusCode });
  }
}

/**
 * DELETE /api/bookings/[id] - Cancel a booking
 */
export async function DELETE(request, { params }) {
  try {
    const { id: bookingId } = await params;

    if (!bookingId) {
      return NextResponse.json({
        success: false,
        error: 'Booking ID is required',
      }, { status: 400 });
    }

    const bookingService = getBookingService(getRestaurantInfo());
    const cancelledBooking = await bookingService.cancelBooking(bookingId);

    if (!cancelledBooking) {
      return NextResponse.json({
        success: false,
        error: 'Booking not found',
      }, { status: 404 });
    }

    await syncReservationWithPartners(cancelledBooking, 'cancel');

    await cancelBookingInGoogleCalendar({
      booking: cancelledBooking,
      authHeader: request.headers.get('authorization'),
    });

    return NextResponse.json({
      success: true,
      message: 'Booking cancelled successfully',
    });

  } catch (error) {
    console.error('Error cancelling booking:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to cancel booking',
    }, { status: 500 });
  }
}