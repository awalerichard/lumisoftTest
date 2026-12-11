# 💬 Live Messages - Quick Reference Card

## 🚀 Quick Access

**Dashboard URL**: http://localhost:3000/dashboard  
**Settings URL**: http://localhost:3000/settings  
**Password**: 123password456  

---

## 📍 Location in Dashboard

Scroll to find the **"Live Messages"** section:
1. Executive Summary
2. Communication Channels  
3. Conversion Metrics
4. Trend Analysis
5. Bot vs Manual
6. Upcoming Reservations
7. **👉 Live Messages** ⬅️ HERE (NEW!)
8. Privacy & Compliance

---

## 🎯 Quick Actions

### View Messages
1. Go to dashboard
2. Scroll to "Live Messages"
3. Click any conversation to see full thread

### Search Messages
1. Use search bar at top
2. Type keyword or contact name
3. Results filter automatically

### Filter by Channel
- Click **"All"** - Show everything
- Click **"📱 SMS"** - SMS only
- Click **"💬 WhatsApp"** - WhatsApp only

### Enable Auto-Refresh
1. Click "Live" toggle (top-right of dashboard)
2. Green indicator = Auto-refresh ON
3. Messages update every 30 seconds

---

## ⚙️ Settings Quick Guide

**Navigate to**: http://localhost:3000/settings → Click "💬 Message Viewing" tab

### Main Toggle
**Enable/Disable entire feature**

### Auto-Refresh
- ✅ Enable Auto-Refresh
- Set interval: 10-300 seconds

### Filters
- ✅ Show SMS Messages
- ✅ Show WhatsApp Messages
- ✅ Show Inbound (from customers)
- ✅ Show Outbound (from restaurant)
- ✅ Show Bot Messages (automated)
- ✅ Show Manual Messages (staff)

### Privacy
- Retention: 7-365 days (default: 90)
- ✅ Anonymize phone numbers
- ✅ GDPR Compliance mode

### Display
- Messages per page: 25/50/100/200
- Default view: Conversations or All Messages

---

## 🎨 Visual Indicators

📱 = SMS Message  
💬 = WhatsApp Message  
🤖 = Bot Response (automated)  
✍️ = Manual Response (staff)  
✓ = Delivered  
✓✓ = Read  
⬇️ = Inbound (from customer)  
⬆️ = Outbound (from restaurant)  

---

## 🔒 Privacy Features

✅ Phone numbers auto-anonymized: **+1***5678**  
✅ Messages deleted after retention period  
✅ GDPR compliant by default  
✅ Configure all settings in Settings page  
✅ No PII stored unnecessarily  

---

## ⌨️ Keyboard Shortcuts

- **Ctrl/Cmd + F** - Focus search bar
- **Esc** - Clear search / Go back
- **Arrow Keys** - Navigate conversations
- **Enter** - Open selected conversation

---

## 🐛 Troubleshooting

### Messages not loading?
1. Hard refresh: **Ctrl+Shift+R** (Cmd+Shift+R on Mac)
2. Check console: Press **F12**
3. Restart server: `npm run dev:frontend`

### Auto-refresh not working?
1. Enable "Live" mode (green indicator)
2. Check settings: Auto-refresh enabled
3. Interval must be ≥ 10 seconds

### Settings not saving?
1. Hard refresh page
2. Clear browser cache
3. Check browser console for errors

---

## 📊 Stats Bar Explained

**Inbound**: Messages received from customers  
**Outbound**: Messages sent from restaurant  
**Bot**: Automated AI responses  
**Manual**: Staff-written responses  

---

## 🎯 Common Tasks

### Monitor Customer Conversations
1. View → Conversations
2. See all active threads
3. Click to see full history

### Find Specific Message
1. Use search bar
2. Type keyword
3. Works on message content & contact names

### Check Bot Performance
1. Look for 🤖 badges
2. Stats bar shows Bot count
3. Filter: Show Bot Messages only

### Review Recent Activity
1. Default view shows newest first
2. Time stamps show "5m ago", "2h ago", etc.
3. Enable Live mode for real-time updates

---

## 📖 Full Documentation

**Complete Guide**: `MESSAGE_VIEWING_GUIDE.md`  
**Implementation**: `MESSAGE_VIEWING_SUMMARY.md`  
**Quick Start**: `QUICK_START.md`  

---

## 💡 Pro Tips

1. **Use Live Mode** during busy hours for real-time monitoring
2. **Search is powerful** - searches both content and names
3. **Filter combinations** - e.g., "WhatsApp + Bot only" to see automated WhatsApp responses
4. **Conversation view** is great for customer service
5. **All Messages view** is great for chronological auditing

---

## ✨ What's New

### Version 1.0.0 (December 2024)

✅ Live SMS and WhatsApp message viewing  
✅ Conversation threading  
✅ Real-time auto-refresh  
✅ Advanced search and filtering  
✅ Complete privacy controls  
✅ GDPR compliance built-in  
✅ Settings integration  
✅ Beautiful responsive UI  

---

**Need Help?** See `MESSAGE_VIEWING_GUIDE.md` for detailed instructions.

**Version**: 1.0.0  
**Status**: ✅ Ready to Use
