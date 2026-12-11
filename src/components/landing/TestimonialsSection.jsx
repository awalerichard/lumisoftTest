"use client";

import styles from "./TestimonialsSection.module.css";
import { useLocale } from '../../contexts/LocaleContext';

export default function TestimonialsSection() {
  const { t } = useLocale();
  const fitNotes = t('testimonials.fitNotes');

  return (
    <section id="testimonials" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.kicker}>{t('testimonials.kicker')}</span>
          <h2 className={styles.title}>{t('testimonials.title')}</h2>
          <p className={styles.subtitle}>{t('testimonials.subtitle')}</p>
        </header>

        <div className={styles.grid}>
          <article className={styles.card}>
            <p className={styles.quote}>
              {t('testimonials.quote')}
            </p>

            <p className={styles.testimonial}>
              {t('testimonials.testimonial')}
            </p>

            <div className={styles.meta}>
              <span className={styles.name}>{t('testimonials.fitLabel')}</span>
            </div>

            <div className={styles.featureList}>
              {fitNotes.map((note) => (
                <span key={note} className={styles.featureItem}>
                  {note}
                </span>
              ))}
            </div>

            <span className={styles.metric}>{t('testimonials.metric')}</span>
          </article>
        </div>
      </div>
    </section>
  );
}
