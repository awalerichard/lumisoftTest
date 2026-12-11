"use client";

import styles from "./FAQSection.module.css";
import { useLocale } from '../../contexts/LocaleContext';

export default function FAQSection() {
  const { t } = useLocale();
  const faqs = t('faq.items');

  return (
    <section id="faq" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.kicker}>{t('faq.kicker')}</span>
          <h2 className={styles.title}>{t('faq.title')}</h2>
          <p className={styles.subtitle}>{t('faq.subtitle')}</p>
        </header>

        <div className={styles.grid}>
          {faqs.map((faq) => (
            <article key={faq.question} className={styles.item}>
              <h3 className={styles.question}>{faq.question}</h3>
              <p className={styles.answer}>{faq.answer}</p>
            </article>
          ))}
        </div>

        <p className={styles.contact}>
          {t('faq.contactLead')} <a className={styles.contactLink}>{t('faq.contactLink')}</a>
        </p>
      </div>
    </section>
  );
}
