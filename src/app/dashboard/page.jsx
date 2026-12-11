"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  DashboardProvider,
  useDashboard,
  useCommunicationMetrics,
  useDashboardReservations,
  useLocale,
  useTheme,
  useAuth,
} from "../../contexts";
import { getAccessToken } from "../../lib/supabaseClient";
import AuthGate from "../../components/auth/AuthGate";
import {
  CallVolumeChart,
  TextMessageChart,
  WhatsAppActivityChart,
  ChannelComparisonChart,
  BookingsSourceChart,
  CommunicationsOverviewChart,
} from "../../components/dashboard/CommunicationCharts";
import DashboardRestaurantDebug from "../../components/dashboard/DashboardRestaurantDebug";
import {
  CommunicationMetricCard,
  SummaryMetricCard,
  ComparisonMetricCard,
  GDPRComplianceCard,
} from "../../components/dashboard/MetricCards";
import UpcomingReservations from "../../components/booking/UpcomingReservations";
import MessageViewer from "../../components/dashboard/MessageViewer";
import styles from "./Dashboard.module.css";
import metricsStyles from "./DashboardMetrics.module.css";
import ReservationsTable from "../../components/dashboard/ReservationsTable";
// Dashboard content component
function DashboardContent({ onLogout, currentUser, canAccessSettings }) {
  const {
    data: dashboardData,
    loading,
    error,
    timeframe,
    updateTimeframe,
    isRealTime,
    toggleRealTime,
  } = useDashboard();
  const { metrics, timeSeries, channelComparison, compliance } =
    useCommunicationMetrics();
  const { reservations } = useDashboardReservations();
  const { t } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const userInitial =
    currentUser?.email?.[0]?.toUpperCase() ||
    currentUser?.role?.[0]?.toUpperCase() ||
    "?";
  const userLabel =
    currentUser?.email ||
    (currentUser?.role === "admin" ? "Admin" : t("dashboard.user.unknownUser"));

  // Real-time indicator
  const RealTimeIndicator = () => (
    <div className={styles.realTimeControls}>
      <button
        onClick={toggleRealTime}
        className={`${styles.realTimeToggle} ${isRealTime ? styles.active : ""}`}
      >
        <div
          className={`${styles.indicator} ${isRealTime ? styles.live : ""}`}
        ></div>
        {isRealTime
          ? t("dashboard.realTime.live")
          : t("dashboard.realTime.auto")}
      </button>
    </div>
  );

  if (error) {
    return (
      <div className={styles.dashboardLoading}>
        <div className={styles.loadingCard}>
          <h2 className={styles.loadingTitle}>
            {t("dashboard.status.errorTitle")}
          </h2>
          <p className={styles.loadingSubtitle}>{error}</p>
          <button
            type="button"
            onClick={() => location.reload()}
            className={`${styles.timeframeButton} ${styles.active}`}
            style={{ marginTop: "1rem" }}
          >
            {t("dashboard.buttons.reload")}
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
          <h2 className={styles.loadingTitle}>
            {t("dashboard.status.loadingTitle")}
          </h2>
          <p className={styles.loadingSubtitle}>
            {t("dashboard.status.loadingSubtitle")}
          </p>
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
        <DashboardRestaurantDebug />

        {/* Header Section */}
        <section
          className={`${styles.dashboardIntro} ${metricsStyles.headerSection}`}
        >
          <div className={styles.introHeading}>
            <div className={styles.introBrand}>
              <div className={styles.dashboardLogo}>
                <Image
                  src="/mlogo1.png"
                  alt={t("dashboard.logoAlt")}
                  width={56}
                  height={56}
                  className={styles.logoImage}
                  priority
                />
              </div>
              <div>
                <span className={styles.introEyebrow}>
                  {t("dashboard.intro.eyebrow")}
                </span>
                <h1 className={styles.introTitle}>
                  {t("dashboard.intro.title")}
                </h1>
              </div>
            </div>
            <p className={styles.introSubtitle}>
              {t("dashboard.intro.subtitle")}
            </p>
          </div>
        </section>

        {/* Controls */}
        <div className={styles.dashboardControls}>
          <div>
            <p className={styles.sectionTitle}>
              {t("dashboard.timeframeLabel")}
            </p>
            <div className={styles.timeframe}>
              {["day", "week", "month"].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateTimeframe(key)}
                  className={`${styles.timeframeButton} ${timeframe === key ? styles.active : ""}`}
                >
                  {key === "day"
                    ? t("dashboard.timeframes.day")
                    : key === "week"
                      ? t("dashboard.timeframes.week")
                      : t("dashboard.timeframes.month")}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.dashboardMeta}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "8px 12px",
                background: "var(--surface-secondary)",
                borderRadius: 12,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "#06b6d4",
                  color: "var(--text-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                {userInitial}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--text-secondary)",
                    lineHeight: 1.2,
                  }}
                >
                  {t("dashboard.user.signedIn")}
                </div>
                <div
                  style={{
                    fontSize: 14,
                    color: "var(--text-primary)",
                    fontWeight: 600,
                  }}
                >
                  {userLabel}
                </div>
              </div>
            </div>
            {canAccessSettings ? (
              <a
                href="/settings?tab=restaurant"
                className={styles.settingsButton}
                title={t("dashboard.buttons.settings")}
              >
                ⚙️ {t("dashboard.buttons.settings")}
              </a>
            ) : null}
            <button
              type="button"
              onClick={toggleTheme}
              className={styles.themeButton}
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>
            <RealTimeIndicator />
            <button
              onClick={onLogout}
              className={styles.logoutButton}
              title={t("dashboard.buttons.logout")}
            >
              🚪 {t("dashboard.buttons.logout")}
            </button>
          </div>
        </div>

        {/* Executive Summary */}
        <section id="summary" className={metricsStyles.summarySection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📊</span>
            {t("dashboard.sections.summary")}
          </h2>

          <div className={metricsStyles.summaryGrid}>
            <SummaryMetricCard
              title={t("dashboard.summary.totalInteractions")}
              primaryValue={metrics.totalInteractions.toLocaleString()}
              icon="💬"
              color="blue"
              secondaryMetrics={[
                {
                  label: t("dashboard.summary.calls"),
                  value: totalCalls,
                  icon: "📞",
                },
                {
                  label: t("dashboard.summary.whatsapp"),
                  value: totalWhatsApp,
                  icon: "💚",
                },
                {
                  label: t("dashboard.summary.sms"),
                  value: totalTexts,
                  icon: "📱",
                },
              ]}
            />

            <SummaryMetricCard
              title={t("dashboard.summary.totalBookings")}
              primaryValue={metrics.bookings.total}
              icon="📅"
              color="green"
              secondaryMetrics={[
                {
                  label: t("dashboard.summary.confirmed"),
                  value: metrics.bookings.confirmed,
                  icon: "✓",
                },
                {
                  label: t("dashboard.summary.cancelled"),
                  value: metrics.bookings.cancelled,
                  icon: "✗",
                },
                {
                  label: t("dashboard.summary.noShow"),
                  value: metrics.bookings.noShow,
                  icon: "⊘",
                },
              ]}
            />
          </div>
        </section>

        {/* Communication Metrics Grid */}
        <section id="channels" className={metricsStyles.metricsSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📡</span>
            {t("dashboard.sections.channels")}
          </h2>

          <div className={metricsStyles.communicationGrid}>
            {/* Calls */}
            <ComparisonMetricCard
              title={t("dashboard.channels.voiceCalls")}
              icon="📞"
              color="blue"
              leftMetric={{
                label: t("dashboard.channels.inbound"),
                value: metrics.calls.inbound,
                subtitle: t("dashboard.labels.minutesAvg", {
                  count: metrics.calls.averageDuration,
                }),
              }}
              rightMetric={{
                label: t("dashboard.channels.outbound"),
                value: metrics.calls.outbound,
                subtitle: t("dashboard.labels.minutesTotal", {
                  count: metrics.calls.totalDuration,
                }),
              }}
            />

            {/* Texts/SMS */}
            <ComparisonMetricCard
              title={t("dashboard.channels.smsMessages")}
              icon="📱"
              color="purple"
              leftMetric={{
                label: t("dashboard.channels.received"),
                value: metrics.texts.inbound,
                subtitle: t("dashboard.labels.fromCustomers"),
              }}
              rightMetric={{
                label: t("dashboard.channels.sent"),
                value: metrics.texts.outbound,
                subtitle: t("dashboard.labels.minutesResponse", {
                  count: metrics.texts.averageResponseTime,
                }),
              }}
            />

            {/* WhatsApp */}
            <ComparisonMetricCard
              title={t("dashboard.channels.whatsapp")}
              icon="💚"
              color="teal"
              leftMetric={{
                label: t("dashboard.channels.messagesIn"),
                value: metrics.whatsapp.inbound,
                subtitle: t("dashboard.labels.conversations", {
                  count: metrics.whatsapp.conversationsStarted,
                }),
              }}
              rightMetric={{
                label: t("dashboard.channels.messagesOut"),
                value: metrics.whatsapp.outbound,
                subtitle: t("dashboard.labels.minutesResponse", {
                  count: metrics.whatsapp.averageResponseTime,
                }),
              }}
            />

            {/* Bookings by Channel */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>
                {t("dashboard.channels.bookingsByChannel")}
              </h3>
              <BookingsSourceChart data={metrics.bookings} />
            </div>
          </div>
        </section>

        {/* Conversion Metrics */}
        <section id="conversion" className={metricsStyles.conversionSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>🎯</span>
            {t("dashboard.sections.conversion")}
          </h2>

          <div className={metricsStyles.conversionGrid}>
            <CommunicationMetricCard
              title={t("dashboard.conversion.callConversions")}
              value={`${metrics.conversions.callsToBookings}%`}
              subtitle={t("dashboard.labels.bookingsFromCalls", {
                count: metrics.bookings.viaCalls,
              })}
              icon="📞"
              color="blue"
              trend={`${metrics.conversions.callsToBookings > 50 ? "+" : ""}${metrics.conversions.callsToBookings - 45}%`}
              trendDirection={
                metrics.conversions.callsToBookings > 50 ? "up" : "down"
              }
            />

            <CommunicationMetricCard
              title={t("dashboard.conversion.whatsappConversions")}
              value={`${metrics.conversions.whatsappToBookings}%`}
              subtitle={t("dashboard.labels.bookingsFromWhatsApp", {
                count: metrics.bookings.viaWhatsApp,
              })}
              icon="💚"
              color="teal"
              trend={`${metrics.conversions.whatsappToBookings > 60 ? "+" : ""}${metrics.conversions.whatsappToBookings - 55}%`}
              trendDirection={
                metrics.conversions.whatsappToBookings > 60 ? "up" : "down"
              }
            />

            <CommunicationMetricCard
              title={t("dashboard.conversion.smsConversions")}
              value={`${metrics.conversions.smsToBookings}%`}
              subtitle={t("dashboard.labels.bookingsFromSms", {
                count: metrics.bookings.viaSMS,
              })}
              icon="📱"
              color="purple"
              trend={`${metrics.conversions.smsToBookings > 30 ? "+" : ""}${metrics.conversions.smsToBookings - 25}%`}
              trendDirection={
                metrics.conversions.smsToBookings > 30 ? "up" : "down"
              }
            />
          </div>
        </section>

        {/* Charts Section */}
        <section id="trends" className={metricsStyles.chartsSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📈</span>
            {t("dashboard.sections.trends")}
          </h2>

          <div className={metricsStyles.chartsGrid}>
            {/* Overview Chart */}
            <div className={metricsStyles.fullWidthChart}>
              <h3 className={metricsStyles.chartTitle}>
                {t("dashboard.charts.allOverview")}
              </h3>
              <CommunicationsOverviewChart
                data={timeSeries}
                timeframe={timeframe}
              />
            </div>

            {/* Call Volume */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>
                {t("dashboard.charts.callVolume")}
              </h3>
              <CallVolumeChart data={timeSeries} timeframe={timeframe} />
            </div>

            {/* Text Messages */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>
                {t("dashboard.charts.smsActivity")}
              </h3>
              <TextMessageChart data={timeSeries} timeframe={timeframe} />
            </div>

            {/* WhatsApp */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>
                {t("dashboard.charts.whatsappActivity")}
              </h3>
              <WhatsAppActivityChart data={timeSeries} timeframe={timeframe} />
            </div>

            {/* Channel Comparison */}
            <div className={metricsStyles.chartCard}>
              <h3 className={metricsStyles.chartTitle}>
                {t("dashboard.charts.channelPerformance")}
              </h3>
              <ChannelComparisonChart data={channelComparison} />
            </div>
          </div>
        </section>

        {/* Bot vs Client Messages */}
        <section id="automation" className={metricsStyles.botSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>🤖</span>
            {t("dashboard.sections.automation")}
          </h2>

          <div className={metricsStyles.botGrid}>
            <CommunicationMetricCard
              title={t("dashboard.automation.botMessagesWhatsApp")}
              value={metrics.whatsapp.botMessages}
              subtitle={t("dashboard.automation.automatedResponses")}
              icon="🤖"
              color="indigo"
              trend="+12%"
              trendDirection="up"
            />

            <CommunicationMetricCard
              title={t("dashboard.automation.clientMessagesWhatsApp")}
              value={metrics.whatsapp.clientMessages}
              subtitle={t("dashboard.automation.customerInquiries")}
              icon="👤"
              color="orange"
              trend="+8%"
              trendDirection="up"
            />

            <CommunicationMetricCard
              title={t("dashboard.automation.automatedSms")}
              value={metrics.texts.automated}
              subtitle={t("dashboard.automation.systemGenerated")}
              icon="⚡"
              color="purple"
              trend="+15%"
              trendDirection="up"
            />

            <CommunicationMetricCard
              title={t("dashboard.automation.manualSms")}
              value={metrics.texts.manual}
              subtitle={t("dashboard.automation.staffResponses")}
              icon="✍️"
              color="blue"
              trend="+5%"
              trendDirection="up"
            />
          </div>
        </section>

        {/* Upcoming Reservations */}
        <section
          id="reservations"
          className={metricsStyles.reservationsSection}
        >
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>📅</span>
            {t("dashboard.sections.reservations")}
          </h2>

          <div className={metricsStyles.reservationsCard}>
            {/* <UpcomingReservations compact={true} maxItems={10} /> */}
            <ReservationsTable />
          </div>
        </section>

        {/* Live Messages Section */}
        <section id="messages" className={metricsStyles.messagesSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>💬</span>
            {t("dashboard.sections.messages")}
            <span className={metricsStyles.sectionBadge}>
              {t("dashboard.badges.new")}
            </span>
          </h2>

          <div className={metricsStyles.messagesCard}>
            <MessageViewer autoRefresh={isRealTime} refreshInterval={30000} />
          </div>

          <div className={metricsStyles.privacyNote}>
            <span className={metricsStyles.privacyIcon}>🔒</span>
            <span>
              {t("dashboard.messages.privacyNote")}{" "}
              <a href="/settings">{t("dashboard.messages.settingsLink")}</a>.
            </span>
          </div>
        </section>

        {/* GDPR Compliance */}
        <section id="compliance" className={metricsStyles.complianceSection}>
          <h2 className={metricsStyles.sectionHeading}>
            <span className={metricsStyles.sectionIcon}>🔒</span>
            {t("dashboard.sections.compliance")}
          </h2>

          <GDPRComplianceCard compliance={compliance} />
        </section>
      </div>
    </div>
  );
}

// Main exported component
const FullPageLoading = ({ label }) => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-700">
    <div className="flex flex-col items-center gap-3">
      <div
        className="h-10 w-10 rounded-full border-2 border-slate-300 border-t-cyan-500 animate-spin"
        aria-label="Loading"
      />
      <p className="text-sm">{label}</p>
    </div>
  </div>
);

const MessageScreen = ({ title, subtitle, actions }) => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-800 px-4">
    <div className="max-w-xl w-full bg-white shadow-sm rounded-xl p-8 border border-slate-200">
      <h2 className="text-2xl font-semibold mb-2">{title}</h2>
      <p className="text-slate-600 mb-4">{subtitle}</p>
      {actions}
    </div>
  </div>
);

const PaywallScreen = ({ entitlement, copy }) => (
  <MessageScreen
    title={copy.title}
    subtitle={copy.subtitle}
    actions={
      <div className="space-y-3">
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
          <div>
            <strong>{copy.plan}:</strong> {entitlement?.plan || "—"}
          </div>
          <div>
            <strong>{copy.status}:</strong>{" "}
            {entitlement?.status || copy.inactiveStatus}
          </div>
          <div>
            <strong>{copy.billing}:</strong>{" "}
            {entitlement?.billing_method || "—"}
          </div>
          <div>
            <strong>{copy.accessUntil}:</strong>{" "}
            {entitlement?.access_until
              ? new Date(entitlement.access_until).toLocaleString()
              : "—"}
          </div>
        </div>
        <div className="flex gap-3">
          <a
            href="mailto:info@lumisoft.fi"
            className="px-4 py-2 bg-black text-white rounded-md"
            rel="noreferrer"
            onClick={(e) => {
              e.preventDefault();
              window.location.href = "mailto:info@lumisoft.fi";
            }}
          >
            {copy.contactSales}
          </a>
          <a
            href="/login"
            className="px-4 py-2 border border-slate-300 rounded-md"
          >
            {copy.switchAccount}
          </a>
        </div>
      </div>
    }
  />
);

const AccessErrorScreen = ({
  message,
  title,
  fallbackSubtitle,
  actionLabel,
  showSignIn = false,
}) => (
  <MessageScreen
    title={title}
    subtitle={message || fallbackSubtitle}
    actions={
      <div className="flex flex-col sm:flex-row gap-3">
        {showSignIn ? (
          <a
            href="/login"
            className="px-4 py-2 bg-black text-white rounded-md inline-block text-center"
          >
            Sign In
          </a>
        ) : (
          <a
            href="mailto:info@lumisoft.fi"
            className="px-4 py-2 bg-black text-white rounded-md inline-block text-center"
            rel="noreferrer"
            onClick={(e) => {
              e.preventDefault();
              window.location.href = "mailto:info@lumisoft.fi";
            }}
          >
            {actionLabel}
          </a>
        )}
      </div>
    }
  />
);

function DashboardMain() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const { t } = useLocale();
  const [accessState, setAccessState] = useState({
    checking: true,
    paywall: null,
    noRestaurant: false,
    message: "",
  });
  const [membershipRole, setMembershipRole] = useState(null);
  const [membershipChecked, setMembershipChecked] = useState(false);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const loadAccess = async () => {
      setAccessState({
        checking: true,
        paywall: null,
        noRestaurant: false,
        message: "",
      });
      setMembershipRole(null);
      setMembershipChecked(false);
      try {
        // Get auth token
        const token = await getAccessToken();
        const headers = {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };

        const [summaryResponse, restaurantResponse] = await Promise.all([
          fetch("/api/dashboard/summary", {
            headers,
            credentials: "include",
          }),
          fetch("/api/restaurant", {
            headers,
            credentials: "include",
          }),
        ]);

        const parsed = await summaryResponse.json().catch(() => null);

        if (!summaryResponse.ok) {
          const error = new Error("Access check failed");
          // @ts-expect-error attach response details
          error.status = summaryResponse.status;
          // @ts-expect-error attach response details
          error.body = parsed;
          // @ts-expect-error attach response details
          error.code = parsed?.code;
          throw error;
        }

        const restaurantPayload = await restaurantResponse
          .json()
          .catch(() => null);
        if (!cancelled) {
          setMembershipRole(restaurantPayload?.membership?.role ?? null);
          setMembershipChecked(true);
        }

        if (cancelled) return;
        setAccessState({
          checking: false,
          paywall: null,
          noRestaurant: false,
          message: "",
        });
      } catch (err) {
        if (cancelled) return;
        setMembershipRole(null);
        setMembershipChecked(true);
        const code = err?.code || err?.body?.code;
        if (err?.status === 403 && code === "PAYWALL") {
          setAccessState({
            checking: false,
            paywall: err?.body?.entitlement || null,
            noRestaurant: false,
            message: "",
          });
        } else if (err?.status === 403 && code === "NO_RESTAURANT") {
          setAccessState({
            checking: false,
            paywall: null,
            noRestaurant: true,
            message: t("dashboard.status.noRestaurant"),
          });
        } else if (err?.status === 401) {
          setAccessState({
            checking: false,
            paywall: null,
            noRestaurant: false,
            message: t("dashboard.status.signInAgain"),
          });
        } else {
          setAccessState({
            checking: false,
            paywall: null,
            noRestaurant: false,
            message: t("dashboard.status.accessFailed"),
          });
        }
      }
    };

    loadAccess();

    return () => {
      cancelled = true;
    };
  }, [user, t]);

  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/login");
    } catch (err) {
      console.error("Failed to sign out", err);
    }
  };

  const paywallCopy = {
    title: t("dashboard.paywall.title"),
    subtitle: t("dashboard.paywall.subtitle"),
    plan: t("dashboard.paywall.plan"),
    status: t("dashboard.paywall.status"),
    billing: t("dashboard.paywall.billing"),
    accessUntil: t("dashboard.paywall.accessUntil"),
    inactiveStatus: t("dashboard.paywall.inactiveStatus"),
    contactSales: t("dashboard.buttons.contactSales"),
    switchAccount: t("dashboard.buttons.switchAccount"),
  };

  const normalizedRole = membershipRole?.toLowerCase();
  const canAccessSettings =
    membershipChecked &&
    (normalizedRole === "owner" || normalizedRole === "admin");

  return (
    <>
      {accessState.checking ? (
        <FullPageLoading label={t("dashboard.status.accessCheck")} />
      ) : accessState.paywall ? (
        <PaywallScreen entitlement={accessState.paywall} copy={paywallCopy} />
      ) : accessState.noRestaurant ? (
        <AccessErrorScreen
          message={accessState.message}
          title={t("dashboard.accessError.title")}
          fallbackSubtitle={t("dashboard.accessError.subtitleFallback")}
          actionLabel={t("dashboard.buttons.requestAccess")}
        />
      ) : accessState.message ? (
        <AccessErrorScreen
          message={accessState.message}
          title={t("dashboard.accessError.title")}
          fallbackSubtitle={t("dashboard.accessError.subtitleFallback")}
          actionLabel={t("dashboard.buttons.requestAccess")}
          showSignIn={accessState.message === t("dashboard.status.signInAgain")}
        />
      ) : (
        <DashboardProvider>
          <DashboardContent
            onLogout={handleLogout}
            currentUser={{ email: user.email, role: membershipRole || "staff" }}
            canAccessSettings={canAccessSettings}
          />
        </DashboardProvider>
      )}
    </>
  );
}

export default function CommunicationDashboard() {
  return (
    <AuthGate redirectPath="/login">
      <DashboardMain />
    </AuthGate>
  );
}
