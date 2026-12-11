'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * QuickActionsPanel
 * Modern, client-focused redesign of the dashboard quick actions area.
 * Features:
 *  - Accessible buttons with keyboard shortcuts 1–4
 *  - Usage analytics counters (local state)
 *  - Hover tooltips & subtle motion
 *  - Status badges & action categories
 *  - Optional compact mode
 */
export default function QuickActionsPanel({
  actions = [],
  onTrigger,
  title = 'Quick Actions',
  subtitle = 'Accelerate your workflow with one-click operations',
  compact = false,
  userPlan = 'free',
  userRoles = [],
}) {
  const [usage, setUsage] = useState({}); // persisted counts
  const containerRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [activeShortcut, setActiveShortcut] = useState(null);
  const [orderedIds, setOrderedIds] = useState([]);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  useEffect(() => setMounted(true), []);

  // Load persisted usage counts from API
  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await fetch('/api/quick-actions/usage', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed usage fetch');
        const data = await res.json();
        if (!ignore && data?.usage) setUsage(data.usage);
      } catch (e) {
        // silent; fallback to local init below
      }
    })();
    return () => { ignore = true; };
  }, []);

  // Initialize local usage map for new actions not yet persisted
  useEffect(() => {
    if (!actions?.length) return;
    setUsage(prev => {
      const next = { ...prev };
      actions.forEach(a => { if (next[a.id] == null) next[a.id] = 0; });
      return next;
    });
  }, [actions]);

  // Load ordering from localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      const raw = localStorage.getItem('qa.order');
      if (raw) setOrderedIds(JSON.parse(raw));
    } catch (_) {}
  }, [mounted]);

  // Persist ordering to localStorage
  useEffect(() => {
    if (!orderedIds.length) return;
    try { localStorage.setItem('qa.order', JSON.stringify(orderedIds)); } catch (_) {}
  }, [orderedIds]);

  // Filter actions by role / plan
  const filtered = actions.filter(a => {
    if (a.minPlan) {
      const hierarchy = ['free','starter','pro','enterprise'];
      if (hierarchy.indexOf(userPlan) < hierarchy.indexOf(a.minPlan)) return false;
    }
    if (a.roles && a.roles.length) {
      if (!userRoles.some(r => a.roles.includes(r))) return false;
    }
    return true;
  });

  // Apply ordering
  const ordered = (() => {
    if (!orderedIds.length) return filtered;
    const map = new Map(filtered.map(a => [a.id, a]));
    const orderedList = orderedIds.map(id => map.get(id)).filter(Boolean);
    const remaining = filtered.filter(a => !orderedIds.includes(a.id));
    return [...orderedList, ...remaining];
  })();

  const handleTrigger = useCallback(async (action) => {
    if (!action) return;
    // optimistic update
    setUsage(prev => ({ ...prev, [action.id]: (prev[action.id] || 0) + 1 }));
    // persist
    try {
      fetch('/api/quick-actions/usage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ actionId: action.id }) });
    } catch(_) {}
    onTrigger?.(action.id, action);
    action.onClick?.();
  }, [onTrigger]);

  // Keyboard shortcuts (1-4)
  useEffect(() => {
    const handler = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey) return;
      if (e.key >= '1' && e.key <= '4') {
        const index = parseInt(e.key, 10) - 1;
        if (actions[index]) {
          setActiveShortcut(actions[index].id);
          handleTrigger(actions[index]);
          setTimeout(() => setActiveShortcut(null), 350);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [actions, handleTrigger]);

  const onDragStart = (e, id) => {
    dragItem.current = id;
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragEnter = (e, id) => { dragOverItem.current = id; };
  const onDragEnd = () => {
    const from = dragItem.current;
    const to = dragOverItem.current;
    if (from && to && from !== to) {
      const ids = ordered.map(a => a.id);
      const fromIdx = ids.indexOf(from);
      const toIdx = ids.indexOf(to);
      if (fromIdx > -1 && toIdx > -1) {
        const newIds = [...ids];
        const [moved] = newIds.splice(fromIdx, 1);
        newIds.splice(toIdx, 0, moved);
        setOrderedIds(newIds);
      }
    }
    dragItem.current = null; dragOverItem.current = null;
  };

  if (!mounted) return null;

  return (
    <div ref={containerRef} className={`quick-actions-panel ${compact ? 'quick-actions-panel--compact' : ''}`}>
      <div className="quick-actions-panel__header">
        <div>
          <h3 className="quick-actions-panel__title">
            <span className="qa-inline-icon mr-2" aria-hidden="true">⚡</span>{title}
          </h3>
          <p className="quick-actions-panel__subtitle">{subtitle}</p>
        </div>
        <div className="quick-actions-panel__meta">
          <span className="qa-badge qa-badge--neutral">
            {Object.values(usage).reduce((a, b) => a + b, 0)} used
          </span>
        </div>
      </div>

      <div className="quick-actions-grid">
        {ordered.map((action, idx) => (
          <ActionCard
            key={action.id}
            action={action}
            index={idx}
            usage={usage[action.id] || 0}
            shortcut={idx < 4 ? `${idx + 1}` : undefined}
            active={activeShortcut === action.id}
            onClick={() => handleTrigger(action)}
            draggable
            onDragStart={(e) => onDragStart(e, action.id)}
            onDragEnter={(e) => onDragEnter(e, action.id)}
            onDragEnd={onDragEnd}
          />
        ))}
      </div>

      <div className="quick-actions-panel__footer">
        <div className="qa-shortcuts">
          {actions.slice(0, 4).map((a, i) => (
            <kbd key={a.id} className="qa-key">{i + 1}</kbd>
          ))}
          <span className="qa-shortcuts__label">Shortcuts</span>
        </div>
      </div>
    </div>
  );
}

function ActionCard({ action, usage, shortcut, onClick, active, index, draggable, onDragStart, onDragEnter, onDragEnd }) {
  const icons = {
    create: '➕',
    broadcast: '📢',
    availability: '🗓️',
    reviews: '⭐',
  };

  const isLocked = action.locked;
  return (
    <button
      type="button"
      className={`qa-card ${active ? 'is-shortcut' : ''} ${isLocked ? 'is-locked' : ''}`}
      aria-label={action.label}
      onClick={(e) => { if (isLocked) { e.preventDefault(); return; } onClick?.(e); }}
      data-qa-index={index}
      draggable={!isLocked && draggable}
      onDragStart={!isLocked ? onDragStart : undefined}
      onDragEnter={!isLocked ? onDragEnter : undefined}
      onDragEnd={!isLocked ? onDragEnd : undefined}
      title={isLocked ? (action.lockedReason || 'Upgrade plan to unlock') : action.label}
      disabled={isLocked}
    >
      <div className="qa-card__icon-wrapper">
        <span className="qa-card__icon" data-variant={action.variant || 'default'}>
          {action.icon || icons[action.kind] || '⚡'}
        </span>
        {shortcut && <span className="qa-card__shortcut">{shortcut}</span>}
      </div>
      <div className="qa-card__content">
        <div className="qa-card__row">
          <h4 className="qa-card__title">{action.label}</h4>
          {usage > 0 && (
            <span className="qa-usage-pill" title="Times used">{usage}</span>
          )}
        </div>
        <p className="qa-card__description">{action.description}</p>
        {action.meta && (
          <div className="qa-meta-list">
            {action.meta.map((m) => (
              <span key={m} className="qa-meta-item">{m}</span>
            ))}
          </div>
        )}
      </div>
      {action.status && (
        <div className={`qa-status-indicator qa-status-indicator--${action.status}`}></div>
      )}
      {isLocked && <span className="qa-card__lock-badge">LOCKED</span>}
    </button>
  );
}
