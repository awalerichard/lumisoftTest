"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from 'next/navigation';
import { useLocale } from '../../contexts/LocaleContext';
import styles from "./FinalCallToAction.module.css";

export default function FinalCallToAction() {
  const searchParams = useSearchParams();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [consent, setConsent] = useState(false);
  const [sourceButton, setSourceButton] = useState("unknown");
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const { t } = useLocale();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const source = searchParams?.get('source');
    if (source) {
      setSourceButton(source);
      window.localStorage.setItem('waitlist_source', source);
      return;
    }

    const stored = window.localStorage.getItem('waitlist_source');
    if (stored) {
      setSourceButton(stored);
    }
  }, [searchParams]);

  const submitWaitlist = async (event) => {
    event.preventDefault();
    if (!firstName || !lastName) {
      setStatus({ state: "error", message: t('cta.detailsError') });
      return;
    }
    if (!email) {
      setStatus({ state: "error", message: t('cta.emailError') });
      return;
    }
    if (!consent) {
      setStatus({ state: "error", message: t('cta.consentError') });
      return;
    }

    try {
      setStatus({ state: "loading", message: "" });
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          location,
          country,
          email,
          role,
          sourceButton,
          pagePath: typeof window !== 'undefined' ? window.location.pathname : '/',
        }),
      });

      if (!res.ok) {
        throw new Error("REQUEST_FAILED");
      }

      setStatus({ state: "success", message: t('cta.success') });
      setFirstName("");
      setLastName("");
      setLocation("");
      setCountry("");
      setEmail("");
      setRole("");
      setConsent(false);
    } catch (err) {
      setStatus({ state: "error", message: t('cta.submitError') });
    }
  };

  return (
    <section id="get-started" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.background} aria-hidden />

        <div className={styles.content}>
          <h2 className={styles.title}>{t('cta.title')}</h2>
          <p className={styles.subtitle}>
            {t('cta.subtitle')}
          </p>
          <p className={styles.setupNote}>{t('cta.setupNote')}</p>

          <form id="waitlist-form" className={styles.waitlistForm} onSubmit={submitWaitlist}>
            <div className={styles.inputRow}>
              <label className={styles.inputLabel} htmlFor="waitlist-first-name">
                {t('cta.firstNameLabel')}
              </label>
              <div className={styles.inputGroup}>
                <input
                  id="waitlist-first-name"
                  type="text"
                  name="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={t('cta.firstNamePlaceholder')}
                  required
                />
              </div>
            </div>

            <div className={styles.inputRow}>
              <label className={styles.inputLabel} htmlFor="waitlist-last-name">
                {t('cta.lastNameLabel')}
              </label>
              <div className={styles.inputGroup}>
                <input
                  id="waitlist-last-name"
                  type="text"
                  name="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={t('cta.lastNamePlaceholder')}
                  required
                />
              </div>
            </div>

            <div className={styles.inputRow}>
              <label className={styles.inputLabel} htmlFor="waitlist-location">
                {t('cta.locationLabel')}
              </label>
              <div className={styles.inputGroup}>
                <input
                  id="waitlist-location"
                  type="text"
                  name="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t('cta.locationPlaceholder')}
                />
              </div>
            </div>

            <div className={styles.inputRow}>
              <label className={styles.inputLabel} htmlFor="waitlist-country">
                {t('cta.countryLabel')}
              </label>
              <div className={styles.inputGroup}>
                <input
                  id="waitlist-country"
                  type="text"
                  name="country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder={t('cta.countryPlaceholder')}
                />
              </div>
            </div>

            <div className={styles.inputRow}>
              <label className={styles.inputLabel} htmlFor="waitlist-email">
                {t('cta.emailLabel')}
              </label>
              <div className={styles.inputGroup}>
                <input
                  id="waitlist-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('cta.emailPlaceholder')}
                  required
                />
              </div>
            </div>

            <div className={styles.inputRow}>
              <label className={styles.inputLabel} htmlFor="waitlist-role">
                {t('cta.roleLabel')}
              </label>
              <div className={styles.inputGroup}>
                <input
                  id="waitlist-role"
                  type="text"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={t('cta.rolePlaceholder')}
                />
              </div>
            </div>

            <label className={styles.consent}>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                required
              />
              {t('cta.consent')}
            </label>
            <p className={styles.consentDetail}>{t('cta.consentDetail')}</p>

            {status.message && (
              <p className={status.state === "success" ? styles.success : styles.error}>{status.message}</p>
            )}
            <p className={styles.privacyNote}>
              {t('cta.privacyNote')} <a href="/privacy" className={styles.privacyLink}>{t('cta.privacyLink')}</a>.
            </p>

            <div className={styles.submitRow}>
              <button type="submit" className={styles.primaryButton} disabled={status.state === "loading"}>
                {status.state === "loading" ? t('cta.submittingLabel') : t('cta.submitLabel')}
              </button>
              <span className={styles.submitNote}>{t('cta.submitNote')}</span>
            </div>
          </form>

          <div className={styles.meta}>
            {t('cta.meta').map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
