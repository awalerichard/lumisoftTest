/**
 * Calendar Integration Utilities
 * Provides functions to create calendar events for iOS Calendar and Google Calendar
 */

/**
 * Format date for iCalendar format (YYYYMMDDTHHMMSSZ)
 */
function formatICalDate(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

/**
 * Generate iCalendar (.ics) file content
 */
export function generateICalEvent({
  title,
  description,
  location,
  startTime,
  endTime,
  organizerEmail = 'support@chiron-ai.com',
  organizerName = 'Chiron AI Restaurant'
}) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const now = new Date();
  
  // Generate unique UID
  const uid = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@chiron-ai.com`;
  
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chiron AI//Restaurant Booking System//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatICalDate(now)}`,
    `DTSTART:${formatICalDate(start)}`,
    `DTEND:${formatICalDate(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    `ORGANIZER;CN=${organizerName}:mailto:${organizerEmail}`,
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Reminder: Booking in 15 minutes',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  
  return icsContent;
}

/**
 * Download iCalendar file for iOS Calendar or other calendar apps
 */
export function downloadICalFile({
  title,
  description,
  location,
  startTime,
  endTime,
  filename = 'booking.ics'
}) {
  const icsContent = generateICalEvent({
    title,
    description,
    location,
    startTime,
    endTime
  });
  
  // Create blob and download
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = filename;
  
  // Trigger download
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  window.URL.revokeObjectURL(link.href);
}

/**
 * Generate Google Calendar URL
 */
export function generateGoogleCalendarUrl({
  title,
  description,
  location,
  startTime,
  endTime
}) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  
  // Format: YYYYMMDDTHHmmssZ
  const formatGoogleDate = (date) => {
    return formatICalDate(date).replace(/[-:]/g, '');
  };
  
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    details: description,
    location: location,
    dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`
  });
  
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Open Google Calendar in new tab
 */
export function openGoogleCalendar({
  title,
  description,
  location,
  startTime,
  endTime
}) {
  const url = generateGoogleCalendarUrl({
    title,
    description,
    location,
    startTime,
    endTime
  });
  
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Create booking calendar event
 * Generates calendar event details for a restaurant booking
 */
export function createBookingCalendarEvent({
  guestName,
  partySize,
  date,
  time,
  restaurantName = 'Restaurant',
  restaurantAddress = 'Restaurant Location',
  phone = '+1 (555) 123-4567',
  notes = ''
}) {
  // Parse date and time to create start datetime
  const [hours, minutes] = time.split(':');
  const startDate = new Date(date);
  startDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
  
  // Assume 2-hour booking duration
  const endDate = new Date(startDate);
  endDate.setHours(startDate.getHours() + 2);
  
  const title = `Restaurant Booking - ${restaurantName}`;
  const description = [
    `Reservation for ${guestName}`,
    `Party Size: ${partySize} guests`,
    `Contact: ${phone}`,
    notes ? `\nNotes: ${notes}` : '',
    '\n---',
    'Powered by Chiron AI'
  ].filter(Boolean).join('\n');
  
  return {
    title,
    description,
    location: restaurantAddress,
    startTime: startDate.toISOString(),
    endTime: endDate.toISOString()
  };
}

/**
 * Add booking to iOS Calendar (downloads .ics file)
 */
export function addToiOSCalendar(bookingDetails) {
  const eventData = createBookingCalendarEvent(bookingDetails);
  downloadICalFile({
    ...eventData,
    filename: `booking-${bookingDetails.guestName.replace(/\s+/g, '-').toLowerCase()}.ics`
  });
}

/**
 * Add booking to Google Calendar (opens in new tab)
 */
export function addToGoogleCalendar(bookingDetails) {
  const eventData = createBookingCalendarEvent(bookingDetails);
  openGoogleCalendar(eventData);
}

/**
 * Detect user's device/platform
 */
export function detectPlatform() {
  const userAgent = navigator.userAgent || navigator.vendor || window.opera;
  
  // iOS detection
  if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
    return 'ios';
  }
  
  // Mac detection
  if (/Macintosh|MacIntel|MacPPC|Mac68K/.test(userAgent)) {
    return 'mac';
  }
  
  // Android detection
  if (/android/i.test(userAgent)) {
    return 'android';
  }
  
  return 'other';
}

/**
 * Smart calendar add - automatically detects platform and uses appropriate method
 */
export function addToCalendar(bookingDetails) {
  const platform = detectPlatform();
  
  // iOS and Mac users prefer .ics download
  if (platform === 'ios' || platform === 'mac') {
    addToiOSCalendar(bookingDetails);
  } else {
    // For other platforms, default to Google Calendar
    addToGoogleCalendar(bookingDetails);
  }
}
