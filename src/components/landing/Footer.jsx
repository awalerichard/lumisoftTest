'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Instagram, Linkedin } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';
import styles from './Footer.module.css';

const CURRENT_YEAR = new Date().getFullYear();

const socialLinks = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/mesa-ai-net/?viewAsMember=true',
    icon: <Linkedin aria-hidden />,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/mesaai_official?igsh=MXd6NGxyNHV0c2Qwbg==',
    icon: <Instagram aria-hidden />,
  },
];

export default function Footer() {
  const { t } = useLocale();
  const footerLinks = t('footer.links');
  const footerColumns = t('footer.columns');

  const handleMailto = (href) => (e) => {
    if (!href?.startsWith('mailto:')) return;
    e.preventDefault();
    window.location.href = href;
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link href="/" className={styles.brandLink}>
              <div className={styles.brandMark}>
                <Image
                  src="/mlogo2.png"
                  alt="MesaAI Logo"
                  width={120}
                  height={40}
                  className={styles.brandLogo}
                />
              </div>
            </Link>
            <p className={styles.brandDescription}>
              {t('footer.brandDescription')}
            </p>
            <div className={styles.socials}>
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  className={styles.socialLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          <div className={styles.columns}>
            {Object.entries(footerLinks).map(([section, links]) => (
              <div key={section}>
                <h3 className={styles.columnTitle}>{footerColumns[section]}</h3>
                <ul className={styles.linkList}>
                  {links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className={styles.link}
                        onClick={link.href.startsWith('mailto:') ? handleMailto(link.href) : undefined}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.bottom}>
          <span>{t('footer.copyright').replace('{year}', CURRENT_YEAR)}</span>
          <div className={styles.policies}>
            <a href="/privacy" className={styles.policyLink}>
              {t('footer.policyPrivacy')}
            </a>
            <a
              href="mailto:support@mesa-ai.net?subject=Need%20support%20(MesaAI%20site)"
              className={styles.policyLink}
              onClick={handleMailto('mailto:support@mesa-ai.net?subject=Need%20support%20(MesaAI%20site)')}
            >
              {t('footer.policySupport')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
