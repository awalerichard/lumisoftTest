# Communication Dashboard - Customization Guide

## 🎯 Overview

The Mesa Dashboard has been redesigned to focus specifically on tracking communication metrics with **GDPR-compliant** data visualization. This dashboard provides real-time insights into:

- **Inbound & Outbound Calls**
- **Inbound & Outbound SMS/Text Messages**
- **WhatsApp Messages** (Bot vs. Client interactions)
- **Bookings** (by channel)
- **Conversion Rates** (calls/texts to bookings)

---

## 📊 Dashboard Metrics

### 1. **Executive Summary**
- **Total Interactions**: Sum of all calls, texts, and WhatsApp messages
- **Total Bookings**: Confirmed, cancelled, and no-show reservations
- **Key Performance Indicators**: Quick overview of business health

### 2. **Communication Channels**
- **Voice Calls**: Inbound/outbound volume, duration, missed calls
- **SMS Messages**: Received/sent, response time, automated vs. manual
- **WhatsApp**: Message volume, conversations, bot vs. client messages

### 3. **Conversion Metrics**
- **Call Conversion Rate**: Percentage of calls that result in bookings
- **WhatsApp Conversion Rate**: Booking success via WhatsApp
- **SMS Conversion Rate**: Text message to booking conversion

### 4. **Trend Analysis**
- Line charts showing communication trends over time
- Bar charts for message volume comparison
- Area charts for WhatsApp activity

### 5. **Bot vs. Manual Tracking**
- Automated responses vs. human interactions
- Efficiency metrics for bot performance

---

## 🔧 Customization Options

### Company Information

To customize the dashboard with your company details, update the following:

**File**: `src/app/dashboard/page.jsx`

```jsx
// Line ~28 - Update company branding
<Image
  src="/Logo MesaAI with frame.png"  // Change to your logo
  alt="Your Company Logo"
  width={56}
  height={56}
/>

// Line ~32 - Update company name
<h1 className={styles.introTitle}>Your Company Dashboard</h1>

// Line ~36 - Update subtitle
<p className={styles.introSubtitle}>
  Your custom subtitle about monitoring and analytics.
</p>
```

### Metrics to Emphasize

To highlight specific metrics, modify the **Executive Summary** section:

**File**: `src/app/dashboard/page.jsx` (Lines ~145-170)

```jsx
<SummaryMetricCard
  title="Your Priority Metric"
  primaryValue={metrics.yourMetric}
  icon="📊"  // Choose an emoji icon
  color="blue"  // Options: blue, green, purple, orange, teal
  secondaryMetrics={[
    { label: 'Sub-metric 1', value: value1, icon: '📞' },
    { label: 'Sub-metric 2', value: value2, icon: '💚' },
  ]}
/>
```

### Color Themes

**File**: `src/components/dashboard/MetricCards.jsx` (Lines ~17-24)

Update the color palette:

```javascript
const colorMap = {
  blue: '#4338ca',      // Primary actions
  green: '#10b981',     // Success metrics
  purple: '#8b5cf6',    // Secondary metrics
  orange: '#f97316',    // Alerts/warnings
  teal: '#14b8a6',      // WhatsApp branding
  red: '#ef4444',       // Errors/critical
  indigo: '#6366f1'     // Accent color
};
```

### Chart Styles

**File**: `src/components/dashboard/CommunicationCharts.jsx`

Customize chart colors and styling:

```javascript
// Update COLORS object (Lines 15-26)
const COLORS = {
  primary: '#YOUR_PRIMARY_COLOR',
  secondary: '#YOUR_SECONDARY_COLOR',
  // ...add more colors
};
```

---

## 🎨 Visual Styles & Themes

### Dashboard Background

**File**: `src/app/dashboard/Dashboard.module.css` (Lines ~1-20)

```css
.dashboardPage {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%);
  /* Customize gradient colors */
}
```

### Card Shadows & Borders

**File**: `src/components/dashboard/MetricCards.module.css` (Lines ~5-10)

```css
.metricCard {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);  /* Adjust shadow intensity */
  border-radius: 16px;  /* Adjust corner radius */
  border-top: 4px solid;  /* Accent border */
}
```

### Typography

Update font sizes and weights in the CSS modules:

- **Headings**: `.metricTitle`, `.summaryTitle`, `.chartTitle`
- **Values**: `.metricValue`, `.summaryValue`, `.comparisonValue`
- **Labels**: `.metricSubtitle`, `.summaryMetricLabel`

---

## ✨ Additional Features

### 1. **Real-Time Updates**
The dashboard supports real-time data updates. Toggle via the "Live/Auto" button in the header.

### 2. **Timeframe Selection**
Users can view metrics for:
- **Today** (hourly data)
- **This Week** (daily data)
- **This Month** (weekly data)

### 3. **GDPR Compliance**
The dashboard includes:
- Data retention notices (90 days default)
- Anonymization status indicator
- Privacy notice display
- No PII (Personally Identifiable Information) storage

---

## 🔒 GDPR Compliance Configuration

### Data Retention Period

**File**: `src/app/api/dashboard/metrics/route.js` (Lines ~218-230)

```javascript
const getComplianceMetadata = () => ({
  dataRetentionDays: 90,  // Adjust retention period
  anonymizationEnabled: true,
  consentRequired: true,
  dataProcessingBasis: 'legitimate_interest',  // Or 'consent', 'contract', etc.
  privacyNotice: 'Your custom privacy notice text',
});
```

### Privacy Notice

**File**: `src/components/dashboard/MetricCards.jsx` (GDPRComplianceCard component)

Update the privacy notice displayed to users:

```jsx
<p className={styles.gdprNotice}>
  Your custom GDPR compliance message explaining data handling practices.
</p>
```

---

## 📈 Adding New Metrics

### Step 1: Update API Endpoint

**File**: `src/app/api/dashboard/metrics/route.js`

Add new metric to `generateCommunicationMetrics()`:

```javascript
const metrics = {
  // Existing metrics...
  
  // Your new metric
  yourNewMetric: {
    value1: Math.floor(Math.random() * 100),
    value2: Math.floor(Math.random() * 50),
    // Add more properties
  }
};
```

### Step 2: Create Metric Card

**File**: `src/app/dashboard/page.jsx`

Add a new metric card component:

```jsx
<CommunicationMetricCard
  title="Your New Metric"
  value={metrics.yourNewMetric.value1}
  subtitle="Description"
  icon="🎯"
  color="purple"
  trend="+15%"
  trendDirection="up"
/>
```

### Step 3: Add Chart (Optional)

**File**: `src/components/dashboard/CommunicationCharts.jsx`

Create a new chart component following existing patterns.

---

## 🚀 Quick Start Checklist

- [ ] Update company logo in `/public` folder
- [ ] Customize company name and branding
- [ ] Set preferred color scheme
- [ ] Configure GDPR compliance settings
- [ ] Adjust data retention period
- [ ] Customize metric priorities
- [ ] Test real-time updates
- [ ] Review privacy notices
- [ ] Configure timeframe defaults
- [ ] Set dashboard password (environment variable)

---

## 🔐 Security

### Dashboard Password

Set via environment variable:

**.env.local**
```bash
NEXT_PUBLIC_DASHBOARD_PASSWORD=your_secure_password_here
```

Default password (development): `123password456`

---

## 📱 Responsive Design

The dashboard is fully responsive and includes:
- **Desktop**: Multi-column grid layouts
- **Tablet**: Adaptive column sizing
- **Mobile**: Single-column stacked layout

All charts and metrics automatically adjust for optimal viewing on any device.

---

## 🐛 Troubleshooting

### Charts Not Displaying
- Ensure `recharts` is installed: `npm install recharts`
- Check console for errors
- Verify data format matches chart expectations

### Metrics Not Loading
- Check API endpoint is running: `/api/dashboard/metrics`
- Verify network requests in browser DevTools
- Check for CORS issues

### GDPR Compliance Issues
- Review data retention settings
- Ensure no PII is being logged
- Verify anonymization is enabled

---

## 📞 Support

For additional customization help or feature requests:

1. Review the code documentation in each file
2. Check the existing components for patterns
3. Refer to Recharts documentation: https://recharts.org/
4. Review Next.js documentation: https://nextjs.org/docs

---

## 📝 File Structure

```
src/
├── app/
│   ├── api/
│   │   └── dashboard/
│   │       └── metrics/
│   │           └── route.js          # Metrics API endpoint
│   └── dashboard/
│       ├── page.jsx                   # Main dashboard (NEW)
│       ├── page_backup_original.jsx   # Original dashboard backup
│       ├── Dashboard.module.css       # Dashboard styles
│       └── DashboardMetrics.module.css # Metrics-specific styles
├── components/
│   └── dashboard/
│       ├── CommunicationCharts.jsx    # Chart components
│       ├── MetricCards.jsx            # Metric card components
│       └── MetricCards.module.css     # Card styles
└── contexts/
    └── DashboardContext.jsx           # Dashboard state management
```

---

## 🎉 Features Summary

✅ **GDPR Compliant** - No PII stored or transmitted  
✅ **Real-Time Updates** - Live data streaming  
✅ **Interactive Charts** - Recharts library integration  
✅ **Responsive Design** - Works on all devices  
✅ **Timeframe Filtering** - Day/Week/Month views  
✅ **Conversion Tracking** - Channel-specific ROI  
✅ **Bot Analytics** - Automated vs. manual metrics  
✅ **Booking Analytics** - Multi-channel reservation tracking  
✅ **Privacy First** - Aggregate data only  
✅ **Customizable** - Easy to modify and extend  

---

**Last Updated**: December 2025  
**Version**: 2.0.0  
**Dashboard Type**: Communication & Booking Analytics
