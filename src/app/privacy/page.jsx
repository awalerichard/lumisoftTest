import { cookies } from 'next/headers';
import { defaultLocale, translate } from '../../lib/translations';
import styles from '../../../styles/privacy.module.css';

export const metadata = {
  title: 'Privacy Notice | Mesa',
  description: 'How Mesa handles data for visitors, beta waitlist, and product users.',
};

export default function PrivacyPage() {
  const locale = cookies().get('mesa_locale')?.value || defaultLocale;
  const t = (key, vars) => translate(locale, key, vars);
  const sections = t('privacy.sections');

  return (
    <main className={styles.main}>
      <div className={styles.wrapper}>
        <div className={styles.glow} aria-hidden>
          <div className={styles.glowTop} />
          <div className={styles.glowBottom} />
        </div>

        <div className={styles.card}>
          <div className={styles.hero}>
            <p className={styles.kicker}>{t('privacy.kicker')}</p>
            <h1 className={styles.title}>{t('privacy.title')}</h1>
            <p className={styles.heroText}>
              {t('privacy.subtitle')}
            </p>
          </div>

          <div className={styles.content}>
            <div className={styles.sectionGrid}>
              {sections.map((section) => (
                <section key={section.title} className={styles.section}>
                  <div className={styles.sectionBar} aria-hidden />
                  <h2 className={styles.sectionTitle}>{section.title}</h2>
                  <ul className={styles.list}>
                    {section.items.map((item) => (
                      <li key={item} className={styles.listItem}>
                        <span className={styles.listDot} aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <p className={styles.updated}>
              {t('privacy.lastUpdated', { date: new Date().toISOString().slice(0, 10) })}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
