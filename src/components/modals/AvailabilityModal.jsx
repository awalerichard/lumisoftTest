/**
 * Availability Modal
 * Adjust restaurant floor capacity and time slot availability
 */

'use client';

import { useState } from 'react';
import Modal from './Modal';
import { useLocale } from '../../contexts/LocaleContext';

export default function AvailabilityModal({ isOpen, onClose, onSubmit }) {
  const { t } = useLocale();
  const [selectedDate, setSelectedDate] = useState('');
  const [timeSlots, setTimeSlots] = useState([
    { time: '17:00', capacity: 20, available: 18, status: 'open' },
    { time: '17:30', capacity: 20, available: 15, status: 'open' },
    { time: '18:00', capacity: 20, available: 12, status: 'open' },
    { time: '18:30', capacity: 20, available: 8, status: 'open' },
    { time: '19:00', capacity: 20, available: 5, status: 'open' },
    { time: '19:30', capacity: 20, available: 3, status: 'open' },
    { time: '20:00', capacity: 20, available: 2, status: 'limited' },
    { time: '20:30', capacity: 20, available: 0, status: 'full' },
    { time: '21:00', capacity: 20, available: 6, status: 'open' },
    { time: '21:30', capacity: 20, available: 12, status: 'open' }
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCapacityChange = (index, newCapacity) => {
    const updated = [...timeSlots];
    const capacity = parseInt(newCapacity, 10) || 0;
    const current = updated[index].capacity - updated[index].available;
    updated[index].capacity = capacity;
    updated[index].available = Math.max(0, capacity - current);
    
    // Update status
    if (updated[index].available === 0) {
      updated[index].status = 'full';
    } else if (updated[index].available <= capacity * 0.2) {
      updated[index].status = 'limited';
    } else {
      updated[index].status = 'open';
    }
    
    setTimeSlots(updated);
  };

  const handleStatusToggle = (index) => {
    const updated = [...timeSlots];
    const slot = updated[index];
    
    if (slot.status === 'closed') {
      slot.status = slot.available === 0 ? 'full' : slot.available <= slot.capacity * 0.2 ? 'limited' : 'open';
    } else {
      slot.status = 'closed';
      slot.available = 0;
    }
    
    setTimeSlots(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onSubmit({
        date: selectedDate,
        timeSlots
      });
      
      onClose();
    } catch (error) {
      console.error('Error updating availability:', error);
      alert(t('modals.availability.errors.updateFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const getStatusColor = (status) => {
    const styles = {
      open: {background:'rgba(220,252,231,0.5)',border:'1px solid rgba(134,239,172,0.5)',color:'#15803d'},
      limited: {background:'rgba(254,249,195,0.5)',border:'1px solid rgba(253,224,71,0.5)',color:'#a16207'},
      full: {background:'rgba(254,226,226,0.5)',border:'1px solid rgba(252,165,165,0.5)',color:'#991b1b'},
      closed: {background:'rgba(243,244,246,0.5)',border:'1px solid rgba(209,213,219,0.5)',color:'#374151'}
    };
    return styles[status] || styles.closed;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open': return '✓';
      case 'limited': return '⚠';
      case 'full': return '✕';
      case 'closed': return '🔒';
      default: return '—';
    }
  };

  const statusLabels = {
    open: t('modals.availability.status.open'),
    limited: t('modals.availability.status.limited'),
    full: t('modals.availability.status.full'),
    closed: t('modals.availability.status.closed'),
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('modals.availability.title')} size="lg" icon="🗓️">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Date Selection */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('modals.availability.sections.date')}</h3>
          
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
              {t('modals.availability.labels.date')} *
            </label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={today}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chiron-primary focus:border-transparent"
            />
          </div>

          {/* Summary Stats */}
          {selectedDate && (
            <div className="grid grid-cols-3 gap-3" style={{marginTop:'1rem'}}>
              <div style={{padding:'0.875rem',background:'rgba(220,252,231,0.3)',border:'1px solid rgba(134,239,172,0.4)',borderRadius:'0.5rem'}}>
                <p style={{fontSize:'0.75rem',fontWeight:'600',color:'#15803d',margin:'0 0 0.375rem',textTransform:'uppercase',letterSpacing:'0.05em'}}>
                  {t('modals.availability.summary.totalCapacity')}
                </p>
                <p style={{fontSize:'1.75rem',fontWeight:'700',color:'#15803d',margin:0}}>
                  {timeSlots.reduce((sum, slot) => sum + slot.capacity, 0)}
                </p>
              </div>
              <div style={{padding:'0.875rem',background:'rgba(219,234,254,0.3)',border:'1px solid rgba(147,197,253,0.4)',borderRadius:'0.5rem'}}>
                <p style={{fontSize:'0.75rem',fontWeight:'600',color:'#1e40af',margin:'0 0 0.375rem',textTransform:'uppercase',letterSpacing:'0.05em'}}>
                  {t('modals.availability.summary.available')}
                </p>
                <p style={{fontSize:'1.75rem',fontWeight:'700',color:'#1e40af',margin:0}}>
                  {timeSlots.reduce((sum, slot) => sum + slot.available, 0)}
                </p>
              </div>
              <div style={{padding:'0.875rem',background:'rgba(243,232,255,0.3)',border:'1px solid rgba(216,180,254,0.4)',borderRadius:'0.5rem'}}>
                <p style={{fontSize:'0.75rem',fontWeight:'600',color:'#7b1627',margin:'0 0 0.375rem',textTransform:'uppercase',letterSpacing:'0.05em'}}>
                  {t('modals.availability.summary.occupancy')}
                </p>
                <p style={{fontSize:'1.75rem',fontWeight:'700',color:'#7b1627',margin:0}}>
                  {Math.round((1 - timeSlots.reduce((sum, slot) => sum + slot.available, 0) / 
                    timeSlots.reduce((sum, slot) => sum + slot.capacity, 0)) * 100)}%
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Time Slots */}
        {selectedDate && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">{t('modals.availability.sections.timeSlots')}</h3>
            
            <div style={{border:'1px solid rgba(4, 4, 61, 0.12)',borderRadius:'0.5rem',overflow:'hidden'}}>
              <div style={{background:'rgba(4, 4, 61, 0.03)',padding:'0.75rem 1rem',display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:'1rem',fontSize:'0.75rem',fontWeight:'600',color:'#6b7280',textTransform:'uppercase',letterSpacing:'0.05em'}}>
                <div>{t('modals.availability.table.time')}</div>
                <div>{t('modals.availability.table.capacity')}</div>
                <div>{t('modals.availability.table.available')}</div>
                <div>{t('modals.availability.table.status')}</div>
                <div>{t('modals.availability.table.actions')}</div>
              </div>
              
              <div>
                {timeSlots.map((slot, index) => (
                  <div key={slot.time} style={{padding:'0.75rem 1rem',display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:'1rem',alignItems:'center',borderTop:index>0?'1px solid rgba(4, 4, 61, 0.08)':'none',transition:'background 0.2s'}} onMouseEnter={(e)=>e.currentTarget.style.background='rgba(4, 4, 61, 0.03)'} onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}>
                    <div style={{fontWeight:'600',color:'#04043d'}}>{slot.time}</div>
                    
                    <div>
                      <input
                        type="number"
                        value={slot.capacity}
                        onChange={(e) => handleCapacityChange(index, e.target.value)}
                        min="0"
                        max="50"
                        style={{width:'5rem',padding:'0.375rem 0.625rem',fontSize:'0.875rem',border:'1px solid rgba(4, 4, 61, 0.12)',borderRadius:'0.375rem'}}
                        disabled={slot.status === 'closed'}
                      />
                    </div>
                    
                    <div style={{color:'#4b5563',fontSize:'0.875rem'}}>
                      {slot.status === 'closed' ? t('modals.availability.table.notAvailable') : slot.available}
                    </div>
                    
                    <div>
                      <span style={{display:'inline-flex',alignItems:'center',gap:'0.25rem',padding:'0.25rem 0.625rem',borderRadius:'9999px',fontSize:'0.75rem',fontWeight:'600',...getStatusColor(slot.status)}}>
                        <span>{getStatusIcon(slot.status)}</span>
                        {statusLabels[slot.status]}
                      </span>
                    </div>
                    
                    <div>
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(index)}
                        style={{fontSize:'0.875rem',color:'#af152f',fontWeight:'500',background:'none',border:'none',cursor:'pointer',padding:'0.25rem'}}
                      >
                        {slot.status === 'closed'
                          ? t('modals.availability.actions.open')
                          : t('modals.availability.actions.close')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  const updated = timeSlots.map(slot => ({
                    ...slot,
                    capacity: 20,
                    available: 20,
                    status: 'open'
                  }));
                  setTimeSlots(updated);
                }}
                className="modal-btn-sm modal-btn-secondary"
              >
                <span>🔄</span>
                {t('modals.availability.actions.resetAll', { count: 20 })}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  const updated = timeSlots.map(slot => ({
                    ...slot,
                    status: 'closed',
                    available: 0
                  }));
                  setTimeSlots(updated);
                }}
                className="modal-btn-sm modal-btn-danger"
              >
                <span>🔒</span>
                {t('modals.availability.actions.closeAll')}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  const updated = timeSlots.map(slot => ({
                    ...slot,
                    status: slot.available === 0 ? 'full' : slot.available <= slot.capacity * 0.2 ? 'limited' : 'open'
                  }));
                  setTimeSlots(updated);
                }}
                className="modal-btn-sm modal-btn-success"
              >
                <span>🔓</span>
                {t('modals.availability.actions.openAll')}
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="modal-btn-group">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="modal-btn-secondary"
          >
            {t('modals.availability.actions.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !selectedDate}
            className="modal-btn-primary"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin inline-block">⏳</span>
                {t('modals.availability.actions.updating')}
              </>
            ) : (
              <>
                <span>✓</span>
                {t('modals.availability.actions.update')}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
