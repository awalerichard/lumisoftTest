"use client";

import { Check } from 'lucide-react';
import styles from "./PricingSection.module.css";
import { useLocale } from '../../contexts/LocaleContext';

export default function PricingSection() {
  const { t } = useLocale();
  const plans = t('pricing.plans');

  return (
    <section id="pricing" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.kicker}>{t('pricing.kicker')}</span>
          <h2 className={styles.title}>{t('pricing.title')}</h2>
          <p className={styles.subtitle}>{t('pricing.subtitle')}</p>
        </header>

        <div className={styles.grid}>
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`${styles.card} ${plan.badge ? styles.cardHighlight : ""}`.trim()}
            >
              {plan.badge ? <span className={styles.badge}>{plan.badge}</span> : null}

              <div className={styles.plan}>
                <h3 className={styles.planName}>{plan.name}</h3>
                <p className={styles.planDescription}>{plan.description}</p>
              </div>

              <div className={styles.price}>
                <span className={styles.priceValue}>{plan.price}</span>
                {plan.unit ? <span className={styles.priceUnit}>{plan.unit}</span> : null}
              </div>

              <div className={styles.features}>
                {plan.features.map((feature) => (
                  <span key={feature} className={styles.feature}>
                    <Check className={styles.featureIcon} strokeWidth={2.4} aria-hidden />
                    {feature}
                  </span>
                ))}
              </div>

              <a
                href="#get-started"
                className={`${styles.ctaButton} ${
                  plan.ctaVariant === "primary" ? styles.ctaPrimary : styles.ctaSecondary
                }`}
              >
                {plan.ctaLabel}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
