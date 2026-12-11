'use client';

import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';
import styles from './HeroSection.module.css';

export default function HeroSection() {
  const { t } = useLocale();
  const stats = t('hero.stats');
  const showcaseItems = t('hero.showcaseItems');

  return (
    <section className={styles.hero}>
      <div className={styles.heroBackground} aria-hidden />
      <div className={styles.container}>
        <div className={styles.content}>
          <span className={styles.badge}>{t('hero.badge')}</span>
          <h1 className={styles.heading}>
            {t('hero.heading')}
          </h1>
          <p className={styles.description}>
            {t('hero.description')}
          </p>
          <p className={styles.betaNote}>{t('hero.betaNote')}</p>

          <div className={styles.actions}>
            <Link
              href={{ pathname: '/', query: { source: 'hero-join-waitlist' }, hash: 'waitlist-form' }}
              className={styles.primaryAction}
            >
              {t('hero.primaryAction')}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
          </div>

          <div className={styles.statsHeader}>
            <span className={styles.statsLabel}>{t('hero.statsLabel')}</span>
            <span className={styles.statsNote}>{t('hero.statsNote')}</span>
          </div>

          <dl className={styles.stats}>
            {stats.map((item) => (
              <div key={item.label} className={styles.statItem}>
                <dt className={styles.statValue}>{item.value}</dt>
                <dd className={styles.statLabel}>{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className={styles.showcase} aria-label="Concierge preview">
          <div className={styles.showcaseHeader}>
            <p className={styles.showcaseTitle}>{t('hero.showcaseTitle')}</p>
            <span className={styles.showcaseBadge}>{t('hero.showcaseBadge')}</span>
          </div>
          <div className={styles.showcaseList}>
            {showcaseItems.map((item) => (
              <div key={item.title} className={styles.showcaseItem}>
                <span className={styles.showcaseIcon}>
                  <Star size={14} strokeWidth={2} aria-hidden />
                </span>
                <div className={styles.showcaseCopy}>
                  <p className={styles.showcaseHeadline}>{item.title}</p>
                  <p className={styles.showcaseDescription}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
          <div className={styles.showcaseFooter}>
            <div className={styles.avatarStack} aria-hidden>
              <span>LC</span>
              <span>HB</span>
              <span>NS</span>
            </div>
              <span className={styles.avatarLabel}>{t('hero.avatarLabel')}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
