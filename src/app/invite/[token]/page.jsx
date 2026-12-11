'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../contexts';
import { mcpRequest } from '../../../lib/mcpClient';
import { useLocale } from '../../../contexts/LocaleContext';
import styles from '../../auth/AuthPage.module.css';

const AuthTabs = ({ mode, setMode, labels }) => (
  <div className={styles.toggleRow} style={{ marginBottom: '1rem' }}>
    <button
      type="button"
      className={mode === 'login' ? styles.submitButton : styles.ghostButton}
      onClick={() => setMode('login')}
    >
      {labels.signIn}
    </button>
    <button
      type="button"
      className={mode === 'signup' ? styles.submitButton : styles.ghostButton}
      onClick={() => setMode('signup')}
    >
      {labels.createAccount}
    </button>
  </div>
);

export default function InvitePage() {
  const router = useRouter();
  const params = useParams();
  const token = useMemo(() => decodeURIComponent(params?.token || ''), [params]);
  const { user, loading, signIn, signUp } = useAuth();
  const { t } = useLocale();

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [redeemError, setRedeemError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const resolveInviteError = (err) => {
    const code = err?.code || err?.body?.code;
    if (code === 'INVITE_EXPIRED') return t('auth.invite.errors.expired');
    if (code === 'INVITE_USED') return t('auth.invite.errors.used');
    if (code === 'INVITE_EMAIL_MISMATCH') return t('auth.invite.errors.emailMismatch');
    if (code === 'INVITE_NOT_FOUND') return t('auth.invite.errors.notFound');
    return err?.body?.message || err?.message || t('auth.invite.errors.redeemFailed');
  };

  const redeemInvite = async () => {
    setRedeemError('');
    setRedeeming(true);
    try {
      const result = await mcpRequest('/invites/redeem', {
        method: 'POST',
        body: { token },
      });
      const restaurantId = result?.restaurant_id || result?.restaurantId;
      if (restaurantId) {
        router.replace('/dashboard');
      } else {
        setRedeemError(t('auth.invite.errors.noRestaurant'));
      }
    } catch (err) {
      setRedeemError(resolveInviteError(err));
    } finally {
      setRedeeming(false);
    }
  };

  useEffect(() => {
    if (!loading && user && token) {
      redeemInvite();
    }
  }, [loading, user, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setRedeemError('');

    const trimmedEmail = email.trim();
    const isValidEmail = /.+@.+\..+/.test(trimmedEmail);
    if (!isValidEmail) {
      setError(t('auth.invite.errors.invalidEmail'));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.invite.errors.shortPassword'));
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(trimmedEmail, password);
      } else {
        await signUp(trimmedEmail, password);
      }
      await redeemInvite();
    } catch (err) {
      setError(err?.message || t('auth.invite.errors.authFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>{t('auth.invite.missingTitle')}</h2>
            <p className={styles.formSubtitle}>{t('auth.invite.missingSubtitle')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <div className={styles.infoCard}>
          <div className={styles.infoBadge}>{t('auth.brand')}</div>
          <h1 className={styles.infoTitle}>{t('auth.invite.title')}</h1>
          <p className={styles.infoText}>{t('auth.invite.subtitle')}</p>
          <div className={styles.infoGrid}>
            <div className={styles.infoPill}>
              {t('auth.invite.pillInviteOnly')}
              <span>{t('auth.invite.pillInviteOnlyDetail')}</span>
            </div>
            <div className={styles.infoPill}>
              {t('auth.invite.pillSecure')}
              <span>{t('auth.invite.pillSecureDetail')}</span>
            </div>
          </div>
        </div>

        <div className={styles.formCard}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark}>M</div>
            <div className={styles.brandMeta}>
              <span className={styles.eyebrow}>{t('auth.brand')}</span>
              <span className={styles.title}>{t('auth.invite.acceptInvite')}</span>
            </div>
          </div>

          <h2 className={styles.formTitle}>{t('auth.invite.formTitle')}</h2>
          <p className={styles.formSubtitle}>{t('auth.invite.formSubtitle')}</p>

          <AuthTabs
            mode={mode}
            setMode={setMode}
            labels={{
              signIn: t('auth.invite.tabSignIn'),
              createAccount: t('auth.invite.tabCreateAccount')
            }}
          />

          <form onSubmit={handleSubmit}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="email">{t('auth.invite.emailLabel')}</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
                autoComplete={mode === 'login' ? 'email' : 'new-email'}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="password">{t('auth.invite.passwordLabel')}</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {error && <p className={styles.errorText}>{error}</p>}
            {redeemError && <p className={styles.errorText}>{redeemError}</p>}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting || redeeming}
            >
              {submitting || redeeming
                ? t('auth.invite.working')
                : mode === 'login'
                  ? t('auth.invite.signInRedeem')
                  : t('auth.invite.createRedeem')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
