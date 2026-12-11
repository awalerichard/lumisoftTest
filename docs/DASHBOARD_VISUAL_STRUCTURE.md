# Dashboard Visual Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│                         🔐 PASSWORD GATE                            │
│                                                                     │
│                   ┌──────────────────────┐                        │
│                   │   Dashboard Login    │                        │
│                   │                      │                        │
│                   │  [Password Input]    │                        │
│                   │     [Login Button]   │                        │
│                   └──────────────────────┘                        │
└─────────────────────────────────────────────────────────────────────┘

                              ↓ (After Login)

┌═════════════════════════════════════════════════════════════════════┐
│                        📊 MESA DASHBOARD                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  🏢 Header Section                                                 │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  [Logo]  Communication Analytics                             │ │
│  │          Mesa Dashboard                                       │ │
│  │          Monitor calls, messages, bookings in real-time...   │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ⏱️ Controls                                                        │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Time Period: [Today] [This Week] [This Month]               │ │
│  │  [Live/Auto]  [⚙️ Settings]                                   │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  📊 EXECUTIVE SUMMARY                                              │
│  ┌─────────────────────────┐  ┌─────────────────────────┐        │
│  │  💬 Total Interactions  │  │  📅 Total Bookings      │        │
│  │  ═══════════════════════ │  │  ═══════════════════════ │        │
│  │     12,847              │  │       247               │        │
│  │                         │  │                         │        │
│  │  📞 Calls: 3,245        │  │  ✓ Confirmed: 235       │        │
│  │  💚 WhatsApp: 7,892     │  │  ✗ Cancelled: 8         │        │
│  │  📱 SMS: 1,710          │  │  ⊘ No-Show: 4           │        │
│  └─────────────────────────┘  └─────────────────────────┘        │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  📡 COMMUNICATION CHANNELS                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │ 📞 Voice     │  │ 📱 SMS       │  │ 💚 WhatsApp  │            │
│  │ ──────────── │  │ ──────────── │  │ ──────────── │            │
│  │ Inbound: 425 │  │ Received: 95 │  │ In: 1,245    │            │
│  │ Outbound: 98 │  │ Sent: 187    │  │ Out: 1,678   │            │
│  │ 3.5 min avg  │  │ 2 min reply  │  │ 89 threads   │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                                                                     │
│  ┌──────────────────────────────────────┐                         │
│  │     📊 Bookings by Channel           │                         │
│  │  ┌─────────────────────────────────┐ │                         │
│  │  │     [Pie Chart]                 │ │                         │
│  │  │   WhatsApp: 55%                 │ │                         │
│  │  │   Calls: 30%                    │ │                         │
│  │  │   SMS: 15%                      │ │                         │
│  │  └─────────────────────────────────┘ │                         │
│  └──────────────────────────────────────┘                         │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  🎯 CONVERSION RATES                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │ 📞 Call      │  │ 💚 WhatsApp  │  │ 📱 SMS       │            │
│  │ ──────────── │  │ ──────────── │  │ ──────────── │            │
│  │    45%      │  │    62%      │  │    28%      │            │
│  │  ↑ +5%     │  │  ↑ +8%     │  │  ↓ -2%     │            │
│  │ 75 bookings  │  │ 136 bookings │  │ 36 bookings  │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  📈 TREND ANALYSIS                                                 │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  📊 All Communications Overview                              │ │
│  │  ┌────────────────────────────────────────────────────────┐ │ │
│  │  │            [Combined Line Chart]                       │ │ │
│  │  │  ─── Inbound Calls  ─── Outbound Calls               │ │ │
│  │  │  ─── WhatsApp       ─── Bookings                     │ │ │
│  │  │                                                        │ │ │
│  │  │     /\    /\                                          │ │ │
│  │  │    /  \  /  \  /\      Peak at                       │ │ │
│  │  │   /    \/    \/  \     6-7 PM                        │ │ │
│  │  │  /              \  \                                  │ │ │
│  │  └────────────────────────────────────────────────────────┘ │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐                              │
│  │ Call Volume  │  │ SMS Activity │                              │
│  │ ────────────│  │ ────────────│                              │
│  │ [Line Chart] │  │ [Bar Chart]  │                              │
│  │    /\  /\    │  │  ▓▓  ▓▓  ▓▓  │                              │
│  │   /  \/  \   │  │  ▓▓  ▓▓  ▓▓  │                              │
│  └──────────────┘  └──────────────┘                              │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐                              │
│  │ WhatsApp     │  │ Channel      │                              │
│  │ Activity     │  │ Performance  │                              │
│  │ ────────────│  │ ────────────│                              │
│  │ [Area Chart] │  │ [Horiz. Bar] │                              │
│  │    ▒▒▒▒▒▒    │  │ WhatsApp ▓▓▓│                              │
│  │  ▒▒▒▒▒▒▒▒▒▒  │  │ Calls    ▓▓ │                              │
│  └──────────────┘  └──────────────┘                              │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  🤖 AUTOMATED vs. MANUAL                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌───────┐ │
│  │ Bot Messages │  │ Client Msgs  │  │ Auto SMS     │  │ Manual│ │
│  │ (WhatsApp)   │  │ (WhatsApp)   │  │              │  │ SMS   │ │
│  │ ──────────── │  │ ──────────── │  │ ──────────── │  │ ─────││ │
│  │    1,678     │  │    1,245     │  │     145      │  │   42  │ │
│  │  ↑ +12%     │  │  ↑ +8%      │  │  ↑ +15%     │  │ ↑ +5% │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └───────┘ │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  📅 UPCOMING RESERVATIONS                                          │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  6:00 PM  Party of 4  Smith       [Table 12]  ✓ Confirmed   │ │
│  │  6:30 PM  Party of 2  Johnson     [Table 5]   ✓ Confirmed   │ │
│  │  7:00 PM  Party of 6  Williams    [Table 18]  ⏳ Pending     │ │
│  │  7:00 PM  Party of 2  Brown       [Table 8]   ✓ Confirmed   │ │
│  │  7:30 PM  Party of 4  Davis       [Table 15]  ✓ Confirmed   │ │
│  │  8:00 PM  Party of 8  Martinez    [Private]   ✓ Confirmed   │ │
│  │  8:00 PM  Party of 2  Garcia      [Table 3]   ✓ Confirmed   │ │
│  │  8:30 PM  Party of 4  Rodriguez   [Table 11]  ⏳ Pending     │ │
│  │  ...                                                          │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  🔒 PRIVACY & COMPLIANCE                                           │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  🔒 Data Privacy & GDPR          ✓ Fully Compliant          │ │
│  │  ────────────────────────────────────────────────────────────│ │
│  │  ℹ️ All metrics are aggregated and anonymized. No personal   │ │
│  │     data is stored or transmitted.                           │ │
│  │                                                               │ │
│  │  📊 Data Retention: 90 days                                  │ │
│  │  ✓ Anonymization: Enabled                                    │ │
│  │  📅 Last Audit: Nov 24, 2025                                 │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                     │
└═════════════════════════════════════════════════════════════════════┘


┌─────────────────────────────────────────────────────────────────────┐
│                        MOBILE VIEW (Portrait)                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  [Logo] Mesa Dashboard                                             │
│  ═══════════════════════                                           │
│                                                                     │
│  [Today] [Week] [Month]  [Live] [⚙️]                               │
│                                                                     │
│  ┌──────────────────────┐                                         │
│  │ 💬 Total Interactions│                                         │
│  │     12,847           │                                         │
│  └──────────────────────┘                                         │
│                                                                     │
│  ┌──────────────────────┐                                         │
│  │ 📅 Total Bookings    │                                         │
│  │     247              │                                         │
│  └──────────────────────┘                                         │
│                                                                     │
│  ┌──────────────────────┐                                         │
│  │ 📞 Voice Calls       │                                         │
│  │ In: 425 | Out: 98    │                                         │
│  └──────────────────────┘                                         │
│                                                                     │
│  ┌──────────────────────┐                                         │
│  │ 📱 SMS Messages      │                                         │
│  │ In: 95 | Out: 187    │                                         │
│  └──────────────────────┘                                         │
│                                                                     │
│  ┌──────────────────────┐                                         │
│  │ 💚 WhatsApp          │                                         │
│  │ In: 1,245 | Out: 1,678│                                        │
│  └──────────────────────┘                                         │
│                                                                     │
│  [Charts - Full Width]                                             │
│  ┌──────────────────────┐                                         │
│  │  [Stacked Charts]    │                                         │
│  └──────────────────────┘                                         │
│                                                                     │
│  [Reservations List]                                               │
│  [GDPR Badge]                                                      │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                      COLOR CODING LEGEND                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  🔵 BLUE (#4338ca)    - Calls, Primary Actions                     │
│  💚 GREEN (#10b981)   - Success, Bookings, Positive                │
│  💜 PURPLE (#8b5cf6)  - SMS, Secondary Metrics                     │
│  🧡 ORANGE (#f97316)  - Alerts, Client Activity                    │
│  🩵 TEAL (#14b8a6)    - WhatsApp, Third-party                      │
│  🔴 RED (#ef4444)     - Errors, Critical, Declined                 │
│  ⚫ GRAY (#64748b)    - Labels, Neutral Info                       │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                       INTERACTION STATES                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Default Card:    [═══════════════]                                │
│  Hover Card:      [═══════════════] ↑ (raised)                     │
│  Active Card:     [═══════════════] ● (pressed)                    │
│  Loading:         [⌛ Loading...]                                  │
│  Error:           [❌ Error - Retry]                               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                        DATA FLOW DIAGRAM                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  User Login                                                         │
│      ↓                                                              │
│  Dashboard Context                                                  │
│      ↓                                                              │
│  ┌─────────────────┐                                               │
│  │ Parallel Fetch  │                                               │
│  └────────┬────────┘                                               │
│           ├──→ /api/dashboard (bookings, revenue)                  │
│           └──→ /api/dashboard/metrics (communications)             │
│                      ↓                                              │
│           ┌──────────────────┐                                     │
│           │ Data Aggregation │                                     │
│           └─────────┬────────┘                                     │
│                     ↓                                               │
│        ┌────────────┴────────────┐                                 │
│        ↓                         ↓                                 │
│   Dashboard Hooks        Component Props                           │
│   - useDashboard()       - MetricCards                             │
│   - useCommunication()   - Charts                                  │
│   - useReservations()    - Tables                                  │
│        ↓                         ↓                                 │
│   ┌──────────────────────────────┐                                │
│   │   Rendered Dashboard         │                                │
│   └──────────────────────────────┘                                │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
CommunicationDashboard (page.jsx)
├─ PasswordGate
│  └─ Login Form
│
└─ DashboardProvider
   └─ DashboardContent
      ├─ Header Section
      │  ├─ Logo
      │  ├─ Title
      │  └─ Subtitle
      │
      ├─ Controls
      │  ├─ Timeframe Buttons
      │  ├─ Real-Time Toggle
      │  └─ Settings Button
      │
      ├─ Executive Summary
      │  ├─ SummaryMetricCard (Interactions)
      │  └─ SummaryMetricCard (Bookings)
      │
      ├─ Communication Channels
      │  ├─ ComparisonMetricCard (Calls)
      │  ├─ ComparisonMetricCard (SMS)
      │  ├─ ComparisonMetricCard (WhatsApp)
      │  └─ BookingsSourceChart
      │
      ├─ Conversion Metrics
      │  ├─ CommunicationMetricCard (Call Conv.)
      │  ├─ CommunicationMetricCard (WA Conv.)
      │  └─ CommunicationMetricCard (SMS Conv.)
      │
      ├─ Trend Analysis
      │  ├─ CommunicationsOverviewChart
      │  ├─ CallVolumeChart
      │  ├─ TextMessageChart
      │  ├─ WhatsAppActivityChart
      │  └─ ChannelComparisonChart
      │
      ├─ Bot vs. Manual
      │  ├─ CommunicationMetricCard (Bot WA)
      │  ├─ CommunicationMetricCard (Client WA)
      │  ├─ CommunicationMetricCard (Auto SMS)
      │  └─ CommunicationMetricCard (Manual SMS)
      │
      ├─ Upcoming Reservations
      │  └─ UpcomingReservations Component
      │
      └─ GDPR Compliance
         └─ GDPRComplianceCard
```

## File Structure Map

```
src/
├── app/
│   ├── api/
│   │   └── dashboard/
│   │       ├── route.js                    [Existing API]
│   │       └── metrics/
│   │           └── route.js                [NEW: Metrics API]
│   │
│   └── dashboard/
│       ├── page.jsx                        [NEW: Main Dashboard]
│       ├── page_backup_original.jsx        [Backup]
│       ├── page_communications.jsx         [Source]
│       ├── Dashboard.module.css            [Existing Styles]
│       └── DashboardMetrics.module.css     [NEW: Metrics Styles]
│
├── components/
│   └── dashboard/
│       ├── CommunicationCharts.jsx         [NEW: All Charts]
│       ├── MetricCards.jsx                 [NEW: All Cards]
│       └── MetricCards.module.css          [NEW: Card Styles]
│
└── contexts/
    └── DashboardContext.jsx                [MODIFIED: + Metrics]

docs/
├── DASHBOARD_CUSTOMIZATION_GUIDE.md        [Complete Guide]
├── DASHBOARD_CUSTOMIZATION_TEMPLATE.md     [User Template]
├── DASHBOARD_REDESIGN_SUMMARY.md           [Project Summary]
├── DASHBOARD_QUICK_REFERENCE.md            [Quick Guide]
└── DASHBOARD_VISUAL_STRUCTURE.md           [This File]
```

---

**Visual Guide Version**: 1.0  
**Last Updated**: December 2025
