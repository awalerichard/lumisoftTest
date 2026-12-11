# Quick Actions Panel (Redesigned)

The `QuickActionsPanel` component provides a modern, client-facing set of operational shortcuts on the dashboard.

## Features
- Gradient card design with subtle radial highlights
- Keyboard shortcuts (1–4) for the first four actions
- Local usage analytics (count of triggers per action)
- Persistent usage counts via `/api/quick-actions/usage` (in-memory placeholder)
- Status indicators (hot / new / beta) via radial overlays
- Accessible buttons with `aria-label`
- Compact mode support (future extension)
- Clean separation from dashboard page for reuse
- Drag & drop ordering (persists to `localStorage` key `qa.order`)
- Role/plan filtering (`minPlan`, `roles` fields)
- Central design tokens with dark mode (see `src/styles/design-tokens.css`)
- Variant-specific icon gradients (`primary`, `info`, `success`, `warning`, `danger`)
- Lockable actions (`locked`, `lockedReason`) with visual badge & tooltip

## API
```jsx
<QuickActionsPanel
  actions={arrayOfActions}
  onTrigger={(actionId, actionObject) => { /* handle open modal */ }}
  title="Quick Actions"
  subtitle="Accelerate your workflow with one-click operations"
/>
```

### Action Object Shape
```ts
interface QuickAction {
  id: string;                 // unique id
  label: string;              // button label
  description: string;        // short descriptor (uppercase style)
  icon?: string;              // emoji or inline symbol
  kind?: 'create' | 'broadcast' | 'availability' | 'reviews' | string; // maps to default icons
  variant?: string;           // visual gradient style: primary | info | success | warning | danger
  status?: 'hot' | 'new' | 'beta';
  meta?: string[];            // small badges at bottom of card
  onClick?: () => void;       // optional local handler
  minPlan?: 'free' | 'starter' | 'pro' | 'enterprise'; // restrict by plan tier
  roles?: string[];           // restrict by user roles
  locked?: boolean;           // visually disabled & non-interactive
  lockedReason?: string;      // tooltip text when locked
}
```

### Keyboard Shortcuts
- Keys 1–4 trigger the corresponding action (if present)
- Visual highlight appears briefly (`is-shortcut` class)
- Ignores keypresses while focused inside inputs or textareas

### Styling
Primary styles live in: `src/styles/components/quick-actions.css`
Imported in: `src/app/globals.css`

### Variants & Gradients
Declare a `variant` on each action to apply a themed gradient ring & icon background. Supported variants:

`primary` | `info` | `success` | `warning` | `danger`

These map to CSS custom properties defined in `design-tokens.css` (e.g. `--gradient-primary`). The panel sets a `data-variant` attribute consumed by selectors like:

`.qa-card__icon[data-variant="success"] { background: var(--gradient-success); }`

If `variant` is omitted a neutral background with subtle elevation is used.

### Locked Actions
Use `locked: true` to visually present an unavailable (upgrade‑gated or permission‑restricted) action while preserving grid layout stability.

Behavior:
- Adds `is-locked` class (reduced opacity, blocked pointer events, subdued focus ring)
- Renders a lock badge overlay in the top-right of the card
- Sets `disabled` on the underlying button to remove it from tab order (except for assistive tech reading order)
- Tooltip via native `title` uses `lockedReason` if provided
- Drag & drop suppressed so ordering UX stays consistent

Recommended for feature discovery—prefer locking over completely hiding when you want to advertise higher-tier capabilities.

### Adding a New Action
1. Append to `QUICK_ACTIONS` list in `dashboard/page.jsx`
2. Pass metadata in the map transformation for variant/kind/status
3. Handle in `onTrigger` switch to open related modal / route
4. (Optional) Add `minPlan` and/or `roles` to gate visibility
5. Ordering: user can manually re-order; initial order = declaration order

### Future Enhancements
- Persist usage counts to backend
- Role-based visibility (show/hide by plan tier)
- Configurable action ordering (drag & drop)
- Compact variant toggle in settings
- Theming (light/dark adaptive gradients)
 - Server-side persistence of ordering
 - Multi-user analytics aggregation
 - Admin UI to curate default action sets

### Accessibility
- Each card is a semantic `button`
- `aria-label` equals the visible label
- Focus outline inherited from global focus styles
- High contrast background & text ratios

### Visual Design Tokens
- Gradients: Blue (#3b82f6) → Indigo (#6366f1) → Purple (#8b5cf6)
- Shadows: Multi-layer for depth with soft color tints
- Typography: Uppercase micro-descriptors at 0.7rem
- Token File: `src/styles/design-tokens.css` (includes dark mode overrides via media query)
- Card / Panel surfaces consume `--surface-panel` & `--surface-card`

---
Maintained as part of the dashboard UX improvement initiative.
