'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useMemo, useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../contexts';
import { useLocale } from '../../contexts/LocaleContext';
import styles from '../auth/AuthPage.module.css';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const redirectTo = useMemo(() => searchParams.get('redirectTo') || '/dashboard', [searchParams]);
  const { user, loading, signIn } = useAuth();
  const { t } = useLocale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(() => {
    const authError = searchParams.get('error');
    if (!authError) return '';
    if (authError === 'invalid_or_expired_link') return 'This authentication link is invalid or has expired.';
    if (authError === 'auth_not_configured') return 'Authentication is temporarily unavailable.';
    return 'We could not complete authentication. Please try again.';
  });
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectTo);
    }
  }, [loading, user, router, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    const isValidEmail = /.+@.+\..+/.test(trimmedEmail);
    if (!isValidEmail) {
      setError(t('auth.login.errors.invalidEmail'));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.login.errors.shortPassword'));
      return;
    }

    setSubmitting(true);
    try {
      await signIn(trimmedEmail, password);
      router.push(redirectTo);
    } catch (err) {
      setError(err?.message || t('auth.login.errors.signInFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <div className={styles.infoCard}>
          <div className={styles.infoBadge}>{t('auth.brand')}</div>
          <h1 className={styles.infoTitle}>{t('auth.login.infoTitle')}</h1>
          <p className={styles.infoText}>{t('auth.login.infoText')}</p>
          <div className={styles.infoGrid}>
            <div className={styles.infoPill}>
              {t('auth.login.infoPillMetrics')}
              <span>{t('auth.login.infoPillMetricsDetail')}</span>
            </div>
            <div className={styles.infoPill}>
              {t('auth.login.infoPillSecurity')}
              <span>{t('auth.login.infoPillSecurityDetail')}</span>
            </div>
          </div>
        </div>

        <div className={styles.formCard}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark}>M</div>
            <div className={styles.brandMeta}>
              <span className={styles.eyebrow}>{t('auth.brand')}</span>
              <span className={styles.title}>{t('auth.login.welcomeBack')}</span>
            </div>
          </div>

          <h2 className={styles.formTitle}>{t('auth.login.title')}</h2>
          <p className={styles.formSubtitle}>{t('auth.login.subtitle')}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="email">{t('auth.login.emailLabel')}</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
                autoComplete="email"
                aria-describedby={error ? 'email-error' : undefined}
              />
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.toggleRow}>
                <label className={styles.fieldLabel} htmlFor="password">{t('auth.login.passwordLabel')}</label>
                <button
                  type="button"
                  className={styles.ghostButton}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? t('auth.login.hidePassword') : t('auth.login.showPassword')}
                </button>
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                required
                autoComplete="current-password"
                aria-describedby={error ? 'password-error' : undefined}
              />
            </div>

            {error && (
              <p id="password-error" className={styles.errorText}>{error}</p>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting}
            >
              {submitting ? t('auth.login.signingIn') : t('auth.login.cta')}
            </button>
          </form>

          <p className={styles.footerText}>
            {t('auth.login.needAccess')}{' '}
            <a
              href="mailto:info@lumisoft.fi"
              className={styles.footerLink}
              rel="noreferrer"
              onClick={(e) => {
                e.preventDefault();
                window.location.href = 'mailto:info@lumisoft.fi';
              }}
            >
              {t('auth.login.requestInvite')}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className={styles.container}><div className={styles.loadingCard}><div className={styles.spinner}></div></div></div>}>
      <LoginForm />
    </Suspense>
  );
}
