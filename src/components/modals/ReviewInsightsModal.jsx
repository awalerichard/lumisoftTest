/**
 * Review Insights Modal
 * View and respond to customer reviews and feedback
 */

'use client';

import { useState } from 'react';
import Modal from './Modal';
import { useLocale } from '../../contexts/LocaleContext';

const MOCK_REVIEWS = [
  {
    id: 1,
    customerName: 'Sarah Johnson',
    rating: 5,
    date: '2024-10-05',
    platform: 'Google',
    comment: 'Amazing food and service! The ambiance was perfect for our anniversary dinner. Will definitely be back!',
    responded: false
  },
  {
    id: 2,
    customerName: 'Michael Chen',
    rating: 4,
    date: '2024-10-04',
    platform: 'Yelp',
    comment: 'Great experience overall. Food was delicious but service was a bit slow during peak hours. Still recommend!',
    responded: false
  },
  {
    id: 3,
    customerName: 'Emma Williams',
    rating: 5,
    date: '2024-10-03',
    platform: 'TripAdvisor',
    comment: 'Best Italian restaurant in the area! The pasta was homemade and the staff was incredibly friendly.',
    responded: true,
    response: 'Thank you so much for your kind words! We\'re delighted you enjoyed your experience.'
  },
  {
    id: 4,
    customerName: 'David Brown',
    rating: 3,
    date: '2024-10-02',
    platform: 'Google',
    comment: 'Food was good but portions were smaller than expected. Prices are a bit high for what you get.',
    responded: false
  }
];

export default function ReviewInsightsModal({ isOpen, onClose }) {
  const { t } = useLocale();
  const [reviews] = useState(MOCK_REVIEWS);
  const [selectedReview, setSelectedReview] = useState(null);
  const [response, setResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState('all');

  const handleRespond = (review) => {
    setSelectedReview(review);
    setResponse('');
  };

  const handleSubmitResponse = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Response submitted:', {
        reviewId: selectedReview.id,
        response
      });
      
      alert(t('modals.reviewInsights.actions.submitSuccess'));
      setSelectedReview(null);
      setResponse('');
    } catch (error) {
      console.error('Error submitting response:', error);
      alert(t('modals.reviewInsights.errors.submitFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingStars = (rating) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const getPlatformIcon = (platform) => {
    switch (platform.toLowerCase()) {
      case 'google': return '🌐';
      case 'yelp': return '🔴';
      case 'tripadvisor': return '🦉';
      default: return '📝';
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredReviews = reviews.filter(review => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !review.responded;
    if (filter === 'responded') return review.responded;
    return true;
  });

  const avgRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  const pendingCount = reviews.filter(r => !r.responded).length;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('modals.reviewInsights.title')} size="xl" icon="⭐">
      <div className="space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div style={{
            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
            border: '2px solid #fbbf24',
            borderRadius: '0.75rem',
            padding: '1.25rem',
            boxShadow: '0 4px 6px -1px rgba(251, 191, 36, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
          }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-3xl">⭐</span>
              <p style={{fontSize: '0.875rem', fontWeight: '700', color: '#78350f', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                {t('modals.reviewInsights.summary.averageRating')}
              </p>
            </div>
            <p style={{fontSize: '2.5rem', fontWeight: '800', color: '#92400e', lineHeight: 1}}>{avgRating}</p>
            <p style={{fontSize: '0.8125rem', color: '#b45309', marginTop: '0.5rem', fontWeight: '600'}}>
              {t('modals.reviewInsights.summary.basedOn', { count: reviews.length })}
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
            border: '2px solid #04043d',
            borderRadius: '0.75rem',
            padding: '1.25rem',
            boxShadow: '0 4px 6px -1px rgba(4, 4, 61, 0.12), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
          }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-3xl">💬</span>
              <p style={{fontSize: '0.875rem', fontWeight: '700', color: '#1e3a8a', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                {t('modals.reviewInsights.summary.totalReviews')}
              </p>
            </div>
            <p style={{fontSize: '2.5rem', fontWeight: '800', color: '#04043d', lineHeight: 1}}>{reviews.length}</p>
            <p style={{fontSize: '0.8125rem', color: '#7b1627', marginTop: '0.5rem', fontWeight: '600'}}>
              {t('modals.reviewInsights.summary.last30Days')}
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)',
            border: '2px solid #f97316',
            borderRadius: '0.75rem',
            padding: '1.25rem',
            boxShadow: '0 4px 6px -1px rgba(249, 115, 22, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
          }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-3xl">⏰</span>
              <p style={{fontSize: '0.875rem', fontWeight: '700', color: '#7c2d12', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                {t('modals.reviewInsights.summary.pending')}
              </p>
            </div>
            <p style={{fontSize: '2.5rem', fontWeight: '800', color: '#9a3412', lineHeight: 1}}>{pendingCount}</p>
            <p style={{fontSize: '0.8125rem', color: '#c2410c', marginTop: '0.5rem', fontWeight: '600'}}>
              {t('modals.reviewInsights.summary.requiresAttention')}
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div style={{display: 'flex', gap: '0.5rem', borderBottom: '2px solid #e2e8f0', padding: '0 0.25rem'}}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '0.75rem 1.25rem',
              fontSize: '0.9375rem',
              fontWeight: '600',
              borderBottom: filter === 'all' ? '3px solid #04043d' : '3px solid transparent',
              color: filter === 'all' ? '#04043d' : '#6b7280',
              background: filter === 'all' ? 'rgba(4, 4, 61, 0.06)' : 'transparent',
              borderRadius: '0.5rem 0.5rem 0 0',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              border: 'none',
              marginBottom: '-2px'
            }}
            onMouseEnter={(e) => {
              if (filter !== 'all') {
                e.target.style.background = 'rgba(4, 4, 61, 0.04)';
                e.target.style.color = '#4b5563';
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== 'all') {
                e.target.style.background = 'transparent';
                e.target.style.color = '#6b7280';
              }
            }}
          >
            📋 {t('modals.reviewInsights.filters.all', { count: reviews.length })}
          </button>
          <button
            onClick={() => setFilter('pending')}
            style={{
              padding: '0.75rem 1.25rem',
              fontSize: '0.9375rem',
              fontWeight: '600',
              borderBottom: filter === 'pending' ? '3px solid #f97316' : '3px solid transparent',
              color: filter === 'pending' ? '#f97316' : '#6b7280',
              background: filter === 'pending' ? 'rgba(249, 115, 22, 0.05)' : 'transparent',
              borderRadius: '0.5rem 0.5rem 0 0',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              border: 'none',
              marginBottom: '-2px'
            }}
            onMouseEnter={(e) => {
              if (filter !== 'pending') {
                e.target.style.background = 'rgba(249, 115, 22, 0.03)';
                e.target.style.color = '#4b5563';
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== 'pending') {
                e.target.style.background = 'transparent';
                e.target.style.color = '#6b7280';
              }
            }}
          >
            ⏰ {t('modals.reviewInsights.filters.pending', { count: pendingCount })}
          </button>
          <button
            onClick={() => setFilter('responded')}
            style={{
              padding: '0.75rem 1.25rem',
              fontSize: '0.9375rem',
              fontWeight: '600',
              borderBottom: filter === 'responded' ? '3px solid #10b981' : '3px solid transparent',
              color: filter === 'responded' ? '#10b981' : '#6b7280',
              background: filter === 'responded' ? 'rgba(16, 185, 129, 0.05)' : 'transparent',
              borderRadius: '0.5rem 0.5rem 0 0',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              border: 'none',
              marginBottom: '-2px'
            }}
            onMouseEnter={(e) => {
              if (filter !== 'responded') {
                e.target.style.background = 'rgba(16, 185, 129, 0.03)';
                e.target.style.color = '#4b5563';
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== 'responded') {
                e.target.style.background = 'transparent';
                e.target.style.color = '#6b7280';
              }
            }}
          >
            ✓ {t('modals.reviewInsights.filters.responded', { count: reviews.length - pendingCount })}
          </button>
        </div>

        {/* Reviews List */}
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {filteredReviews.map((review) => (
            <div
              key={review.id}
              style={{
                border: '2px solid #e2e8f0',
                borderRadius: '0.75rem',
                padding: '1.25rem',
                background: '#ffffff',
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
              <div className="flex justify-between items-start mb-3">
                <div style={{flex: 1}}>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 style={{fontWeight: '700', color: '#04043d', fontSize: '1rem'}}>{review.customerName}</h4>
                    <span className="text-xl">{getPlatformIcon(review.platform)}</span>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      padding: '0.125rem 0.5rem',
                      borderRadius: '0.25rem',
                      background: '#f1f5f9',
                      color: '#475569'
                    }}>
                      {review.platform}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span style={{
                      fontSize: '1.125rem',
                      fontWeight: '600',
                      color: review.rating >= 4 ? '#10b981' : review.rating >= 3 ? '#f59e0b' : '#ef4444'
                    }}>
                      {getRatingStars(review.rating)}
                    </span>
                    <span style={{fontSize: '0.8125rem', color: '#6b7280', fontWeight: '500'}}>{review.date}</span>
                  </div>
                </div>
                
                {review.responded ? (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    padding: '0.5rem 0.875rem',
                    borderRadius: '9999px',
                    fontSize: '0.8125rem',
                    fontWeight: '700',
                    background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
                    color: '#065f46',
                    border: '2px solid #10b981',
                    boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)'
                  }}>
                    ✓ {t('modals.reviewInsights.badges.responded')}
                  </span>
                ) : (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    padding: '0.5rem 0.875rem',
                    borderRadius: '9999px',
                    fontSize: '0.8125rem',
                    fontWeight: '700',
                    background: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)',
                    color: '#7c2d12',
                    border: '2px solid #f97316',
                    boxShadow: '0 2px 4px rgba(249, 115, 22, 0.2)'
                  }}>
                    ⏰ {t('modals.reviewInsights.badges.pending')}
                  </span>
                )}
              </div>

              <p style={{
                color: '#334155',
                fontSize: '0.9375rem',
                lineHeight: '1.6',
                marginBottom: '1rem',
                fontWeight: '400'
              }}>
                {review.comment}
              </p>

              {review.responded && review.response ? (
                <div style={{
                  background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                  borderLeft: '4px solid #04043d',
                  padding: '0.875rem',
                  borderRadius: '0.5rem',
                  boxShadow: '0 2px 4px rgba(4, 4, 61, 0.1)'
                }}>
                  <p style={{fontSize: '0.75rem', fontWeight: '700', color: '#1e3a8a', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                    {t('modals.reviewInsights.response.label')}
                  </p>
                  <p style={{fontSize: '0.875rem', color: '#1e40af', fontWeight: '500', lineHeight: '1.5'}}>{review.response}</p>
                </div>
              ) : (
                <button
                  onClick={() => handleRespond(review)}
                  className="modal-btn-ghost modal-btn-sm"
                  style={{marginTop: '0.5rem'}}
                >
                  💬 {t('modals.reviewInsights.actions.writeResponse')}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Response Form */}
        {selectedReview && (
          <div style={{
            borderTop: '2px solid rgba(4, 4, 61, 0.12)',
            paddingTop: '1.5rem',
            marginTop: '1.5rem',
            background: 'linear-gradient(135deg, rgba(4, 4, 61, 0.04) 0%, rgba(175, 21, 47, 0.05) 100%)',
            padding: '1.5rem',
            borderRadius: '0.75rem',
            border: '2px solid #04043d'
          }}>
            <h3 style={{
              fontSize: '1.125rem',
              fontWeight: '700',
              color: '#04043d',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span>💬</span>
              {t('modals.reviewInsights.actions.respondTo', { name: selectedReview.customerName })}
            </h3>
            <form onSubmit={handleSubmitResponse} className="space-y-4">
              <div>
                <label htmlFor="response" style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  color: '#4b5563',
                  marginBottom: '0.5rem'
                }}>
                  {t('modals.reviewInsights.response.formLabel')}
                </label>
                <textarea
                  id="response"
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  required
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '2px solid rgba(4, 4, 61, 0.18)',
                    borderRadius: '0.5rem',
                    fontSize: '0.9375rem',
                    color: '#04043d',
                    background: '#ffffff',
                    fontFamily: 'inherit',
                    lineHeight: '1.5'
                  }}
                  placeholder={t('modals.reviewInsights.response.placeholder')}
                />
              </div>

              <div className="modal-btn-group" style={{marginTop: '1rem', borderTop: 'none', paddingTop: 0}}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReview(null);
                    setResponse('');
                  }}
                  disabled={isSubmitting}
                  className="modal-btn-secondary"
                >
                  {t('modals.reviewInsights.actions.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="modal-btn-success"
                >
                  {isSubmitting ? (
                    <>
                      <span className="animate-spin inline-block">⏳</span>
                      {t('modals.reviewInsights.actions.submitting')}
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      {t('modals.reviewInsights.actions.submit')}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Modal>
  );
}
