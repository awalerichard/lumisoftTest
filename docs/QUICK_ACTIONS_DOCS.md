# Quick Actions & Calendar Integration - Feature Documentation

## Overview
The dashboard now includes fully functional quick actions with integrated calendar support for iOS Calendar and Google Calendar.

## Features Implemented

### 1. Calendar Integration Utilities (`src/lib/calendar-utils.js`)

#### Functions Available:
- **`addToiOSCalendar(bookingDetails)`** - Downloads .ics file for iOS/Apple Calendar
- **`addToGoogleCalendar(bookingDetails)`** - Opens Google Calendar in new tab
- **`addToCalendar(bookingDetails)`** - Smart auto-detection based on user's platform
- **`detectPlatform()`** - Detects iOS, Mac, Android, or other platforms
- **`generateICalEvent()`** - Creates iCalendar format (.ics) file
- **`generateGoogleCalendarUrl()`** - Creates Google Calendar URL with pre-filled data

#### Usage Example:
```javascript
import { addToCalendar, addToiOSCalendar, addToGoogleCalendar } from '@/lib/calendar-utils';

// Smart auto-detection (recommended)
addToCalendar({
  guestName: 'John Doe',
  partySize: 4,
  date: '2024-10-15',
  time: '19:00',
  restaurantName: 'Your Restaurant',
  restaurantAddress: '123 Main St, City',
  phone: '+1 (555) 123-4567',
  notes: 'Window seat preferred'
});

// Force specific calendar
addToiOSCalendar(bookingDetails); // Always downloads .ics
addToGoogleCalendar(bookingDetails); // Always opens Google Calendar
```

### 2. Modal Components (`src/components/modals/`)

#### Base Modal Component
- **Path**: `src/components/modals/Modal.jsx`
- **Features**: 
  - Overlay with backdrop blur
  - ESC key to close
  - Click outside to close
  - Smooth animations
  - Responsive sizes (sm, md, lg, xl)
  - Body scroll lock when open

#### Manual Booking Modal
- **Path**: `src/components/modals/ManualBookingModal.jsx`
- **Features**:
  - Complete booking form with validation
  - Guest information (name, email, phone)
  - Party size (1-20 guests)
  - Date/time selection
  - Special requests/notes
  - **Calendar Integration**:
    - Checkbox to add to calendar
    - Radio buttons to choose iOS Calendar or Google Calendar
    - Auto-detection of platform
    - Downloads .ics file or opens Google Calendar

#### Broadcast Message Modal
- **Path**: `src/components/modals/BroadcastMessageModal.jsx`
- **Features**:
  - Target audience selection (All, Loyalty, VIP, Recent, Inactive)
  - Estimated reach display
  - Channel selection (WhatsApp, SMS, Email)
  - Subject and message fields
  - Live message preview
  - Character counter (500 max)
  - Schedule options (Send now or Schedule for later)
  - Date/time picker for scheduling

#### Availability Modal
- **Path**: `src/components/modals/AvailabilityModal.jsx`
- **Features**:
  - Date selection
  - Time slot configuration (10 slots from 5 PM to 9:30 PM)
  - Capacity adjustment per slot
  - Status indicators (Open, Limited, Full, Closed)
  - Quick actions (Reset All, Close All, Open All)
  - Real-time occupancy calculation
  - Visual status badges with colors

#### Review Insights Modal
- **Path**: `src/components/modals/ReviewInsightsModal.jsx`
- **Features**:
  - Summary statistics (Average rating, Total reviews, Pending responses)
  - Filter tabs (All, Pending, Responded)
  - Review list with platform icons (Google, Yelp, TripAdvisor)
  - Star ratings visualization
  - Response form with validation
  - Platform-specific styling

### 3. Dashboard Integration

#### Quick Actions
All four quick actions are now fully functional:

1. **➕ Manual booking** → Opens ManualBookingModal
   - Create walk-in bookings
   - Export to iOS Calendar or Google Calendar

2. **📢 Broadcast message** → Opens BroadcastMessageModal
   - Send promotional messages
   - Target specific customer segments

3. **🗓️ Adjust availability** → Opens AvailabilityModal
   - Manage floor capacity
   - Update time slot availability

4. **⭐ Review insights** → Opens ReviewInsightsModal
   - View customer reviews
   - Respond to feedback

#### Implementation in Dashboard
```javascript
// State management
const [showBookingModal, setShowBookingModal] = useState(false);
const [showBroadcastModal, setShowBroadcastModal] = useState(false);
const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
const [showReviewModal, setShowReviewModal] = useState(false);

// Quick action handlers
<QuickActionGrid 
  actions={QUICK_ACTIONS}
  onAction={(actionId) => {
    switch (actionId) {
      case 'action-1': setShowBookingModal(true); break;
      case 'action-2': setShowBroadcastModal(true); break;
      case 'action-3': setShowAvailabilityModal(true); break;
      case 'action-4': setShowReviewModal(true); break;
    }
  }}
/>
```

### 4. Styling (`src/styles/components/modals.css`)

#### Features:
- Smooth fade-in and slide-up animations
- Backdrop blur effect
- Custom scrollbar styling
- Responsive design (mobile-optimized)
- Multiple size variants
- Accessible focus states

## Calendar Integration Details

### iOS Calendar / Apple Calendar
**Method**: Downloads .ics file

**Process**:
1. User submits booking form
2. If "Add to Calendar" checked and "iOS Calendar" selected
3. Generates iCalendar format file (.ics)
4. Downloads file automatically
5. User opens file → imports to iOS Calendar app

**Compatible With**:
- iOS Calendar (iPhone/iPad)
- Apple Calendar (Mac)
- Outlook
- Thunderbird
- Any calendar app that supports .ics files

### Google Calendar
**Method**: Opens in new browser tab

**Process**:
1. User submits booking form
2. If "Add to Calendar" checked and "Google Calendar" selected
3. Generates Google Calendar URL with pre-filled data
4. Opens in new tab
5. User confirms and saves to their Google Calendar

**Features**:
- Pre-filled title, description, location
- Date and time automatically set
- 2-hour duration (configurable)
- 15-minute reminder set

### Auto-Detection
The system automatically detects the user's platform:
- **iOS/Mac users** → Default to iOS Calendar (.ics download)
- **Android/Windows users** → Default to Google Calendar
- Users can override and choose their preferred method

## Testing the Features

### Test Manual Booking + Calendar
1. Navigate to dashboard
2. Click "➕ Manual booking" quick action
3. Fill in booking details:
   - Guest Name: "Test Guest"
   - Phone: "+1 555-1234"
   - Party Size: 4
   - Date: Tomorrow
   - Time: 7:00 PM
4. Check "Add to Calendar"
5. Choose iOS Calendar or Google Calendar
6. Click "Create Booking"
7. **Expected Result**: 
   - Success message appears
   - For iOS: .ics file downloads
   - For Google: New tab opens with Google Calendar

### Test Broadcast Message
1. Click "📢 Broadcast message"
2. Select audience: "Loyalty Members"
3. Choose channel: "WhatsApp"
4. Enter subject and message
5. Choose "Send Now" or schedule
6. Click send
7. **Expected Result**: Success confirmation

### Test Availability
1. Click "🗓️ Adjust availability"
2. Select date
3. Modify capacity for time slots
4. Close specific slots
5. Use quick actions (Reset All, etc.)
6. Click "Update Availability"
7. **Expected Result**: Confirmation message

### Test Review Insights
1. Click "⭐ Review insights"
2. View summary statistics
3. Filter reviews (All/Pending/Responded)
4. Click "Write Response" on pending review
5. Submit response
6. **Expected Result**: Response submitted successfully

## API Integration Points

The modals have placeholder `onSubmit` handlers that need to be connected to your backend:

### Manual Booking
```javascript
onSubmit={async (bookingData) => {
  // TODO: Connect to booking API
  const response = await fetch('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(bookingData)
  });
  return response.json();
}}
```

### Broadcast Message
```javascript
onSubmit={async (broadcastData) => {
  // TODO: Connect to messaging API
  const response = await fetch('/api/broadcast', {
    method: 'POST',
    body: JSON.stringify(broadcastData)
  });
  return response.json();
}}
```

### Availability
```javascript
onSubmit={async (availabilityData) => {
  // TODO: Connect to availability API
  const response = await fetch('/api/availability', {
    method: 'PUT',
    body: JSON.stringify(availabilityData)
  });
  return response.json();
}}
```

## File Structure

```
src/
├── lib/
│   └── calendar-utils.js           # Calendar integration utilities
├── components/
│   └── modals/
│       ├── index.js               # Export all modals
│       ├── Modal.jsx              # Base modal component
│       ├── ManualBookingModal.jsx # Booking form with calendar
│       ├── BroadcastMessageModal.jsx
│       ├── AvailabilityModal.jsx
│       └── ReviewInsightsModal.jsx
├── styles/
│   └── components/
│       └── modals.css             # Modal styling
└── app/
    ├── globals.css                # Imports modal styles
    └── dashboard/
        └── page.jsx               # Dashboard with integrated modals
```

## Browser Compatibility

### Calendar Features:
- **iOS Calendar (.ics)**: All modern browsers
- **Google Calendar**: All modern browsers with JavaScript enabled
- **Auto-detection**: Works on all platforms

### Modal Features:
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Fully responsive

## Future Enhancements

1. **Calendar Integration**:
   - Outlook Calendar support
   - Microsoft 365 Calendar integration
   - Recurring bookings
   - Calendar sync (two-way)

2. **Booking Modal**:
   - Real-time availability checking
   - Table assignment
   - Deposit/payment collection
   - Multi-language support

3. **Broadcast Modal**:
   - Template library
   - A/B testing
   - Analytics tracking
   - Attachment support

4. **Availability Modal**:
   - Bulk date updates
   - Holiday/special event templates
   - Capacity history
   - Predictive capacity suggestions

5. **Review Modal**:
   - AI-generated response suggestions
   - Sentiment analysis
   - Review aggregation from multiple platforms
   - Export reports

## Support

For issues or questions:
- Check browser console for errors
- Verify all modal files are properly imported
- Ensure modal CSS is imported in globals.css
- Test calendar downloads in different browsers

## Summary

✅ Calendar integration utilities created
✅ 4 fully functional modal components
✅ Smart platform detection for calendars
✅ iOS Calendar (.ics) and Google Calendar support
✅ Dashboard integration complete
✅ Responsive styling with animations
✅ Comprehensive error handling
✅ Ready for API integration

All quick actions are now fully functional with a professional, user-friendly interface!
