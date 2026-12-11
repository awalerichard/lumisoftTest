import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { defaultLocale, translate } from '../../../lib/translations';
import styles from '../BookingDetails.module.css';

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.PUBLIC_BASE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

async function getBooking(id) {
  try {
    const response = await fetch(`${baseUrl}/api/bookings/${id}`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error('booking.fetchFailed');
    }

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error('Booking fetch error', error);
    throw error;
  }
}

const formatDateTime = (date, time, locale = 'en-US') => {
  try {
    const datetime = new Date(date ?? Date.now());
    const formatter = new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return `${formatter.format(datetime)} • ${time}`;
  } catch {
    return `${date} • ${time}`;
  }
};

export const dynamic = 'force-dynamic';

export default async function BookingDetailsPage({ params }) {
  const locale = cookies().get('mesa_locale')?.value || defaultLocale;
  const t = (key, vars) => translate(locale, key, vars);
  const booking = await getBooking(params.id);

  if (!booking) {
    notFound();
  }

  return (
    <main className={styles.page}>
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <span className={styles.pageLabel}>{t('booking.reservationLabel', { id: booking.id })}</span>
            <h1 className={styles.title}>{booking.customerName}</h1>
            <div className={styles.meta}>
              <span>{formatDateTime(booking.date, booking.time, booking.locale || locale)}</span>
              <span>{t('booking.partyOf', { size: booking.partySize })}</span>
              {booking.table && <span>{t('booking.tableLabel', { table: booking.table })}</span>}
            </div>
            <div className={styles.statusBadge} data-variant={booking.status || 'pending'}>
              {booking.status}
            </div>
          </div>
          <div className={styles.actions}>
            <Link href="/dashboard" className={`${styles.button} ${styles.secondary}`}>
              {t('booking.backToDashboard')}
            </Link>
            <Link href={`/settings`} className={`${styles.button} ${styles.primary}`}>
              {t('booking.updateReservation')}
            </Link>
          </div>
        </div>

        <div className={styles.sectionGrid}>
          <div className={styles.card}>
            <p className={styles.cardTitle}>{t('booking.contactTitle')}</p>
            <p className={styles.cardValue}>{booking.customerPhone || t('booking.noPhone')}</p>
            <p className={styles.cardValue}>{booking.customerEmail || t('booking.noEmail')}</p>
          </div>

          <div className={styles.card}>
            <p className={styles.cardTitle}>{t('booking.sourceTitle')}</p>
            <p className={styles.cardValue}>{booking.source || t('booking.sourceDefault')}</p>
            <p className={styles.cardTitle}>{t('booking.countryTitle')}</p>
            <p className={styles.cardValue}>{booking.countryCode || t('booking.countryDefault')}</p>
          </div>

          <div className={styles.card}>
            <p className={styles.cardTitle}>{t('booking.notesTitle')}</p>
            <p className={styles.cardValue}>{booking.specialRequests || t('booking.noNotes')}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
