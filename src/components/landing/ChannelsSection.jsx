'use client';

import { List, MessageCircle, MessagesSquare, Phone } from 'lucide-react';
import styles from './ChannelsSection.module.css';
import { useLocale } from '../../contexts/LocaleContext';

const icons = [
  <MessageCircle key="chat" size={24} strokeWidth={1.8} aria-hidden />,
  <Phone key="phone" size={24} strokeWidth={1.8} aria-hidden />,
  <MessagesSquare key="messages" size={24} strokeWidth={1.8} aria-hidden />,
  <List key="workflow" size={24} strokeWidth={1.8} aria-hidden />,
];

export default function ChannelsSection() {
  const { t } = useLocale();
  const channels = t('channels.channels');
  const integrations = t('channels.integrations');

  return (
    <section id="channels" className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <h2 className={styles.title}>{t('channels.title')}</h2>
            <p className={styles.description}>{t('channels.description')}</p>
          </div>
          <div className={styles.logos}>
            {integrations.map((item) => (
              <span key={item} className={styles.logoChip}>
                {item}
              </span>
            ))}
          </div>
        </header>

        <div className={styles.grid}>
          {channels.map((channel, index) => (
            <article key={channel.title} className={styles.card}>
              <span className={styles.cardIcon}>{icons[index]}</span>
              <h3 className={styles.cardTitle}>{channel.title}</h3>
              <p className={styles.cardDescription}>{channel.description}</p>
              <span className={styles.cardMeta}>{channel.meta}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
