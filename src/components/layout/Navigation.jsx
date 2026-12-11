'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import UpcomingReservations from '../booking/UpcomingReservations';
import { useLocale } from '../../contexts/LocaleContext';

const Navigation = () => {
  const { t } = useLocale();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isReservationsOpen, setIsReservationsOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: t('appNav.items.home'), icon: '🏠' },
    { href: '/dashboard', label: t('appNav.items.dashboard'), icon: '📊' },
    { href: '/bookings', label: t('appNav.items.bookings'), icon: '📅' },
    { href: '/messages', label: t('appNav.items.messages'), icon: '💬' },
    { href: '/analytics', label: t('appNav.items.analytics'), icon: '📈' },
    { href: '/settings', label: t('appNav.items.settings'), icon: '⚙️' },
  ];

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Navigation Bar */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: 'var(--surface-primary)',
        backdropFilter: 'blur(12px)',
        borderBottom: '2px solid var(--border-color)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)'
      }}>
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group">
              <div style={{
                width: '2.75rem',
                height: '2.75rem',
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                borderRadius: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
              }}>
                <span style={{color: '#ffffff', fontWeight: '800', fontSize: '1.25rem'}}>C</span>
              </div>
              <div className="hidden sm:block">
                <span style={{
                  fontSize: '1.25rem',
                  fontWeight: '800',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  letterSpacing: '-0.02em'
                }}>
                  Chiron AI
                </span>
                <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '-0.125rem', fontWeight: '600'}}>
                  {t('appNav.tagline')}
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-2">
              {navItems.slice(0, 5).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    padding: '0.625rem 1.125rem',
                    borderRadius: '0.75rem',
                    fontSize: '0.9375rem',
                    fontWeight: '600',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    ...(isActive(item.href) ? {
                      background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
                      color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3), 0 2px 4px rgba(0, 0, 0, 0.1)',
                      transform: 'translateY(-1px)'
                    } : {
                      color: 'var(--text-secondary)',
                      background: 'transparent'
                    })
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive(item.href)) {
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                      e.currentTarget.style.color = '#3b82f6';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive(item.href)) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }
                  }}
                >
                  <span style={{fontSize: '1.125rem'}}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-3">
              {/* Upcoming Reservations */}
              <div className="relative">
                <button 
                  onClick={() => setIsReservationsOpen(!isReservationsOpen)}
                  style={{
                    position: 'relative',
                    padding: '0.625rem 1rem',
                    color: 'var(--text-secondary)',
                    borderRadius: '0.75rem',
                    transition: 'all 0.2s ease',
                    background: isReservationsOpen ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: '600',
                    fontSize: '0.875rem'
                  }}
                  onMouseEnter={(e) => {
                    if (!isReservationsOpen) {
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                      e.currentTarget.style.color = '#3b82f6';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isReservationsOpen) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#475569';
                    }
                  }}
                >
                  <span style={{fontSize: '1.25rem'}}>📅</span>
                  <span className="hidden md:inline">{t('appNav.reservations')}</span>
                  <span style={{
                    position: 'absolute',
                    top: '0.375rem',
                    right: '0.375rem',
                    width: '1rem',
                    height: '1rem',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    fontSize: '0.625rem',
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    boxShadow: '0 2px 6px rgba(16, 185, 129, 0.4)',
                    border: '2px solid #ffffff'
                  }}>5</span>
                </button>
                
                {/* Reservations Dropdown */}
                {isReservationsOpen && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    marginTop: '0.75rem',
                    width: '22rem',
                    maxWidth: '90vw',
                    background: 'var(--surface-primary)',
                    borderRadius: '1rem',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    border: '2px solid var(--border-color)',
                    zIndex: 50,
                    maxHeight: '32rem',
                    overflowY: 'auto'
                  }}>
                    <UpcomingReservations compact={true} maxItems={5} />
                  </div>
                )}
              </div>
              
              {/* Notifications */}
              <button style={{
                position: 'relative',
                padding: '0.625rem',
                color: 'var(--text-secondary)',
                borderRadius: '0.75rem',
                transition: 'all 0.2s ease',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                e.currentTarget.style.color = '#3b82f6';
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#475569';
                e.currentTarget.style.transform = 'scale(1)';
              }}>
                <span style={{fontSize: '1.375rem'}}>🔔</span>
                <span style={{
                  position: 'absolute',
                  top: '0.25rem',
                  right: '0.25rem',
                  width: '1.25rem',
                  height: '1.25rem',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: '#ffffff',
                  fontSize: '0.6875rem',
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  boxShadow: '0 2px 6px rgba(239, 68, 68, 0.4)',
                    border: '2px solid #ffffff'
                }}>3</span>
              </button>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.625rem',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.875rem',
                    transition: 'all 0.2s ease',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(59, 130, 246, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={{
                    width: '2.25rem',
                    height: '2.25rem',
                    background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                    border: '2px solid #ffffff'
                  }}>
                    <span style={{color: '#ffffff', fontWeight: '700', fontSize: '0.875rem'}}>JD</span>
                  </div>
                  <div className="hidden md:block text-left">
                    <div style={{fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)'}}>{t('appNav.profile.name')}</div>
                    <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '500'}}>{t('appNav.profile.role')}</div>
                  </div>
                  <span style={{
                    color: '#94a3b8',
                    fontSize: '0.75rem',
                    transition: 'transform 0.2s ease',
                    transform: isProfileOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                  }}>
                    ▼
                  </span>
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileOpen && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    marginTop: '0.75rem',
                    width: '15rem',
                    background: 'var(--surface-primary)',
                    borderRadius: '1rem',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    border: '2px solid var(--border-color)',
                    padding: '0.5rem',
                    zIndex: 50
                  }}>
                    <div style={{
                      padding: '0.875rem 1rem',
                      borderBottom: '2px solid var(--border-color)',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.9375rem'}}>{t('appNav.profile.name')}</div>
                      <div style={{fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: '500', marginTop: '0.125rem'}}>
                        {t('appNav.profile.email')}
                      </div>
                    </div>
                    <Link href="/profile" style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.625rem 1rem',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      fontWeight: '600',
                      borderRadius: '0.5rem',
                      transition: 'all 0.2s ease',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                      e.currentTarget.style.color = '#3b82f6';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}>
                      <span style={{marginRight: '0.75rem', fontSize: '1.125rem'}}>👤</span> {t('appNav.profile.myProfile')}
                    </Link>
                    <Link href="/settings" style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.625rem 1rem',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      fontWeight: '600',
                      borderRadius: '0.5rem',
                      transition: 'all 0.2s ease',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                      e.currentTarget.style.color = '#3b82f6';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}>
                      <span style={{marginRight: '0.75rem', fontSize: '1.125rem'}}>⚙️</span> {t('appNav.profile.settings')}
                    </Link>
                    <Link href="/help" style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.625rem 1rem',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      fontWeight: '600',
                      borderRadius: '0.5rem',
                      transition: 'all 0.2s ease',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                      e.currentTarget.style.color = '#3b82f6';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}>
                      <span style={{marginRight: '0.75rem', fontSize: '1.125rem'}}>❓</span> {t('appNav.profile.help')}
                    </Link>
                    <div style={{borderTop: '2px solid #f1f5f9', marginTop: '0.5rem', paddingTop: '0.5rem'}}>
                      <button style={{
                        display: 'flex',
                        alignItems: 'center',
                        width: '100%',
                        padding: '0.625rem 1rem',
                        fontSize: '0.875rem',
                        color: '#ef4444',
                        fontWeight: '700',
                        borderRadius: '0.5rem',
                        transition: 'all 0.2s ease',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}>
                        <span style={{marginRight: '0.75rem', fontSize: '1.125rem'}}>🚪</span> {t('appNav.profile.signOut')}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-chiron-primary hover:bg-chiron-light rounded-lg transition-colors"
              >
                <div className="w-6 h-6 relative">
                  <span className={`absolute block w-full h-0.5 bg-current transform transition-transform ${isMenuOpen ? 'rotate-45 translate-y-2' : 'translate-y-0'}`}></span>
                  <span className={`absolute block w-full h-0.5 bg-current transform transition-opacity ${isMenuOpen ? 'opacity-0' : 'opacity-100'} translate-y-2`}></span>
                  <span className={`absolute block w-full h-0.5 bg-current transform transition-transform ${isMenuOpen ? '-rotate-45 translate-y-2' : 'translate-y-4'}`}></span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-2 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                    isActive(item.href)
                      ? 'bg-chiron-primary text-white'
                      : 'text-gray-700 hover:bg-chiron-light hover:text-chiron-primary'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer for fixed navbar */}
      <div className="h-16"></div>

      {/* Click outside to close dropdowns */}
      {(isMenuOpen || isProfileOpen || isReservationsOpen) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setIsMenuOpen(false);
            setIsProfileOpen(false);
            setIsReservationsOpen(false);
          }}
        ></div>
      )}
    </>
  );
};

export default Navigation;