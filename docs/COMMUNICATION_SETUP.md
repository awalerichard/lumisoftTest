# 📞💬 WhatsApp & Calling Features Setup Guide

Your Mesa Restaurant dashboard now includes powerful communication features! Here's how to activate and use them.

## 🚀 Quick Start

### 1. **Update Your Contact Information**

Edit your `.env.local` file with your actual details:

```bash
# Restaurant Information - UPDATE WITH YOUR DETAILS
RESTAURANT_NAME=Your Restaurant Name
RESTAURANT_ADDRESS=123 Main St, Your City, State 12345
RESTAURANT_PHONE=+1-555-0123
RESTAURANT_EMAIL=contact@yourrestaurant.com
RESTAURANT_WHATSAPP=+1-555-0124

# Contact Management - UPDATE WITH YOUR STAFF DETAILS
RESTAURANT_OWNER_NAME=Your Name
RESTAURANT_OWNER_PHONE=+1-555-0100
RESTAURANT_OWNER_EMAIL=owner@yourrestaurant.com

RESTAURANT_MANAGER_NAME=Manager Name
RESTAURANT_MANAGER_PHONE=+1-555-0101
RESTAURANT_MANAGER_EMAIL=manager@yourrestaurant.com
```

### 2. **Test Communication Features** 

From your dashboard, you can now:

#### ✅ **Immediate Testing (No Setup Required):**
- Use the **Contact Management** modal to add staff contacts
- Test SMS and Voice calls via Twilio (already configured)
- Send test messages to verify functionality

#### 🔧 **WhatsApp Business API Setup** (Production Use):

**Step 1: Create Meta Developer Account**
1. Go to [Meta Developer Console](https://developers.facebook.com/)
2. Create a new app
3. Add WhatsApp Business API product

**Step 2: Get Your Credentials**
```bash
# Update these in .env.local
WHATSAPP_ACCESS_TOKEN=your_permanent_access_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
WHATSAPP_VERIFY_TOKEN=mesa_webhook_verify_123
```

**Step 3: Configure Webhook** 
Set webhook URL to: `https://yourdomain.com/api/webhooks/whatsapp`

## 📱 How to Use Communication Features

### **Dashboard Integration**

1. **Communication Channels Section**
   - Click the **💬 WhatsApp**, **📞 Phone**, or **💻 Web Chat** buttons
   - View real-time connection status
   - See "All Systems Active" indicator

2. **Quick Actions Panel**
   - Use "Customer Support" action to send messages
   - "Send Message" for broadcast communications
   - All actions integrate with communication system

3. **Guest Conversations**
   - View messages from all channels in one place
   - See channel indicators (WhatsApp green, Phone blue, etc.)
   - Track conversation history

### **API Usage Examples**

#### Send a Message
```javascript
// Send via best available channel
fetch('/api/communication/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: '+1-555-0123',
    message: 'Your reservation is confirmed!',
    channel: 'auto', // or 'whatsapp', 'voice', 'sms'
    priority: 'normal' // 'low', 'normal', 'high', 'urgent'
  })
});
```

#### Voice Call
```javascript
// Make an automated voice call
fetch('/api/communication/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: '+1-555-0123',
    message: 'This is Mesa Restaurant calling about your reservation.',
    channel: 'voice',
    options: {
      voice: 'alice', // or 'man', 'woman'
      language: 'en-US'
    }
  })
});
```

#### WhatsApp with Buttons
```javascript
// Send interactive WhatsApp message
fetch('/api/communication/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: '+1-555-0123',
    message: 'Confirm your reservation:',
    channel: 'whatsapp',
    options: {
      buttons: [
        { id: 'confirm', title: 'Confirm' },
        { id: 'reschedule', title: 'Reschedule' },
        { id: 'cancel', title: 'Cancel' }
      ]
    }
  })
});
```

## 👥 Contact Management

### **Add Staff Contacts**

1. Open dashboard
2. Go to "Communication Channels" section  
3. Click "Add Contact" (or use Quick Actions → Customer Support)
4. Fill in contact details:
   - Name, Phone, WhatsApp, Email
   - Role (Owner, Manager, Staff, etc.)
   - Notification preferences

### **Test Communications**

Each contact can test:
- **💬 WhatsApp**: Send test message
- **📞 Voice Call**: Automated test call
- **📱 SMS**: Text message test

### **Notification Types**

Configure what each contact receives:
- ✅ **Reservations**: New bookings, cancellations
- 🚨 **Emergencies**: Urgent alerts (via voice call)
- 📊 **Daily Reports**: End-of-day summaries
- ⚙️ **System Alerts**: Technical notifications

## 🤖 Automated Features

### **Booking Confirmations**
```javascript
// Automatically sent when booking is created
// Via WhatsApp with booking details and calendar link
```

### **Reminders**
```javascript
// 2 hours before reservation
// Includes restaurant address and contact info
```

### **Emergency Alerts**
```javascript
// Sent via voice call to all staff with emergency notifications enabled
// Immediate delivery for urgent situations
```

## 📊 Usage Examples

### **Restaurant Scenarios**

1. **New Reservation**
   ```
   System automatically sends WhatsApp confirmation
   Customer receives booking details + calendar invite
   ```

2. **Reservation Reminder**
   ```
   2 hours before: WhatsApp reminder sent
   Includes address, phone, and modification options
   ```

3. **Kitchen Emergency**
   ```
   Manager clicks "Emergency Alert"
   All staff receive immediate voice call
   Follow-up WhatsApp with details
   ```

4. **Daily Summary**
   ```
   End of day: WhatsApp summary to management
   Includes bookings, revenue, highlights
   ```

## 🔧 Advanced Configuration

### **Channel Priority Logic**
- **Urgent messages** → Voice calls
- **Long messages/rich content** → WhatsApp  
- **Simple notifications** → SMS
- **Default** → WhatsApp

### **Phone Number Formatting**
- Supports international formats
- Auto-adds country code for US numbers
- Handles +1, 1-, and 10-digit formats

### **Error Handling**
- Automatic fallback between channels
- Retry logic for failed messages
- Status tracking and reporting

## 📞 Support & Testing

Your Twilio integration is already configured! You can immediately:

1. **Test voice calls** using the Contact modal
2. **Send SMS messages** to any phone number
3. **View communication status** in the dashboard

For WhatsApp Business API, follow the Meta setup guide above for production use.

## 🎯 Next Steps

1. **Update .env.local** with your contact information
2. **Add your staff contacts** via the dashboard
3. **Test communication features** using the built-in test buttons
4. **Configure WhatsApp Business API** for production messaging
5. **Customize notification preferences** for each staff member

Your restaurant communication system is now ready to use! 🚀