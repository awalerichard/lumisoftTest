'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../contexts';
import { useLocale } from '../../contexts/LocaleContext';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('summary');
  const [scrollProgress, setScrollProgress] = useState(0);
  const pathname = usePathname();
  const { user, signOut, loading } = useAuth();
  const { t } = useLocale();

  const dashboardSections = useMemo(() => ([
    { id: 'summary', label: t('dashboard.sections.summary'), icon: '📊' },
    { id: 'channels', label: t('dashboard.sections.channels'), icon: '📡' },
    { id: 'conversion', label: t('dashboard.sections.conversion'), icon: '🎯' },
    { id: 'trends', label: t('dashboard.sections.trends'), icon: '📈' },
    { id: 'automation', label: t('dashboard.sections.automation'), icon: '🤖' },
    { id: 'reservations', label: t('dashboard.sections.reservations'), icon: '📅' },
    { id: 'messages', label: t('dashboard.sections.messages'), icon: '💬' },
    { id: 'compliance', label: t('dashboard.sections.compliance'), icon: '🔒' },
  ]), [t]);

  const isDashboardRoute = pathname?.startsWith('/dashboard');

  useEffect(() => {
    if (!isDashboardRoute) return;

    setActiveSection('summary');
    setMobileMenuOpen(false);
  }, [isDashboardRoute]);

  useEffect(() => {
    if (typeof window === 'undefined' || !isDashboardRoute) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDashboardRoute]);

  useEffect(() => {
    if (typeof window === 'undefined' || !isDashboardRoute) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry?.target?.id) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        rootMargin: '-40% 0px -40% 0px',
        threshold: [0.2, 0.4, 0.6]
      }
    );

    const observedElements = dashboardSections
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean);

    observedElements.forEach((element) => observer.observe(element));

    return () => {
      observedElements.forEach((element) => observer.unobserve(element));
      observer.disconnect();
    };
  }, [dashboardSections, isDashboardRoute]);

  const scrollToSection = (sectionId) => {
    if (typeof window === 'undefined') return;

    const element = document.getElementById(sectionId);
    if (!element) return;

    const navHeight = 88;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - navHeight;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });

    setActiveSection(sectionId);
    setMobileMenuOpen(false);
  };

  if (!isDashboardRoute) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Sign out failed', err);
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link href="/dashboard" className={styles.brand}>
          <div className={styles.logoWrapper}>
            <Image
              src="/mlogo2.png"
              alt="Mesa AI Logo"
              width={160}
              height={40}
              className={styles.logo}
              priority
            />
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>Mesa AI</span>
            <span className={styles.brandTagline}>Operations Studio</span>
          </div>
        </Link>

        <div className={styles.centerContent}>
          <div className={styles.pageMeta}>
            <span className={styles.pageLabel}>{t('dashboard.navbar.pageLabel')}</span>
            <span className={styles.liveBadge}>
              <span className={styles.liveDot} aria-hidden="true" />
              {t('dashboard.navbar.liveSync')}
            </span>
          </div>
          <div className={styles.sectionScroller} role="tablist" aria-label="Dashboard sections">
            <div className={styles.sectionTrack}>
              {dashboardSections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className={`${styles.navLink} ${activeSection === section.id ? styles.active : ''}`}
                  aria-pressed={activeSection === section.id}
                >
                  <span className={styles.navIcon}>{section.icon}</span>
                  <span>{section.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Link href="/settings" className={styles.settingsButton}>
            <span className={styles.navIcon}>⚙️</span>
            <span>{t('dashboard.buttons.settings')}</span>
          </Link>
          {user && !loading && (
            <button
              type="button"
              onClick={handleSignOut}
              className={styles.settingsButton}
            >
              <span className={styles.navIcon}>🚪</span>
              <span>{t('dashboard.buttons.logout')}</span>
            </button>
          )}
          <button
            className={styles.mobileMenuButton}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={t('dashboard.navbar.toggleMenu')}
          >
            <span className={styles.hamburger}>
              <span className={`${styles.line} ${mobileMenuOpen ? styles.lineOpen : ''}`}></span>
              <span className={`${styles.line} ${mobileMenuOpen ? styles.lineOpen : ''}`}></span>
              <span className={`${styles.line} ${mobileMenuOpen ? styles.lineOpen : ''}`}></span>
            </span>
          </button>
        </div>
      </div>

      <div className={styles.scrollProgress} aria-hidden="true">
        <div className={styles.scrollProgressFill} style={{ width: `${scrollProgress}%` }} />
      </div>

      <div className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <div className={styles.mobileMeta}>
          <span className={styles.pageLabel}>{t('dashboard.navbar.sections')}</span>
          <span className={styles.liveBadge}>
            <span className={styles.liveDot} aria-hidden="true" />
            {t('dashboard.navbar.liveSync')}
          </span>
        </div>
        {dashboardSections.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
            className={`${styles.mobileNavLink} ${activeSection === section.id ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>{section.icon}</span>
            <span>{section.label}</span>
          </button>
        ))}
        <Link
          href="/settings"
          className={styles.mobileNavLink}
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className={styles.navIcon}>⚙️</span>
          <span>{t('dashboard.buttons.settings')}</span>
        </Link>
        {user && !loading && (
          <button
            type="button"
            onClick={() => {
              handleSignOut();
              setMobileMenuOpen(false);
            }}
            className={styles.mobileNavLink}
          >
            <span className={styles.navIcon}>🚪</span>
            <span>{t('dashboard.buttons.logout')}</span>
          </button>
        )}
      </div>
    </nav>
  );
}
