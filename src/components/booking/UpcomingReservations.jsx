'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

/**
 * UpcomingReservations Component
 * Displays upcoming bookings in a compact, attractive card format
 */
export default function UpcomingReservations({ compact = false, maxItems = 5 }) {
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await fetch('/api/bookings', {
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch bookings');
        }

        const result = await response.json();
        if (!result.success || !Array.isArray(result.data)) {
          throw new Error('Malformed bookings response');
        }

        const upcoming = result.data
          .map((booking) => ({
            ...booking,
            // Normalise date values for client usage
            date: typeof booking.date === 'string'
              ? booking.date
              : new Date(booking.date).toISOString(),
          }))
          .filter((booking) => {
            const dateTime = new Date(`${booking.date}T${booking.time || '00:00'}`);
            return dateTime >= new Date();
          })
          .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
          .slice(0, maxItems);

        setReservations(upcoming);
      } catch (error) {
        console.error('Error fetching reservations:', error);
        setReservations([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, [maxItems]);
  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return {
          background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
          color: '#065f46',
          border: '#10b981'
        };
      case 'pending':
        return {
          background: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)',
          color: '#7c2d12',
          border: '#f97316'
        };
      default:
        return {
          background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
          color: '#1e3a8a',
          border: '#3b82f6'
        };
    }
  };

  const getTimeUntil = (date, time) => {
    const reservationDate = new Date(`${date}T${time || '00:00'}`);
    const now = new Date();
    const diffMs = reservationDate - now;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
    if (diffHours > 0) return `in ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    return 'soon';
  };

  if (isLoading) {
    return (
      <div style={{
        padding: compact ? '1rem' : '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          width: '2rem',
          height: '2rem',
          border: '3px solid #e2e8f0',
          borderTop: '3px solid #3b82f6',
          borderRadius: '9999px',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  if (reservations.length === 0) {
    return (
      <div style={{
        padding: compact ? '2rem 1rem' : '3rem 1.5rem',
        textAlign: 'center'
      }}>
        <span style={{fontSize: '3rem', marginBottom: '0.75rem', display: 'block'}}>📅</span>
        <h3 style={{fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem'}}>
          No Upcoming Reservations
        </h3>
        <p style={{fontSize: '0.875rem', color: '#64748b', fontWeight: '500'}}>
          All caught up for now!
        </p>
      </div>
    );
  }

  if (compact) {
    return (
      <div style={{padding: '0.5rem'}}>
        {reservations.map((reservation, index) => (
          <Link
            key={reservation.id}
            href={`/bookings/${reservation.id}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              borderRadius: '0.625rem',
              marginBottom: index < reservations.length - 1 ? '0.5rem' : 0,
              transition: 'all 0.2s ease',
              background: 'transparent',
              textDecoration: 'none',
              border: '1px solid #e2e8f0'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(59, 130, 246, 0.05)';
              e.currentTarget.style.borderColor = '#cbd5e1';
              e.currentTarget.style.transform = 'translateX(4px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            <div style={{flex: 1}}>
              <div style={{
                fontSize: '0.875rem',
                fontWeight: '700',
                color: '#0f172a',
                marginBottom: '0.25rem'
              }}>
                {reservation.customerName}
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: '#64748b',
                fontWeight: '600'
              }}>
                👥 {reservation.partySize} • 🕐 {reservation.time}
              </div>
            </div>
            <div style={{
              fontSize: '0.6875rem',
              fontWeight: '700',
              padding: '0.25rem 0.625rem',
              borderRadius: '9999px',
              ...getStatusColor(reservation.status),
              border: `2px solid ${getStatusColor(reservation.status).border}`,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              {getTimeUntil(reservation.date, reservation.time)}
            </div>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div style={{padding: '1rem'}}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1.25rem'
      }}>
        <h2 style={{
          fontSize: '1.25rem',
          fontWeight: '800',
          color: '#0f172a',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <span style={{fontSize: '1.5rem'}}>📅</span>
          Upcoming Reservations
        </h2>
        <span style={{
          fontSize: '0.875rem',
          fontWeight: '700',
          color: '#64748b',
          background: '#f1f5f9',
          padding: '0.375rem 0.75rem',
          borderRadius: '9999px',
          border: '2px solid #e2e8f0'
        }}>
          {reservations.length} Today
        </span>
      </div>

      <div style={{display: 'grid', gap: '0.75rem'}}>
        {reservations.map((reservation) => (
          <div
            key={reservation.id}
            style={{
              background: '#ffffff',
              border: '2px solid #e2e8f0',
              borderRadius: '1rem',
              padding: '1.25rem',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#cbd5e1';
              e.currentTarget.style.boxShadow = '0 4px 12px -2px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.06)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '0.875rem'}}>
              <div style={{flex: 1}}>
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: '700',
                  color: '#0f172a',
                  marginBottom: '0.375rem'
                }}>
                  {reservation.customerName}
                </h3>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  fontSize: '0.875rem',
                  color: '#64748b',
                  fontWeight: '600'
                }}>
                  <span>👥 {reservation.partySize} guests</span>
                  <span>🕐 {reservation.time}</span>
                  <span>🪑 {reservation.table}</span>
                </div>
              </div>
              <div style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                padding: '0.5rem 0.875rem',
                borderRadius: '9999px',
                ...getStatusColor(reservation.status),
                border: `2px solid ${getStatusColor(reservation.status).border}`,
                boxShadow: `0 2px 6px ${getStatusColor(reservation.status).border}40`,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap'
              }}>
                {reservation.status}
              </div>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              paddingTop: '0.875rem',
              borderTop: '1px solid #f1f5f9'
            }}>
              <button
                onClick={() => window.location.href = `tel:${reservation.phone}`}
                style={{
                  flex: 1,
                  padding: '0.625rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  borderRadius: '0.5rem',
                  background: 'rgba(59, 130, 246, 0.08)',
                  color: '#3b82f6',
                  border: '2px solid #dbeafe',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(59, 130, 246, 0.12)';
                  e.currentTarget.style.borderColor = '#3b82f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                  e.currentTarget.style.borderColor = '#dbeafe';
                }}
              >
                📞 Call
              </button>
              <Link
                href={`/bookings/${reservation.id}`}
                style={{
                  flex: 1,
                  padding: '0.625rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  borderRadius: '0.5rem',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                  textDecoration: 'none',
                  display: 'block',
                  boxShadow: '0 2px 4px rgba(59, 130, 246, 0.2)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(59, 130, 246, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(59, 130, 246, 0.2)';
                }}
              >
                View Details →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
