'use client';

import { useState } from 'react';
import Image from 'next/image';
import { 
  DashboardProvider,
  useDashboard,
  useCommunicationMetrics,
  useDashboardReservations
} from '../../contexts';
import { useLocale } from '../../contexts/LocaleContext';
import {
  CallVolumeChart,
  TextMessageChart,
  WhatsAppActivityChart,
  ChannelComparisonChart,
  BookingsSourceChart,
  CommunicationsOverviewChart
} from '../../components/dashboard/CommunicationCharts';
import {
  CommunicationMetricCard,
  SummaryMetricCard,
  ComparisonMetricCard,
  GDPRComplianceCard
} from '../../components/dashboard/MetricCards';
import UpcomingReservations from '../../components/booking/UpcomingReservations';
import styles from './Dashboard.module.css';
import metricsStyles from './DashboardMetrics.module.css';

// Password gate for dashboard access
const DASHBOARD_PASSWORD = typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_DASHBOARD_PASSWORD
  ? process.env.NEXT_PUBLIC_DASHBOARD_PASSWORD
  : '123password456';

function PasswordGate({ onAuth }) {
  const { t } = useLocale();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input === DASHBOARD_PASSWORD) {
      onAuth();
    } else {
      setError(t('dashboard.passwordGate.error'));
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-secondary)' }}>
      <form
        onSubmit={handleSubmit}
        style={{
          background: 'var(--surface-primary)',
          padding: 32,
          borderRadius: 12,
          boxShadow: '0 2px 16px rgba(0, 0, 0, 0.08)',
          minWidth: 320,
          border: '1px solid var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        <h2 style={{ marginBottom: 16 }}>{t('dashboard.passwordGate.title')}</h2>
        <input
          type="password"
          placeholder={t('dashboard.passwordGate.placeholder')}
          value={input}
          onChange={e => setInput(e.target.value)}
          style={{
            width: '100%',
            padding: 8,
            marginBottom: 12,
            borderRadius: 6,
            border: '1px solid var(--border-color)',
            background: 'var(--surface-primary)',
            color: 'var(--text-primary)'
          }}
        />
        <button type="submit" style={{ width: '100%', padding: 10, borderRadius: 6, background: '#2563eb', color: '#fff', border: 'none', fontWeight: 600 }}>
          {t('dashboard.passwordGate.submit')}
        </button>
        {error && <div style={{ color: '#ef4444', marginTop: 10 }}>{error}</div>}
      </form>
    </div>
  );
}

// Dashboard content component
function DashboardContent() {
  const { t } = useLocale();
  const { data: dashboardData, loading, error, timeframe, updateTimeframe, isRealTime, toggleRealTime } = useDashboard();
  const { metrics, timeSeries, channelComparison, compliance } = useCommunicationMetrics();
  const { reservations } = useDashboardReservations();

  // Real-time indicator
  const RealTimeIndicator = () => (
    <div className={styles.realTimeControls}>
      <button 
        onClick={toggleRealTime}
        className={`${styles.realTimeToggle} ${isRealTime ? styles.active : ''}`}
      >
        <div className={`${styles.indicator} ${isRealTime ? styles.live : ''}`}></div>
        {isRealTime ? t('dashboard.realTime.live') : t('dashboard.realTime.auto')}
      </button>
    </div>
  );

  if (error) {
    return (
      <div className={styles.dashboardLoading}>
        <div className={styles.loadingCard}>
          <h2 className={styles.loadingTitle}>{t('dashboard.status.errorTitle')}</h2>
          <p className={styles.loadingSubtitle}>{error}</p>
          <button 
            type="button" 
            onClick={() => location.reload()} 
            className={`${styles.timeframeButton} ${styles.active}`}
            style={{marginTop:'1rem'}}
          >
            {t('dashboard.buttons.reload')}
          </button>
        </div>
      </div>
    );
  }

  if (loading || !dashboardData || !metrics) {
    return (
      <div className={styles.dashboardLoading}>
        <div className={styles.loadingCard}>
          <div className={styles.loadingSpinner}></div>
          <h2 className={styles.loadingTitle}>{t('dashboard.status.loadingTitle')}</h2>
          <p className={styles.loadingSubtitle}>{t('dashboard.status.loadingSubtitle')}</p>
        </div>
      </div>
    );
  }

  // Calculate key totals
  const totalCalls = metrics.calls.inbound + metrics.calls.outbound;
  const totalTexts = metrics.texts.inbound + metrics.texts.outbound;
  const totalWhatsApp = metrics.whatsapp.inbound + metrics.whatsapp.outbound;

  return (
    <div className={styles.dashboardPage}>
      <div className={styles.dashboardContent}>
        
        {/* Header Section */}
        <section className={`${styles.dashboardIntro} ${metricsStyles.headerSection}`}>
          <div className={styles.introHeading}>
            <div className={styles.introBrand}>
              <div className={styles.dashboardLogo}>
                <Image
                  src="/mlogo1.png"
                  alt="MesaAI Logo"
                  width={56}
                  height={56}
                  className={styles.logoImage}
                  priority
                />
              </div>
              <div>
                <span className={styles.introEyebrow}>{t('dashboard.intro.eyebrow')}</span>
                <h1 className={styles.introTitle}>{t('dashboard.intro.title')}</h1>
              </div>
            </div>
            <p className={styles.introSubtitle}>
              {t('dashboard.intro.subtitle')}
            </p>
          </div>
        </section>

        {/* Controls */}
        <div className={styles.dashboardControls}>
          <div>
            <p className={styles.sectionTitle}>{t('dashboard.timeframeLabel')}</p>
            <div className={styles.timeframe}>
              {['day', 'week', 'month'].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateTimeframe(key)}
                  className={`${styles.timeframeButton} ${timeframe === key ? styles.active : ''}`}
                >
                  {key === 'day'
                    ? t('dashboard.timeframes.day')
                    : key === 'week'
                      ? t('dashboard.timeframes.week')
                      : t('dashboard.timeframes.month')}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.dashboardMeta}>
            <RealTimeIndicator />
            <button 
              onClick={() => window.location.href = '/settings'}
              className={styles.settingsButton}
              title={t('dashboard.buttons.settings')}
            >
              ⚙️ {t('dashboard.buttons.settings')}
            </button>
          </div>
        </div>

        {/* Executive Summary */}
        <section className={metricsStyles.summarySection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📊</span>
            {t('dashboard.sections.summary')}
          </h2>
          
          <div className={metricsStyles.summaryGrid}>
            <SummaryMetricCard
              title={t('dashboard.summary.totalInteractions')}
              primaryValue={metrics.totalInteractions.toLocaleString()}
              icon="💬"
              color="blue"
              secondaryMetrics={[
                { label: t('dashboard.summary.calls'), value: totalCalls, icon: '📞' }
                //{ label: 'WhatsApp', value: totalWhatsApp, icon: '💚' },
                //{ label: 'SMS', value: totalTexts, icon: '📱' }
              ]}
            />
            
            <SummaryMetricCard
              title={t('dashboard.summary.totalBookings')}
              primaryValue={metrics.bookings.total}
              icon="📅"
              color="green"
              secondaryMetrics={[
                { label: t('dashboard.summary.confirmed'), value: metrics.bookings.confirmed, icon: '✓' },
                { label: t('dashboard.summary.cancelled'), value: metrics.bookings.cancelled, icon: '✗' },
                { label: t('dashboard.summary.noShow'), value: metrics.bookings.noShow, icon: '⊘' }
              ]}
            />
          </div>
        </section>

        {/* Communication Metrics Grid */}
        <section className={metricsStyles.metricsSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📡</span>
            {t('dashboard.sections.channels')}
          </h2>
          
          <div className={metricsStyles.communicationGrid}>
            {/* Calls */}
            <ComparisonMetricCard
              title={t('dashboard.channels.voiceCalls')}
              icon="📞"
              color="blue"
              leftMetric={{
                label: t('dashboard.channels.inbound'),
                value: metrics.calls.inbound,
                subtitle: t('dashboard.labels.minutesAvg', { count: metrics.calls.averageDuration })
              }}
              rightMetric={{
                label: t('dashboard.channels.outbound'),
                value: metrics.calls.outbound,
                subtitle: t('dashboard.labels.minutesTotal', { count: metrics.calls.totalDuration })
              }}
            />

            {/* Texts/SMS */}
            {/*<ComparisonMetricCard
              title="SMS Messages"
              icon="📱"
              color="purple"
              leftMetric={{
                label: 'Received',
                value: metrics.texts.inbound,
                subtitle: 'From customers'
              }}
              rightMetric={{
                label: 'Sent',
                value: metrics.texts.outbound,
                subtitle: `${metrics.texts.averageResponseTime} min response`
              }}
            />*/}

            {/* WhatsApp */}
            {/*<ComparisonMetricCard
              title="WhatsApp"
              icon="💚"
              color="teal"
              leftMetric={{
                label: 'Messages In',
                value: metrics.whatsapp.inbound,
                subtitle: `${metrics.whatsapp.conversationsStarted} conversations`
              }}
              rightMetric={{
                label: 'Messages Out',
                value: metrics.whatsapp.outbound,
                subtitle: `${metrics.whatsapp.averageResponseTime} min response`
              }}
            />*/}

            {/* Bookings by Channel */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>{t('dashboard.channels.bookingsByChannel')}</h3>
              <BookingsSourceChart data={metrics.bookings} />
            </div>
          </div>
        </section>

        {/* Conversion Metrics */}
        <section className={metricsStyles.conversionSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>🎯</span>
            {t('dashboard.sections.conversion')}
          </h2>
          
          <div className={metricsStyles.conversionGrid}>
            <CommunicationMetricCard
              title={t('dashboard.conversion.callConversions')}
              value={`${metrics.conversions.callsToBookings}%`}
              subtitle={t('dashboard.labels.bookingsFromCalls', { count: metrics.bookings.viaCalls })}
              icon="📞"
              color="blue"
              trend={`${metrics.conversions.callsToBookings > 50 ? '+' : ''}${metrics.conversions.callsToBookings - 45}%`}
              trendDirection={metrics.conversions.callsToBookings > 50 ? 'up' : 'down'}
            />
            
            {/*<CommunicationMetricCard
              title="WhatsApp Conversions"
              value={`${metrics.conversions.whatsappToBookings}%`}
              subtitle={`${metrics.bookings.viaWhatsApp} bookings from WhatsApp`}
              icon="💚"
              color="teal"
              trend={`${metrics.conversions.whatsappToBookings > 60 ? '+' : ''}${metrics.conversions.whatsappToBookings - 55}%`}
              trendDirection={metrics.conversions.whatsappToBookings > 60 ? 'up' : 'down'}
            />
            
            <CommunicationMetricCard
              title="SMS Conversions"
              value={`${metrics.conversions.smsToBookings}%`}
              subtitle={`${metrics.bookings.viaSMS} bookings from SMS`}
              icon="📱"
              color="purple"
              trend={`${metrics.conversions.smsToBookings > 30 ? '+' : ''}${metrics.conversions.smsToBookings - 25}%`}
              trendDirection={metrics.conversions.smsToBookings > 30 ? 'up' : 'down'}
            />*/}
          </div>
        </section>

        {/* Charts Section */}
        <section className={metricsStyles.chartsSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📈</span>
            {t('dashboard.sections.trends')}
          </h2>
          
          <div className={metricsStyles.chartsGrid}>
            {/* Overview Chart */}
            <div className={metricsStyles.fullWidthChart}>
              <h3 className={metricsStyles.chartTitle}>{t('dashboard.charts.allOverview')}</h3>
              <CommunicationsOverviewChart data={timeSeries} timeframe={timeframe} />
            </div>

            {/* Call Volume */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>{t('dashboard.charts.callVolume')}</h3>
              <CallVolumeChart data={timeSeries} timeframe={timeframe} />
            </div>

            {/* Text Messages */}
            {/*<div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>SMS Activity</h3>
              <TextMessageChart data={timeSeries} timeframe={timeframe} />
            </div>*/}

            {/* WhatsApp */}
            {/*<div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>WhatsApp Activity</h3>
              <WhatsAppActivityChart data={timeSeries} timeframe={timeframe} />
            </div>*/}

            {/* Channel Comparison */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>{t('dashboard.charts.channelPerformance')}</h3>
              <ChannelComparisonChart data={channelComparison} />
            </div>
          </div>
        </section>

        {/* Bot vs Client Messages */}
        {/*<section className={metricsStyles.botSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>🤖</span>
            Automated vs. Manual
          </h2>
          
          <div className={metricsStyles.botGrid}>
            <CommunicationMetricCard
              title="Bot Messages (WhatsApp)"
              value={metrics.whatsapp.botMessages}
              subtitle="Automated responses"
              icon="🤖"
              color="indigo"
              trend="+12%"
              trendDirection="up"
            />
            
            <CommunicationMetricCard
              title="Client Messages (WhatsApp)"
              value={metrics.whatsapp.clientMessages}
              subtitle="Customer inquiries"
              icon="👤"
              color="orange"
              trend="+8%"
              trendDirection="up"
            />
            
            <CommunicationMetricCard
              title="Automated SMS"
              value={metrics.texts.automated}
              subtitle="System-generated"
              icon="⚡"
              color="purple"
              trend="+15%"
              trendDirection="up"
            />
            
            <CommunicationMetricCard
              title="Manual SMS"
              value={metrics.texts.manual}
              subtitle="Staff responses"
              icon="✍️"
              color="blue"
              trend="+5%"
              trendDirection="up"
            />
          </div>
        </section>*/}

        {/* Upcoming Reservations */}
        <section className={metricsStyles.reservationsSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📅</span>
            {t('dashboard.sections.reservations')}
          </h2>
          
          <div className={metricsStyles.reservationsCard}>
            <UpcomingReservations compact={true} maxItems={10} />
          </div>
        </section>

        {/* GDPR Compliance */}
        <section className={metricsStyles.complianceSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>🔒</span>
            {t('dashboard.sections.compliance')}
          </h2>
          
          <GDPRComplianceCard compliance={compliance} />
        </section>

      </div>
    </div>
  );
}

// Main exported component
export default function CommunicationDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return <PasswordGate onAuth={() => setIsAuthenticated(true)} />;
  }

  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}
