# 🚀 Quick Start - Mesa Dashboard

## ✅ All Bugs Fixed & Ready to Use!

---

## Start Dashboard (Easiest Way)

```bash
./test-dashboard.sh
```

The dashboard will open automatically at **http://localhost:3000/dashboard**

---

## Manual Start

```bash
# 1. Install dependencies (if needed)
npm install

# 2. Start the dashboard
npm run dev:frontend

# 3. Open browser to:
http://localhost:3000/dashboard

# 4. Login with password:
123password456
```

---

## ✅ Bug Fixes Complete

### What Was Fixed:
1. ✅ Missing `useCommunicationMetrics` export in `contexts/index.js`
2. ✅ Incomplete `fetchCommunicationMetrics` function
3. ✅ Variable naming issues (response vs dashboardResponse)
4. ✅ Created `.env.local` configuration file
5. ✅ Created automated test script

### Modified Files:
- `src/contexts/index.js`
- `src/contexts/DashboardContext.jsx`
- `.env.local` (created)
- `test-dashboard.sh` (created)

---

## 🎯 What Works Now:

✅ Dashboard loads without errors  
✅ Password authentication (123password456)  
✅ All metric cards display correctly  
✅ All charts render properly  
✅ Timeframe selection (Today/Week/Month)  
✅ Real-time updates toggle  
✅ GDPR compliance information  
✅ Fully responsive on all devices  

---

## 📊 Dashboard Features:

### 1. Executive Summary
- Total Interactions
- Total Bookings

### 2. Communication Channels
- **Voice Calls** (inbound only)
- **SMS Messages** (received/sent)
- **WhatsApp** (messages & conversations)

### 3. Conversion Metrics
- Call → Booking conversion rate
- WhatsApp → Booking conversion rate
- SMS → Booking conversion rate

### 4. Interactive Charts
- All Communications Overview (line chart)
- Call Volume Trends
- SMS Activity
- WhatsApp Activity
- Channel Performance Comparison

### 5. Bot Analytics
- Bot Messages (automated responses)
- Client Messages (customer messages)
- Automated vs Manual SMS breakdown

### 6. Bookings
- Upcoming Reservations list
- Booking distribution by channel

### 7. **Live Messages** 💬 **NEW!**
- View all SMS and WhatsApp messages in real-time
- Conversation threading
- Search and filter messages
- Auto-refresh (configurable)
- GDPR compliant with phone anonymization

### 8. Privacy & Compliance
- GDPR compliance badge
- 90-day data retention info
- Privacy notice

---

## 🔑 Default Configuration

**Dashboard URL**: http://localhost:3000/dashboard  
**Password**: 123password456  
**Port**: 3000  
**Data Retention**: 90 days  
**Real-time Updates**: Every 30 seconds (when enabled)  

---

## 📱 Access from Mobile

The dashboard is fully responsive. Access from your phone on the same network:

```
http://YOUR_COMPUTER_IP:3000/dashboard
```

Example: `http://192.168.1.100:3000/dashboard`

---

## 🐛 Troubleshooting

### Dashboard Won't Load?
```bash
# Kill any existing processes
pkill -f "next dev"

# Restart
npm run dev:frontend
```

### Still Having Issues?
1. Clear browser cache (Ctrl+Shift+Delete / Cmd+Shift+Delete)
2. Open browser console (F12) and check for errors
3. Review `DASHBOARD_BUG_FIXES.md` for detailed fix information
4. Run `./test-dashboard.sh` to verify all files exist

### "Can't find module" errors?
```bash
npm install
```

---

## 📚 Documentation

- **This Guide**: `QUICK_START.md`
- **Live Messages**: `MESSAGE_VIEWING_GUIDE.md` (comprehensive guide for new feature)
- **Bug Fixes**: `DASHBOARD_BUG_FIXES.md` (detailed fix documentation)
- **User Guide**: `DASHBOARD_QUICK_REFERENCE.md` (daily usage)
- **Customization**: `DASHBOARD_CUSTOMIZATION_GUIDE.md` (how to customize)
- **Technical Details**: `DASHBOARD_README.md` (architecture)
- **Deployment**: `DASHBOARD_DEPLOYMENT_CHECKLIST.md` (production setup)
- **All Docs**: `DASHBOARD_DOCS_INDEX.md` (navigation hub)

---

## 🎉 You're Ready!

The dashboard is fully functional with all bugs fixed. Just run:

```bash
./test-dashboard.sh
```

And start exploring your communication analytics! 📊

---

## 🧪 Backend/AI Features (Optional)

If you want to test the backend AI features:

### Start Backend Server
```bash
npm run server
```

### Test Gemini AI
```bash
node test-gemini.js
```

### Configuration
Your `.env.local` includes:
- ✅ `AI_PROVIDER=gemini`
- ✅ `GEMINI_API_KEY` (if configured)
- ✅ `GEMINI_MODEL=gemini-2.0-flash-exp`

**Note**: The dashboard works perfectly without the backend running.

---

**Version**: 2.0.0  
**Status**: ✅ Ready to Use  
**Last Updated**: December 2024

## 🎉 What's Live

- ✅ Gemini AI for all conversations
- ✅ Intent classification (booking, inquiry, complaint, etc.)
- ✅ Entity extraction (dates, times, party sizes)
- ✅ Context-aware responses
- ✅ Homepage quick actions
- ✅ WhatsApp webhook integration
- ✅ Voice call integration (Twilio)

Enjoy your AI-powered restaurant agent! 🤖✨
