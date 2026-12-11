'use client';

import { MiniSparkline } from './CommunicationCharts';
import { useLocale } from '../../contexts/LocaleContext';
import styles from './MetricCards.module.css';

/**
 * Communication Metric Card
 * Displays a single metric with icon, value, trend, and mini chart
 */
export function CommunicationMetricCard({ 
  title, 
  value, 
  subtitle,
  icon, 
  trend, 
  trendDirection, // 'up', 'down', 'neutral'
  color, // 'blue', 'green', 'purple', 'orange', 'teal'
  sparklineData,
  sparklineKey,
  onClick
}) {
  const colorMap = {
    blue: '#4338ca',
    green: '#10b981',
    purple: '#8b5cf6',
    orange: '#f97316',
    teal: '#14b8a6',
    red: '#ef4444',
    indigo: '#6366f1'
  };

  const getTrendClass = () => {
    if (trendDirection === 'up') return styles.trendUp;
    if (trendDirection === 'down') return styles.trendDown;
    return styles.trendNeutral;
  };

  return (
    <div 
      className={`${styles.metricCard} ${onClick ? styles.clickable : ''}`}
      onClick={onClick}
      style={{ borderTopColor: colorMap[color] || colorMap.blue }}
    >
      <div className={styles.metricHeader}>
        <div className={styles.metricIcon} style={{ backgroundColor: `${colorMap[color]}20` }}>
          <span style={{ color: colorMap[color] }}>{icon}</span>
        </div>
        {trend && (
          <div className={`${styles.trendBadge} ${getTrendClass()}`}>
            <span className={styles.trendArrow}>
              {trendDirection === 'up' ? '↑' : trendDirection === 'down' ? '↓' : '→'}
            </span>
            {trend}
          </div>
        )}
      </div>
      
      <div className={styles.metricBody}>
        <h3 className={styles.metricTitle}>{title}</h3>
        <div className={styles.metricValue}>{value}</div>
        {subtitle && <p className={styles.metricSubtitle}>{subtitle}</p>}
      </div>
      
      {sparklineData && sparklineKey && (
        <div className={styles.sparklineContainer}>
          <MiniSparkline 
            data={sparklineData} 
            dataKey={sparklineKey}
            color={colorMap[color] || colorMap.blue}
            height={50}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Summary Metric Card (Larger, for key insights)
 */
export function SummaryMetricCard({ 
  title, 
  primaryValue, 
  secondaryMetrics, // Array of { label, value, icon }
  icon,
  color
}) {
  const colorMap = {
    blue: '#4338ca',
    green: '#10b981',
    purple: '#8b5cf6',
    orange: '#f97316',
    teal: '#14b8a6'
  };

  return (
    <div className={styles.summaryCard} style={{ borderLeftColor: colorMap[color] || colorMap.blue }}>
      <div className={styles.summaryHeader}>
        <div className={styles.summaryIcon} style={{ backgroundColor: `${colorMap[color]}20` }}>
          <span style={{ color: colorMap[color], fontSize: '2rem' }}>{icon}</span>
        </div>
        <div className={styles.summaryInfo}>
          <h3 className={styles.summaryTitle}>{title}</h3>
          <div className={styles.summaryValue}>{primaryValue}</div>
        </div>
      </div>
      
      {secondaryMetrics && secondaryMetrics.length > 0 && (
        <div className={styles.summaryMetrics}>
          {secondaryMetrics.map((metric, idx) => (
            <div key={idx} className={styles.summaryMetricItem}>
              <span className={styles.summaryMetricIcon}>{metric.icon}</span>
              <div>
                <div className={styles.summaryMetricLabel}>{metric.label}</div>
                <div className={styles.summaryMetricValue}>{metric.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Comparison Metric Card
 * Shows two related metrics side by side
 */
export function ComparisonMetricCard({ 
  title, 
  leftMetric, 
  rightMetric,
  icon,
  color 
}) {
  const colorMap = {
    blue: '#4338ca',
    green: '#10b981',
    purple: '#8b5cf6',
    orange: '#f97316',
    teal: '#14b8a6'
  };

  return (
    <div className={styles.comparisonCard}>
      <div className={styles.comparisonHeader}>
        <div className={styles.comparisonIcon} style={{ backgroundColor: `${colorMap[color]}20` }}>
          <span style={{ color: colorMap[color] }}>{icon}</span>
        </div>
        <h3 className={styles.comparisonTitle}>{title}</h3>
      </div>
      
      <div className={styles.comparisonBody}>
        <div className={styles.comparisonMetric}>
          <div className={styles.comparisonLabel}>{leftMetric.label}</div>
          <div className={styles.comparisonValue} style={{ color: colorMap[color] }}>
            {leftMetric.value}
          </div>
          {leftMetric.subtitle && (
            <div className={styles.comparisonSubtitle}>{leftMetric.subtitle}</div>
          )}
        </div>
        
        <div className={styles.comparisonDivider}></div>
        
        <div className={styles.comparisonMetric}>
          <div className={styles.comparisonLabel}>{rightMetric.label}</div>
          <div className={styles.comparisonValue} style={{ color: colorMap[color] }}>
            {rightMetric.value}
          </div>
          {rightMetric.subtitle && (
            <div className={styles.comparisonSubtitle}>{rightMetric.subtitle}</div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * GDPR Compliance Indicator Card
 */
export function GDPRComplianceCard({ compliance }) {
  const { t } = useLocale();

  return (
    <div className={styles.gdprCard}>
      <div className={styles.gdprHeader}>
        <div className={styles.gdprIcon}>🔒</div>
        <div>
          <h3 className={styles.gdprTitle}>{t('dashboard.gdpr.title')}</h3>
          <div className={styles.gdprStatus}>
            <span className={styles.gdprBadge}>
              ✓ {compliance?.complianceLevel === 'full'
                ? t('dashboard.gdpr.fullyCompliant')
                : t('dashboard.gdpr.compliant')}
            </span>
          </div>
        </div>
      </div>
      
      <div className={styles.gdprBody}>
        <p className={styles.gdprNotice}>{compliance?.privacyNotice}</p>
        
        <div className={styles.gdprMetrics}>
          <div className={styles.gdprMetricItem}>
            <span className={styles.gdprMetricLabel}>{t('dashboard.gdpr.dataRetention')}</span>
            <span className={styles.gdprMetricValue}>
              {t('dashboard.gdpr.dataRetentionValue', { count: compliance?.dataRetentionDays })}
            </span>
          </div>
          <div className={styles.gdprMetricItem}>
            <span className={styles.gdprMetricLabel}>{t('dashboard.gdpr.anonymization')}</span>
            <span className={styles.gdprMetricValue}>
              {compliance?.anonymizationEnabled
                ? t('dashboard.gdpr.enabled')
                : t('dashboard.gdpr.disabled')}
            </span>
          </div>
          <div className={styles.gdprMetricItem}>
            <span className={styles.gdprMetricLabel}>{t('dashboard.gdpr.lastAudit')}</span>
            <span className={styles.gdprMetricValue}>
              {compliance?.lastAudit
                ? new Date(compliance.lastAudit).toLocaleDateString()
                : t('dashboard.gdpr.notAvailable')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
