# Dashboard Customization Template

Fill out this template to customize your Mesa Dashboard. Use this as a reference when making updates.

---

## 🏢 Company Information

**Company Name**: _Mesa Restaurant_ (default)  
**Your Company Name**: __________

**Current Logo**: `/Logo MesaAI with frame.png`  
**Your Logo Path**: __________

**Dashboard Title**: _Mesa Dashboard_ (default)  
**Your Dashboard Title**: __________

**Dashboard Subtitle**: _Monitor calls, messages, bookings, and customer interactions in real-time..._  
**Your Dashboard Subtitle**: __________

---

## 📊 Metrics to Emphasize

Which metrics are most important for your business? (Select 3-5)

Priority 1: ☐ Calls  ☐ SMS  ☐ WhatsApp  ☐ Bookings  ☐ Conversion Rates  ☐ Other: __________

Priority 2: ☐ Calls  ☐ SMS  ☐ WhatsApp  ☐ Bookings  ☐ Conversion Rates  ☐ Other: __________

Priority 3: ☐ Calls  ☐ SMS  ☐ WhatsApp  ☐ Bookings  ☐ Conversion Rates  ☐ Other: __________

Priority 4: ☐ Calls  ☐ SMS  ☐ WhatsApp  ☐ Bookings  ☐ Conversion Rates  ☐ Other: __________

Priority 5: ☐ Calls  ☐ SMS  ☐ WhatsApp  ☐ Bookings  ☐ Conversion Rates  ☐ Other: __________

**Additional Metrics Needed**: __________

---

## 🎨 Visual Styles and Themes

### Color Preferences

**Primary Color** (Main brand color):  
- Current: `#4338ca` (Indigo Blue)  
- Your Color: __________

**Secondary Color** (Accent color):  
- Current: `#6366f1` (Light Indigo)  
- Your Color: __________

**Success Color** (Positive metrics):  
- Current: `#10b981` (Green)  
- Your Color: __________

**Warning Color** (Alerts):  
- Current: `#f59e0b` (Amber)  
- Your Color: __________

**Background Style**:  
☐ Keep current gradient background  
☐ Use solid color background  
☐ Use custom gradient (specify colors): __________

### Typography Preferences

**Heading Font Size**:  
☐ Small (1rem)  
☐ Medium (1.25rem) - Current  
☐ Large (1.5rem)  
☐ Custom: __________

**Body Font Size**:  
☐ Small (0.875rem) - Current  
☐ Medium (1rem)  
☐ Custom: __________

**Font Weight for Values**:  
☐ Normal (400)  
☐ Semi-Bold (600)  
☐ Bold (700) - Current  

---

## ⚙️ Dashboard Features

### Real-Time Updates
☐ Enable real-time updates (30-second refresh)  
☐ Disable real-time updates (manual refresh only)  
☐ Custom interval: __________ seconds

### Default Timeframe
☐ Today (Hourly data)  
☐ This Week (Daily data) - Current  
☐ This Month (Weekly data)

### Sections to Display
☐ Executive Summary - RECOMMENDED  
☐ Communication Channels - RECOMMENDED  
☐ Conversion Metrics - RECOMMENDED  
☐ Trend Analysis Charts - RECOMMENDED  
☐ Bot vs. Manual Tracking  
☐ Upcoming Reservations  
☐ GDPR Compliance Badge - REQUIRED (Legal)

---

## 🔒 GDPR & Privacy Settings

### Data Retention Period
**Current**: 90 days  
**Your Preference**: __________ days

### Privacy Notice Text
**Current**: _"All metrics are aggregated and anonymized. No personal data is stored or transmitted."_

**Your Privacy Notice**:  
__________________________________________________________________________

__________________________________________________________________________

__________________________________________________________________________

### Data Processing Basis
☐ Legitimate Interest (current)  
☐ Consent  
☐ Contract  
☐ Legal Obligation  
☐ Vital Interests  
☐ Public Task

### Compliance Requirements
☐ GDPR (EU) - Enabled  
☐ CCPA (California)  
☐ LGPD (Brazil)  
☐ Other: __________

---

## 📈 Chart Customizations

### Chart Types to Include

**Call Metrics**:  
☐ Line Chart (Trend over time) - Current  
☐ Bar Chart  
☐ Area Chart  

**Text/SMS Metrics**:  
☐ Line Chart  
☐ Bar Chart (Volume comparison) - Current  
☐ Area Chart  

**WhatsApp Metrics**:  
☐ Line Chart  
☐ Bar Chart  
☐ Area Chart (Activity flow) - Current  

**Booking Distribution**:  
☐ Pie Chart (Channel breakdown) - Current  
☐ Bar Chart  
☐ Donut Chart  

### Chart Display Preferences

**Chart Size**:  
☐ Small (250px height)  
☐ Medium (300px height) - Current  
☐ Large (400px height)  

**Grid Layout**:  
☐ 1 column (Mobile-friendly)  
☐ 2 columns (Balanced) - Current  
☐ 3 columns (Compact desktop)  

---

## 🎯 Key Performance Indicators (KPIs)

Which KPIs should be prominently displayed in the Executive Summary?

### Primary KPIs (Top row)
1. Total Interactions: ☐ Yes ☐ No (default: Yes)
2. Total Bookings: ☐ Yes ☐ No (default: Yes)
3. Average Response Time: ☐ Yes ☐ No
4. Customer Satisfaction: ☐ Yes ☐ No
5. Revenue Generated: ☐ Yes ☐ No
6. Custom KPI: __________

### Secondary KPIs (Metric cards)
1. Call Volume: ☐ Yes ☐ No (default: Yes)
2. SMS Volume: ☐ Yes ☐ No (default: Yes)
3. WhatsApp Volume: ☐ Yes ☐ No (default: Yes)
4. Call Conversion Rate: ☐ Yes ☐ No (default: Yes)
5. WhatsApp Conversion Rate: ☐ Yes ☐ No (default: Yes)
6. SMS Conversion Rate: ☐ Yes ☐ No (default: Yes)
7. Bot Messages: ☐ Yes ☐ No (default: Yes)
8. Manual Messages: ☐ Yes ☐ No (default: Yes)

---

## 🔐 Security Settings

### Dashboard Password Protection
☐ Enable password protection (default: Yes)  
☐ Use Single Sign-On (SSO)  
☐ Use multi-factor authentication (MFA)

**Dashboard Password** (store in .env.local):  
NEXT_PUBLIC_DASHBOARD_PASSWORD=__________

### User Roles (Future enhancement)
☐ Admin (Full access)  
☐ Manager (View + Limited Edit)  
☐ Viewer (Read-only)  

---

## 📱 Responsive Design Preferences

### Mobile Display Priority
When screen space is limited, which sections should appear first?

1. __________
2. __________
3. __________
4. __________

### Tablet Layout
☐ Use desktop layout (side-by-side)  
☐ Use mobile layout (stacked)  
☐ Adaptive (auto-adjust based on available space) - Current  

---

## 🔔 Notifications & Alerts

### Alert Thresholds
Set thresholds for automatic alerts (future enhancement):

**Low Call Volume Alert**: < __________ calls per hour  
**High Missed Call Rate**: > __________% missed  
**Low Conversion Rate**: < __________%  
**High Cancellation Rate**: > __________%  

### Notification Methods
☐ Email alerts  
☐ SMS alerts  
☐ In-dashboard banners  
☐ Push notifications  

---

## 📊 Export & Reporting

### Data Export Formats
☐ CSV  
☐ Excel (XLSX)  
☐ PDF Report  
☐ JSON  

### Scheduled Reports
☐ Daily summary email  
☐ Weekly performance report  
☐ Monthly analytics digest  

**Email Recipients**: __________

---

## 🚀 Additional Features Requested

List any custom features or integrations you need:

1. __________________________________________________________________________

2. __________________________________________________________________________

3. __________________________________________________________________________

4. __________________________________________________________________________

5. __________________________________________________________________________

---

## 📝 Notes & Special Requirements

Add any additional notes, requirements, or constraints:

__________________________________________________________________________

__________________________________________________________________________

__________________________________________________________________________

__________________________________________________________________________

---

## ✅ Implementation Checklist

Once you've filled out this template, follow these steps:

- [ ] Copy your logo file to `/public` folder
- [ ] Update company name in `src/app/dashboard/page.jsx`
- [ ] Set brand colors in `src/components/dashboard/MetricCards.jsx`
- [ ] Configure GDPR settings in `src/app/api/dashboard/metrics/route.js`
- [ ] Update privacy notice in `src/components/dashboard/MetricCards.jsx`
- [ ] Set dashboard password in `.env.local`
- [ ] Test on desktop, tablet, and mobile devices
- [ ] Review all metrics for accuracy
- [ ] Verify GDPR compliance requirements
- [ ] Train team on dashboard usage

---

**Template Completed By**: __________  
**Date**: __________  
**Approved By**: __________  
**Implementation Date**: __________

---

**Need Help?** Refer to `DASHBOARD_CUSTOMIZATION_GUIDE.md` for detailed implementation instructions.
