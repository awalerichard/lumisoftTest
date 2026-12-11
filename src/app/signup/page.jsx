"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../contexts";
import { useLocale } from "../../contexts/LocaleContext";
import styles from "../auth/AuthPage.module.css";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const redirectTo = useMemo(
    () => searchParams.get("redirectTo") || "/dashboard",
    [searchParams],
  );
  const inviteToken = useMemo(() => searchParams.get("token"), [searchParams]);
  const inviteMode = Boolean(inviteToken);
  const { user, loading, signUp } = useAuth();
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectTo);
    }
  }, [loading, user, router, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const trimmedEmail = email.trim();
    const isValidEmail = /.+@.+\..+/.test(trimmedEmail);
    if (!isValidEmail) {
      setError(t("auth.signup.errors.invalidEmail"));
      return;
    }
    if (password.length < 6) {
      setError(t("auth.signup.errors.shortPassword"));
      return;
    }

    setSubmitting(true);
    try {
      await signUp(trimmedEmail, password);
      router.push(redirectTo);
    } catch (err) {
      setError(err?.message || t("auth.signup.errors.signUpFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  if (!inviteMode) {
    return (
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.infoCard}>
            <div className={styles.infoBadge}>{t("auth.brand")}</div>
            <h1 className={styles.infoTitle}>{t("auth.signup.closedTitle")}</h1>
            <p className={styles.infoText}>{t("auth.signup.closedText")}</p>
            <div className={styles.infoGrid}>
              <div className={styles.infoPill}>
                {t("auth.signup.closedPillCohort")}
                <span>{t("auth.signup.closedPillCohortDetail")}</span>
              </div>
              <div className={styles.infoPill}>
                {t("auth.signup.closedPillOnboarding")}
                <span>{t("auth.signup.closedPillOnboardingDetail")}</span>
              </div>
            </div>
          </div>

          <div className={styles.formCard}>
            <div className={styles.brandRow}>
              <div className={styles.brandMark}>M</div>
              <div className={styles.brandMeta}>
                <span className={styles.eyebrow}>{t("auth.brand")}</span>
                <span className={styles.title}>
                  {t("auth.signup.closedInviteRequired")}
                </span>
              </div>
            </div>

            <h2 className={styles.formTitle}>
              {t("auth.signup.closedRequestTitle")}
            </h2>
            <p className={styles.formSubtitle}>
              {t("auth.signup.closedRequestSubtitle")}
            </p>

            <div className={styles.fieldGroup}>
              <a
                href="mailto:info@lumisoft.fi"
                className={styles.submitButton}
                rel="noreferrer"
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = "mailto:info@lumisoft.fi";
                }}
              >
                {t("auth.signup.closedEmailUs")}
              </a>
            </div>

            <p className={styles.footerText}>
              {t("auth.signup.alreadyHaveAccount")}{" "}
              <Link
                href={`/login?redirectTo=${encodeURIComponent(redirectTo || pathname || "/dashboard")}`}
                className={styles.footerLink}
              >
                {t("auth.signup.signIn")}
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <div className={styles.infoCard}>
          <div className={styles.infoBadge}>{t("auth.brand")}</div>
          <h1 className={styles.infoTitle}>{t("auth.signup.inviteTitle")}</h1>
          <p className={styles.infoText}>{t("auth.signup.inviteText")}</p>
        </div>

        <div className={styles.formCard}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark}>M</div>
            <div className={styles.brandMeta}>
              <span className={styles.eyebrow}>{t("auth.brand")}</span>
              <span className={styles.title}>
                {t("auth.signup.inviteCreateTitle")}
              </span>
            </div>
          </div>
          <h2 className={styles.formTitle}>
            {t("auth.signup.inviteDetected")}
          </h2>
          <p className={styles.formSubtitle}>
            {t("auth.signup.inviteSubtitle")}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="email">
                {t("auth.signup.emailLabel")}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
                autoComplete="email"
                aria-describedby={error ? "signup-error" : undefined}
              />
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.toggleRow}>
                <label className={styles.fieldLabel} htmlFor="password">
                  {t("auth.signup.passwordLabel")}
                </label>
                <button
                  type="button"
                  className={styles.ghostButton}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword
                    ? t("auth.signup.hidePassword")
                    : t("auth.signup.showPassword")}
                </button>
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                required
                autoComplete="new-password"
                minLength={6}
                aria-describedby={error ? "signup-error" : undefined}
              />
              <p
                style={{
                  color: "#64748b",
                  fontSize: "0.8rem",
                  margin: "0.1rem 0 0",
                }}
              >
                {t("auth.signup.passwordHint")}
              </p>
            </div>

            {error && (
              <p id="signup-error" className={styles.errorText}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting}
            >
              {submitting
                ? t("auth.signup.creatingAccount")
                : t("auth.signup.cta")}
            </button>
          </form>

          <p className={styles.footerText}>
            {t("auth.signup.alreadyHaveAccount")}{" "}
            <Link
              href={`/login?redirectTo=${encodeURIComponent(redirectTo || pathname || "/dashboard")}`}
              className={styles.footerLink}
            >
              {t("auth.signup.signIn")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.container}>
          <div className={styles.loadingCard}>
            <div className={styles.spinner}></div>
          </div>
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
