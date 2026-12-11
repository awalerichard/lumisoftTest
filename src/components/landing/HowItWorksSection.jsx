'use client';

import { ArrowUpRight } from 'lucide-react';
import styles from './HowItWorksSection.module.css';
import { useLocale } from '../../contexts/LocaleContext';

export default function HowItWorksSection() {
  const { t } = useLocale();
  const steps = t('howItWorks.steps');

  return (
    <section id="how-it-works" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h2 className={styles.title}>{t('howItWorks.title')}</h2>
          <p className={styles.subtitle}>{t('howItWorks.subtitle')}</p>
        </header>

        <div className={styles.timeline}>
          {steps.map((step) => (
            <article key={step.id} className={styles.step}>
              <span className={styles.marker}>{step.id}</span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepCopy}>{step.copy}</p>
              <span className={styles.stepMeta}>
                <ArrowUpRight size={18} strokeWidth={2} aria-hidden />
                {step.meta}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
