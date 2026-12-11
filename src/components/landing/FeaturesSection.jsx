'use client';

import {
  Activity,
  ArrowRight,
  MessageSquareText,
  Repeat,
  TrendingUp,
  UserRound,
  UsersRound,
} from 'lucide-react';
import styles from './FeaturesSection.module.css';
import { useLocale } from '../../contexts/LocaleContext';

const icons = [
  <MessageSquareText key="message" size={22} strokeWidth={1.8} aria-hidden />,
  <UserRound key="profile" size={22} strokeWidth={1.8} aria-hidden />,
  <Repeat key="sync" size={22} strokeWidth={1.8} aria-hidden />,
  <TrendingUp key="growth" size={22} strokeWidth={1.8} aria-hidden />,
  <UsersRound key="team" size={22} strokeWidth={1.8} aria-hidden />,
  <Activity key="signal" size={22} strokeWidth={1.8} aria-hidden />,
];

export default function FeaturesSection() {
  const { t } = useLocale();
  const features = t('features.items');

  return (
    <section id="features" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.kicker}>{t('features.kicker')}</span>
          <h2 className={styles.title}>{t('features.title')}</h2>
          <p className={styles.subtitle}>{t('features.subtitle')}</p>
          <a href="#how-it-works" className={styles.secondaryLink}>
            {t('hero.secondaryAction')}
          </a>
        </header>

        <div className={styles.grid}>
          {features.map((feature, index) => (
            <article key={feature.title} className={styles.card}>
              <span className={styles.icon}>{icons[index]}</span>
              <h3 className={styles.cardTitle}>{feature.title}</h3>
              <p className={styles.cardDescription}>{feature.description}</p>
              <span className={styles.cardFooter}>
                {feature.footer}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
