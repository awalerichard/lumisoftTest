'use client';

import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';

// Color palette for charts
const COLORS = {
  primary: '#04043d',
  secondary: '#7b1627',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#af152f',
  purple: '#7b1627',
  pink: '#af152f',
  teal: '#4b5563',
  orange: '#f97316'
};

/**
 * Call Volume Trends Chart
 * Line chart showing inbound/outbound call trends over time
 */
export function CallVolumeChart({ data, timeframe }) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="time" 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
          <Legend 
            wrapperStyle={{ fontSize: '12px' }}
          />
          <Line 
            type="monotone" 
            dataKey="inboundCalls" 
            stroke={COLORS.primary} 
            strokeWidth={2}
            name="Inbound Calls"
            dot={{ fill: COLORS.primary, r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line 
            type="monotone" 
            dataKey="outboundCalls" 
            stroke={COLORS.secondary} 
            strokeWidth={2}
            name="Outbound Calls"
            dot={{ fill: COLORS.secondary, r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Text Message Volume Chart
 * Bar chart showing text message interactions
 */
export function TextMessageChart({ data, timeframe }) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="time" 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar 
            dataKey="inboundTexts" 
            fill={COLORS.success} 
            name="Inbound SMS"
            radius={[8, 8, 0, 0]}
          />
          <Bar 
            dataKey="outboundTexts" 
            fill={COLORS.info} 
            name="Outbound SMS"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * WhatsApp Activity Chart
 * Area chart showing WhatsApp message volume
 */
export function WhatsAppActivityChart({ data, timeframe }) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="whatsappGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.teal} stopOpacity={0.8}/>
              <stop offset="95%" stopColor={COLORS.teal} stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="time" 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Area 
            type="monotone" 
            dataKey="whatsappMessages" 
            stroke={COLORS.teal} 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#whatsappGradient)" 
            name="WhatsApp Messages"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Channel Comparison Chart
 * Bar chart comparing different communication channels
 */
export function ChannelComparisonChart({ data }) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart 
          data={data} 
          layout="vertical"
          margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            type="number"
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            type="category"
            dataKey="channel" 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar 
            dataKey="messages" 
            fill={COLORS.primary} 
            name="Total Messages"
            radius={[0, 8, 8, 0]}
          />
          <Bar 
            dataKey="bookings" 
            fill={COLORS.success} 
            name="Bookings Generated"
            radius={[0, 8, 8, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Bookings Source Pie Chart
 * Shows booking distribution across channels
 */
export function BookingsSourceChart({ data }) {
  const chartData = [
    { name: 'WhatsApp', value: data.viaWhatsApp, color: COLORS.teal },
    { name: 'Voice Calls', value: data.viaCalls, color: COLORS.primary },
    { name: 'SMS/Text', value: data.viaSMS, color: COLORS.info }
  ];

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * All Communications Overview Chart
 * Combined line chart showing all communication types
 */
export function CommunicationsOverviewChart({ data, timeframe }) {
  return (
    <div style={{ width: '100%', height: 350 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="time" 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line 
            type="monotone" 
            dataKey="inboundCalls" 
            stroke={COLORS.primary} 
            strokeWidth={2}
            name="Inbound Calls"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="outboundCalls" 
            stroke={COLORS.secondary} 
            strokeWidth={2}
            name="Outbound Calls"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="whatsappMessages" 
            stroke={COLORS.teal} 
            strokeWidth={2}
            name="WhatsApp"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="bookings" 
            stroke={COLORS.success} 
            strokeWidth={2}
            name="Bookings"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Mini sparkline chart for metric cards
 */
export function MiniSparkline({ data, dataKey, color, height = 60 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <Area 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            strokeWidth={2}
            fillOpacity={1} 
            fill={`url(#gradient-${dataKey})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
