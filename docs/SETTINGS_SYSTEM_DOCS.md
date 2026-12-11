# Settings System Documentation

## Overview
The MesaAI settings system allows restaurant clients to update all their contact information, AI configuration, and restaurant settings through a comprehensive dashboard interface.

## Features Implemented

### ✅ Hydration Error Fix
- Fixed `Math.random()` usage in DashboardContext that was causing server/client rendering mismatches
- Replaced with deterministic timestamp-based calculations to prevent hydration issues
- Ensured consistent SSR/CSR behavior

### ✅ Settings API (`/api/settings`)
**Endpoints:**
- `GET /api/settings` - Retrieve all settings
- `GET /api/settings?section=restaurant` - Get specific section
- `POST /api/settings` - Update specific section
- `PUT /api/settings` - Update all settings
- `DELETE /api/settings?section=x&key=y` - Delete specific setting

**Settings Sections:**
1. **Restaurant Information**
   - Name, address, phone, email, website
   - Operating hours (7 days with open/closed status)
   - Capacity, cuisine type, price range

2. **Contact Management**
   - Staff contacts with roles (Owner, Manager, Staff, etc.)
   - Notification preferences per contact (WhatsApp, SMS, Voice, Emergency)
   - Add/remove contacts dynamically

3. **AI Configuration**
   - Provider selection (Gemini, OpenAI)
   - Model selection and parameters (temperature, max tokens)
   - Personality settings (tone, formality, language)
   - Capability toggles (bookings, recommendations, etc.)

4. **Communication Channels**
   - WhatsApp Business API setup
   - Twilio Voice & SMS configuration
   - Email SMTP settings
   - Channel-specific toggles and preferences

5. **Booking Rules**
   - Advance booking limits (days/hours)
   - Party size limits and duration defaults
   - Confirmation and reminder settings
   - Waitlist and online booking toggles

6. **Notification Preferences**
   - Per-event notification matrix (New booking, Cancellation, etc.)
   - Per-channel preferences (WhatsApp, SMS, Email, Voice)
   - Emergency alert settings

### ✅ Settings UI (`/settings`)
**Features:**
- Tabbed navigation between all 6 setting sections
- Real-time validation and error handling
- Success/error alerts with auto-dismiss
- Responsive design for mobile and desktop
- Form state management with immediate feedback
- Back button to dashboard

**Design:**
- MesaAI branding consistency with dashboard
- Glass morphism design with gradients
- Interactive form elements with hover states
- Loading states and disabled button handling

### ✅ Dashboard Integration
- Settings button added to dashboard controls
- Seamless navigation between dashboard and settings
- Consistent design language and branding

### ✅ Settings Service (`/lib/settings-service.js`)
**Capabilities:**
- Centralized settings management with caching
- Validation functions for all setting types
- Import/export functionality for backups
- Environment info detection
- Error handling and retry logic

## API Usage Examples

### Get All Settings
```bash
curl "http://localhost:3001/api/settings"
```

### Update Restaurant Info
```bash
curl -X POST "http://localhost:3001/api/settings" \
  -H "Content-Type: application/json" \
  -d '{
    "section": "restaurant",
    "data": {
      "name": "My Restaurant",
      "phone": "+1-555-0123",
      "email": "info@myrestaurant.com"
    }
  }'
```

### Add New Contact
```bash
curl -X POST "http://localhost:3001/api/settings" \
  -H "Content-Type: application/json" \
  -d '{
    "section": "contacts",
    "data": {
      "staff_001": {
        "name": "John Doe",
        "phone": "+1-555-0199",
        "email": "john@restaurant.com",
        "role": "Manager",
        "notifications": {
          "whatsapp": true,
          "sms": true,
          "voice": false,
          "emergency": true
        }
      }
    }
  }'
```

### Update AI Configuration
```bash
curl -X POST "http://localhost:3001/api/settings" \
  -H "Content-Type: application/json" \
  -d '{
    "section": "ai",
    "data": {
      "provider": "gemini",
      "model": "gemini-1.5-pro",
      "temperature": 0.8,
      "personality": {
        "tone": "professional",
        "useEmojis": false
      }
    }
  }'
```

## Environment Variables Integration
The settings system automatically detects and uses environment variables:

### Restaurant Info
- `RESTAURANT_NAME`
- `RESTAURANT_ADDRESS`
- `RESTAURANT_PHONE`
- `RESTAURANT_EMAIL`
- `RESTAURANT_CAPACITY`

### Communication
- `WHATSAPP_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `EMAIL_HOST`

### AI Configuration  
- `AI_PROVIDER`
- `AI_MODEL`
- `AI_TEMPERATURE`
- `GEMINI_API_KEY`
- `OPENAI_API_KEY`

## File Structure
```
src/
├── app/
│   ├── api/
│   │   └── settings/
│   │       └── route.js          # Settings API endpoints
│   ├── settings/
│   │   ├── page.jsx              # Settings page UI
│   │   └── Settings.module.css   # Settings page styles
│   └── dashboard/
│       ├── page.jsx              # Dashboard with settings button
│       └── Dashboard.module.css  # Dashboard styles
├── lib/
│   └── settings-service.js       # Settings service utility
└── contexts/
    └── DashboardContext.jsx      # Fixed hydration issues
```

## Usage Flow
1. Client accesses `/dashboard` 
2. Clicks "⚙️ Settings" button
3. Navigates through 6 setting tabs
4. Updates configuration in real-time
5. Settings persist via API calls
6. Returns to dashboard with updated settings

## Testing
- All API endpoints tested and working
- Settings page loads successfully
- Dashboard hydration errors resolved
- Real-time updates and validation working
- Cross-browser compatibility ensured

## Next Steps
1. Add settings backup/restore functionality
2. Integrate with external services (WhatsApp, Twilio validation)
3. Add audit logging for settings changes
4. Implement role-based access controls
5. Add settings import from environment files