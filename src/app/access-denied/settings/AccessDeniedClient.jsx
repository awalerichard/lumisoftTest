'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from '../../../contexts/LocaleContext';
import styles from '../../settings/Settings.module.css';

const REDIRECT_SECONDS = 5;

export default function AccessDeniedClient() {
  const router = useRouter();
  const { t } = useLocale();
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      router.replace('/dashboard');
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft, router]);

  return (
    <div className={styles.accessDeniedContainer}>
      <div className={styles.accessDeniedCard}>
        <h1 className={styles.accessDeniedTitle}>{t('accessDenied.title')}</h1>
        <p className={styles.accessDeniedText}>{t('accessDenied.description')}</p>
        <p className={styles.accessDeniedText}>
          {t('accessDenied.redirectNotice', { seconds: secondsLeft })}
        </p>
        <div className={styles.accessDeniedActions}>
          <Link href="/dashboard" className={styles.primaryButton}>
            {t('accessDenied.backToDashboard')}
          </Link>
          <Link href="mailto:support@mesa-ai.net" className={styles.secondaryButton}>
            {t('accessDenied.contactSupport')}
          </Link>
        </div>
      </div>
    </div>
  );
}
