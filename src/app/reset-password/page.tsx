'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import styles from '../auth/AuthPage.module.css';

const RECOVERY_MARKER = 'mesa_password_recovery_started_at';
const RECOVERY_MARKER_MAX_AGE_MS = 60 * 60 * 1000;

const hasFreshRecoveryMarker = () => {
  const startedAt = Number(sessionStorage.getItem(RECOVERY_MARKER));
  return Number.isFinite(startedAt)
    && startedAt > 0
    && Date.now() - startedAt < RECOVERY_MARKER_MAX_AGE_MS;
};

export default function ResetPasswordPage() {
  const router = useRouter();
  const recoveryEventSeen = useRef(false);
  const [checking, setChecking] = useState(true);
  const [validRecovery, setValidRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        recoveryEventSeen.current = true;
        sessionStorage.setItem(RECOVERY_MARKER, String(Date.now()));
      }
    });

    const prepareRecovery = async () => {
      try {
        const query = new URLSearchParams(window.location.search);
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const callbackError = query.get('error') || hash.get('error');
        const type = query.get('type') || hash.get('type');
        const tokenHash = query.get('token_hash');
        const recoveryHint = type === 'recovery';
        const code = query.get('code');
        const accessToken = hash.get('access_token');
        const refreshToken = hash.get('refresh_token');

        if (callbackError) throw new Error(callbackError);
        if (tokenHash) {
          // Keep OTP verification server-side even if a custom email template
          // points token_hash links directly at /reset-password.
          const callbackUrl = new URL('/auth/callback', window.location.origin);
          callbackUrl.searchParams.set('token_hash', tokenHash);
          callbackUrl.searchParams.set('type', type || 'recovery');
          window.location.replace(callbackUrl.toString());
          return;
        }
        if (recoveryHint) {
          sessionStorage.setItem(RECOVERY_MARKER, String(Date.now()));
        }

        let session = null;

        // Handles links configured to redirect directly to /reset-password as
        // well as sessions prepared by /auth/callback.
        if (code) {
          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
          session = data.session;
        } else if (accessToken && refreshToken) {
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (sessionError) throw sessionError;
          session = data.session;
        } else {
          const { data, error: sessionError } = await supabase.auth.getSession();
          if (sessionError) throw sessionError;
          session = data.session;
        }

        const recoveryIsValid = Boolean(session) && (
          recoveryHint
          || recoveryEventSeen.current
          || hasFreshRecoveryMarker()
        );

        if (active) {
          setValidRecovery(recoveryIsValid);
          setChecking(false);
        }

        // Remove credentials and one-time codes from the visible URL.
        if (window.location.search || window.location.hash) {
          window.history.replaceState({}, document.title, '/reset-password');
        }
      } catch (authError) {
        console.error('Password recovery initialization failed', authError);
        sessionStorage.removeItem(RECOVERY_MARKER);
        if (active) {
          setValidRecovery(false);
          setChecking(false);
        }
      }
    };

    prepareRecovery();

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Use at least 8 characters for your new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      setError(updateError.message || 'Unable to update your password. Please request a new reset link.');
      setSubmitting(false);
      return;
    }

    sessionStorage.removeItem(RECOVERY_MARKER);
    setSuccess(true);

    // The recovery session remains authenticated. Change this destination to
    // /login and sign out first if your policy requires re-authentication.
    window.setTimeout(() => router.replace('/dashboard'), 1200);
  };

  if (checking) {
    return (
      <div className={styles.container}>
        <div className={styles.formCard} role="status" aria-live="polite">
          <h1 className={styles.formTitle}>Checking reset link</h1>
          <p className={styles.formSubtitle}>Please wait while we verify your recovery session.</p>
        </div>
      </div>
    );
  }

  if (!validRecovery) {
    return (
      <div className={styles.container}>
        <div className={styles.formCard}>
          <h1 className={styles.formTitle}>Invalid or expired reset link</h1>
          <p className={styles.formSubtitle}>
            This password reset link is no longer valid. Request a new link and try again.
          </p>
          <p className={styles.footerText}>
            <Link href="/login" className={styles.footerLink}>Back to login</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>
        <div className={styles.brandRow}>
          <div className={styles.brandMark}>M</div>
          <div className={styles.brandMeta}>
            <span className={styles.eyebrow}>Mesa</span>
            <span className={styles.title}>Account security</span>
          </div>
        </div>

        <h1 className={styles.formTitle}>Set a new password</h1>
        <p className={styles.formSubtitle}>Choose a strong password you have not used before.</p>

        {success ? (
          <p role="status" style={{ color: '#15803d', margin: 0 }}>
            Password updated. Redirecting to your dashboard…
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className={styles.input}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="confirm-password">Confirm new password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className={styles.input}
                autoComplete="new-password"
                minLength={8}
                required
                aria-describedby={error ? 'reset-password-error' : undefined}
              />
            </div>

            {error && (
              <p id="reset-password-error" className={styles.errorText} role="alert">{error}</p>
            )}

            <button type="submit" className={styles.submitButton} disabled={submitting}>
              {submitting ? 'Updating password…' : 'Update password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
