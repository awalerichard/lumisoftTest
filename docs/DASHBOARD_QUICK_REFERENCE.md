# Dashboard Quick Reference

Quick access guide for the Mesa Communication Dashboard.

---

## 🚀 Quick Start

### Access the Dashboard
1. Navigate to: `http://localhost:3000/dashboard`
2. Enter password (default: `123password456`)
3. Dashboard loads with latest metrics

### Password Configuration
Set in `.env.local`:
```bash
NEXT_PUBLIC_DASHBOARD_PASSWORD=your_secure_password
```

---

## 📊 Dashboard Sections (Top to Bottom)

1. **Header** - Logo, title, time period selector
2. **Executive Summary** - Total interactions & bookings
3. **Communication Channels** - Calls, SMS, WhatsApp breakdown
4. **Conversion Metrics** - Booking conversion rates
5. **Trend Analysis** - Charts showing trends over time
6. **Bot vs. Manual** - Automated vs. human messages
7. **Upcoming Reservations** - Next 10 bookings
8. **GDPR Compliance** - Privacy and data retention info

---

## ⏱️ Time Periods

| Button | Shows | Data Points |
|--------|-------|-------------|
| **Today** | Last 12 hours | Hourly (9 AM - 9 PM) |
| **This Week** | Last 7 days | Daily (Mon - Sun) |
| **This Month** | Last 4 weeks | Weekly (Week 1-4) |

---

## 📞 Communication Metrics

### Calls
- **Inbound**: Customer calls received
- **Outbound**: Calls made by staff
- **Duration**: Total/average call time
- **Missed**: Unanswered calls

### SMS/Text
- **Received**: Customer texts
- **Sent**: Staff/system texts
- **Automated**: Bot-generated
- **Manual**: Human-sent
- **Response Time**: Average reply speed

### WhatsApp
- **Messages In**: From customers
- **Messages Out**: To customers
- **Bot Messages**: AI responses
- **Client Messages**: Customer inquiries
- **Conversations**: Active chat threads

---

## 📅 Booking Metrics

| Metric | Description |
|--------|-------------|
| **Total** | All reservations in period |
| **Via WhatsApp** | WhatsApp-sourced bookings |
| **Via Calls** | Phone-sourced bookings |
| **Via SMS** | Text-sourced bookings |
| **Confirmed** | Accepted reservations |
| **Cancelled** | Declined reservations |
| **No-Show** | Missed reservations |

---

## 🎯 Conversion Rates

**Call Conversion** = (Bookings via Calls ÷ Inbound Calls) × 100  
**WhatsApp Conversion** = (Bookings via WhatsApp ÷ WhatsApp Conversations) × 100  
**SMS Conversion** = (Bookings via SMS ÷ Inbound SMS) × 100

**Good Benchmarks:**
- Calls: 40-60%
- WhatsApp: 50-70%
- SMS: 20-40%

---

## 📈 Understanding the Charts

### All Communications Overview (Line Chart)
Shows all communication types on one graph to spot overall trends.

### Call Volume Trends (Line Chart)
- **Blue line**: Inbound calls
- **Purple line**: Outbound calls
- Higher peaks = busier periods

### SMS Activity (Bar Chart)
- **Green bars**: Inbound SMS
- **Blue bars**: Outbound SMS
- Height = message volume

### WhatsApp Activity (Area Chart)
Smooth gradient shows message flow over time.

### Channel Performance (Horizontal Bar)
Compares total messages and bookings across channels.

### Bookings by Channel (Pie Chart)
Visual breakdown of where bookings come from.

---

## 🤖 Bot vs. Manual

### WhatsApp
- **Bot Messages**: Automated AI responses
- **Client Messages**: Customer inquiries
- Higher bot usage = better automation efficiency

### SMS
- **Automated**: System-generated (confirmations, reminders)
- **Manual**: Staff-typed responses
- Balance both for best customer experience

---

## 🔄 Real-Time Updates

### Auto Mode (Default)
- Updates every 5 minutes
- Low resource usage
- Good for most use cases

### Live Mode
- Updates every 30 seconds
- Real-time feel
- Higher resource usage
- Click **Live** button to enable

---

## 🔒 GDPR Compliance

### What We Track
✅ Aggregate call counts  
✅ Message volumes  
✅ Booking numbers  
✅ Response times  
✅ Conversion rates  

### What We DON'T Track
❌ Customer names  
❌ Phone numbers  
❌ Message content  
❌ Personal information  
❌ Location data  

### Data Retention
- **Default**: 90 days
- Metrics older than 90 days are automatically deleted
- Aggregate data only, no personal info

---

## 🎨 Color Coding

| Color | Meaning |
|-------|---------|
| 🔵 Blue | Calls, primary metrics |
| 💚 Green | Success, bookings, positive trends |
| 💜 Purple | SMS, secondary metrics |
| 🧡 Orange | Alerts, client activity |
| 🩵 Teal | WhatsApp |
| 🔴 Red | Errors, declined |

---

## 📱 Mobile Usage

### Best Practices
1. Use landscape mode for charts
2. Scroll vertically through sections
3. Tap metric cards for details
4. Pinch to zoom charts
5. Use time period buttons at top

### Mobile Layout
- Single column
- Stacked sections
- Touch-friendly buttons
- Optimized chart sizes

---

## 🔧 Quick Customization

### Change Company Name
Edit: `src/app/dashboard/page.jsx` → Line 32

### Change Logo
1. Add logo to `/public` folder
2. Edit: `src/app/dashboard/page.jsx` → Line 23

### Change Colors
Edit: `src/components/dashboard/MetricCards.jsx` → Lines 17-24

### Change Privacy Notice
Edit: `src/app/api/dashboard/metrics/route.js` → Line 227

---

## 🐛 Troubleshooting

### Dashboard Won't Load
1. Check password is correct
2. Verify API is running (`npm run dev`)
3. Check console for errors (F12)

### Charts Not Showing
1. Ensure `recharts` is installed
2. Check browser compatibility
3. Clear browser cache

### Metrics Show Zero
1. Check API endpoint: `/api/dashboard/metrics`
2. Verify sample data is generating
3. Check network tab for failed requests

### Real-Time Not Working
1. Check "Live" button is active
2. Verify connection is stable
3. Try manual refresh

---

## 🔑 Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `1` | Switch to Today view |
| `2` | Switch to Week view |
| `3` | Switch to Month view |
| `R` | Manual refresh |
| `L` | Toggle Live mode |
| `S` | Go to Settings |
| `Esc` | Close modals |

---

## 📊 Reading the Metrics

### Good Performance Indicators
✅ High conversion rates (>50%)  
✅ Low missed call rate (<10%)  
✅ Fast response times (<3 min)  
✅ Balanced bot/manual ratio (60/40)  
✅ Low cancellation rate (<5%)  

### Warning Signs
⚠️ Dropping conversion rates  
⚠️ Increasing missed calls  
⚠️ Slow response times (>5 min)  
⚠️ Rising cancellation rate (>10%)  
⚠️ Declining total interactions  

---

## 💡 Pro Tips

1. **Compare timeframes**: Switch between Day/Week/Month to spot patterns
2. **Monitor trends**: Watch for gradual increases/decreases
3. **Peak hours**: Note when metrics are highest
4. **Channel preference**: See which channel customers prefer
5. **Bot efficiency**: Track bot success rate over time
6. **Conversion optimization**: Focus on improving lowest conversion channel

---

## 📞 Getting Help

### Resources
- Full Guide: `DASHBOARD_CUSTOMIZATION_GUIDE.md`
- Template: `DASHBOARD_CUSTOMIZATION_TEMPLATE.md`
- Summary: `DASHBOARD_REDESIGN_SUMMARY.md`

### Common Issues
- **Password forgotten**: Check `.env.local` file
- **API errors**: Restart dev server (`npm run dev`)
- **Style issues**: Clear browser cache

---

## 🎯 Daily Dashboard Routine

### Morning (9 AM)
1. Log in to dashboard
2. Check "Today" metrics
3. Review overnight messages
4. Check today's reservations

### Midday (1 PM)
1. Switch to "This Week" view
2. Monitor conversion rates
3. Check for unusual patterns
4. Review bot performance

### Evening (6 PM)
1. Check peak hour metrics
2. Review booking confirmations
3. Monitor missed calls
4. Prepare for dinner rush

### End of Day (10 PM)
1. Review "Today" summary
2. Check booking completion
3. Note any issues for tomorrow
4. Plan next day strategy

---

## ⚡ Quick Actions

| Need to... | Do this... |
|------------|-----------|
| Check today's calls | Click "Today" → View Call Volume chart |
| See booking sources | Scroll to "Bookings by Channel" pie chart |
| Monitor response time | Check SMS/WhatsApp metric cards |
| Review automation | Go to "Bot vs. Manual" section |
| Check compliance | Scroll to bottom GDPR card |
| Change time period | Use buttons at top |
| Get live data | Click "Live" button |
| Refresh manually | Click refresh or press R |

---

**Last Updated**: December 2025  
**Dashboard Version**: 2.0.0  
**Quick Reference Version**: 1.0
