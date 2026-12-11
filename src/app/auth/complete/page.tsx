'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import styles from '../AuthPage.module.css';

const RECOVERY_MARKER = 'mesa_password_recovery_started_at';

export default function AuthCompletePage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const completeAuth = async () => {
      try {
        const query = new URLSearchParams(window.location.search);
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const callbackError = query.get('error') || hash.get('error');

        if (callbackError) throw new Error(callbackError);

        const type = query.get('type') || hash.get('type');
        const isRecovery = type === 'recovery';
        const code = query.get('code');
        const accessToken = hash.get('access_token');
        const refreshToken = hash.get('refresh_token');

        let session = null;

        if (code) {
          // Runs in the browser so Supabase can read its stored PKCE verifier.
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          session = data.session;
        } else if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
          session = data.session;
        } else {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          session = data.session;
        }

        if (!session) throw new Error('No session was created');
        if (!active) return;

        if (isRecovery) {
          sessionStorage.setItem(RECOVERY_MARKER, String(Date.now()));
          router.replace('/reset-password');
        } else {
          router.replace('/dashboard');
        }
      } catch (error) {
        console.error('Auth callback failed', error);
        if (active) router.replace('/login?error=invalid_or_expired_link');
      }
    };

    completeAuth();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className={styles.container}>
      <div className={styles.formCard} role="status" aria-live="polite">
        <h1 className={styles.formTitle}>Completing sign-in</h1>
        <p className={styles.formSubtitle}>Please wait while we verify your link.</p>
      </div>
    </div>
  );
}
