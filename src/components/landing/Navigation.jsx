'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocale } from '../../contexts/LocaleContext';
import { useTheme } from '../../contexts/ThemeContext';
import styles from './Navigation.module.css';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, locale, locales, setLocale } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const navItems = t('nav.items');
  const languageLabels = t('nav.languages');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : previous;
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileMenuOpen]);

  const headerContentClass = [
    styles.headerContent,
    scrolled ? styles.headerScrolled : styles.headerTransparent,
  ].join(' ');

  return (
    <header className={styles.header}>
      <motion.div className={headerContentClass} transition={{ duration: 0.2 }}>
        <div className={styles.container}>
            <Link href="/" className={styles.brand}>
            <div className={styles.logoContainer}>
              <Image
                src="/mlogo2.png"
                alt="MesaAI Logo"
                width={140}
                height={40}
                className={styles.logoImage}
                priority
              />
            </div>
          </Link>
          <nav className={styles.desktopNav}>
            {navItems.map((item) => (
              <a key={item.label} href={item.href} className={styles.navLink}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className={styles.actions}>
            <div className={styles.localeSwitcher}>
              <label className={styles.localeLabel} htmlFor="locale-select">
                {t('nav.languageLabel')}
              </label>
              <select
                id="locale-select"
                className={styles.localeSelect}
                value={locale}
                onChange={(event) => setLocale(event.target.value)}
              >
                {locales.map((code) => (
                  <option key={code} value={code}>
                    {languageLabels[code] || code.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className={styles.themeToggle}
              aria-label={theme === 'dark' ? t('nav.themeToggle.switchToLight') : t('nav.themeToggle.switchToDark')}
            >
              {theme === 'dark' ? (
                <Sun size={18} strokeWidth={2} aria-hidden />
              ) : (
                <Moon size={18} strokeWidth={2} aria-hidden />
              )}
            </button>
            <Link href="/login" className={styles.signInLink}>
              {t('nav.login')}
            </Link>
            <Link
              href={{ pathname: '/', query: { source: 'nav-request-invite' }, hash: 'waitlist-form' }}
              className={styles.primaryCta}
            >
              {t('nav.requestInvite')}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className={styles.mobileToggle}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? (
                <X className={styles.mobileIcon} strokeWidth={2} aria-hidden />
              ) : (
                <Menu className={styles.mobileIcon} strokeWidth={2} aria-hidden />
              )}
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={styles.mobileMenu}
          >
            <div className={styles.mobileContainer}>
              <nav className={styles.mobileNav}>
                {navItems.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={styles.mobileNavLink}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className={styles.mobileActions}>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className={styles.mobileSecondaryCta}
                >
                  {t('nav.login')}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setMobileMenuOpen(false);
                  }}
                  className={styles.mobileSecondaryCta}
                >
                  {theme === 'dark' ? t('nav.themeToggle.lightMode') : t('nav.themeToggle.darkMode')}
                </button>
                <Link
                  href={{ pathname: '/', query: { source: 'nav-request-invite' }, hash: 'waitlist-form' }}
                  onClick={() => setMobileMenuOpen(false)}
                  className={styles.mobilePrimaryCta}
                >
                  {t('nav.requestInvite')}
                </Link>
                <div className={styles.mobileLocale}>
                  <label className={styles.mobileLocaleLabel} htmlFor="mobile-locale-select">
                    {t('nav.languageLabel')}
                  </label>
                  <select
                    id="mobile-locale-select"
                    className={styles.mobileLocaleSelect}
                    value={locale}
                    onChange={(event) => setLocale(event.target.value)}
                  >
                    {locales.map((code) => (
                      <option key={code} value={code}>
                        {languageLabels[code] || code.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
