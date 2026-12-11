# Quick Actions & Modals - Developer Reference

## Quick Actions Panel

### Usage
```jsx
import QuickActionsPanel from '@/components/quick-actions/QuickActionsPanel';

<QuickActionsPanel
  actions={[
    {
      id: 'create-booking',
      label: 'Create Booking',
      description: 'Manual reservation',
      icon: '➕',
      variant: 'primary',
      onClick: () => setShowBookingModal(true)
    },
    // ... more actions
  ]}
  onTrigger={(actionId, action) => console.log('Triggered:', actionId)}
  title="Quick Actions"
  subtitle="One-click operations"
  compact={false}
  userPlan="pro"
  userRoles={['admin']}
/>
```

### Action Object Schema
```typescript
{
  id: string;                    // Unique identifier
  label: string;                 // Button title
  description: string;           // Subtitle text
  icon: string;                  // Emoji or icon
  variant?: 'primary' | 'success' | 'warning' | 'info' | 'danger';
  onClick?: () => void;          // Click handler
  locked?: boolean;              // Disable and show lock badge
  lockedReason?: string;         // Tooltip for locked state
  minPlan?: 'free' | 'starter' | 'pro' | 'enterprise';
  roles?: string[];              // Required user roles
  status?: 'hot' | 'new' | 'beta'; // Small dot indicator
  meta?: string[];               // Tags at bottom of card
}
```

### CSS Classes
- `.quick-actions-panel` - Main container
- `.quick-actions-panel--compact` - Compact mode modifier
- `.qa-card` - Individual action card
- `.qa-card.is-locked` - Locked/disabled state
- `.qa-card.is-shortcut` - Active keyboard shortcut highlight
- `.qa-badge` - Usage counter badge
- `.qa-usage-pill` - Per-action usage count

### Keyboard Shortcuts
- Keys `1-4` trigger first four actions
- Automatically managed by component
- Visual feedback with `.is-shortcut` class

## Modal Component

### Usage
```jsx
import Modal from '@/components/modals/Modal';

<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Modal Title"
  size="md"       // 'sm' | 'md' | 'lg' | 'xl'
  icon="🗓️"
  showClose={true}
>
  <form onSubmit={handleSubmit}>
    {/* Modal content */}
  </form>
</Modal>
```

### Modal Sizes
- `sm`: 28rem (448px)
- `md`: 42rem (672px) - default
- `lg`: 56rem (896px)
- `xl`: 72rem (1152px)

### CSS Classes
- `.modal-overlay` - Backdrop
- `.modal-content` - Modal container
- `.modal-header` - Title bar
- `.modal-title` - Heading text
- `.modal-close` - Close button
- `.modal-body` - Content area

### Form Element Styling
All form elements within `.modal-body` are automatically styled:
- `input[type="text|email|tel|date|time|number"]`
- `select`
- `textarea`
- `button[type="submit"]` - Primary action (gradient)
- `button[type="button"]` - Secondary action

### Features
- **Escape Key**: Closes modal
- **Body Scroll Lock**: Prevents background scrolling
- **Click Outside**: Closes modal (can stop propagation in content)
- **Animations**: Fade in overlay + slide in content
- **Mobile**: Sheet-style bottom alignment on small screens

## Styling Customization

### Quick Actions Theming
Override CSS variables:
```css
.quick-actions-panel {
  --color-bg-panel: #ffffff;
  --color-border-muted: #e2e8f0;
  --color-text-strong: #0f172a;
  --color-brand-blue: #3b82f6;
}
```

### Modal Theming
```css
.modal-content {
  --color-bg-panel: #ffffff;
  --color-border-muted: #e2e8f0;
  border-radius: 1.5rem; /* Custom radius */
}
```

## Responsive Breakpoints

### Quick Actions
- **Mobile** (<640px): Single column, no hover transforms
- **Tablet** (640-860px): 2-column grid
- **Desktop** (>860px): Multi-column auto-fill

### Modals
- **Mobile** (<640px): Full width, bottom-aligned sheet
- **Desktop** (>640px): Centered with max-width

## Accessibility

### Quick Actions
- ✅ Keyboard navigation (Tab, Enter, 1-4 keys)
- ✅ Focus visible styles
- ✅ ARIA labels on buttons
- ✅ Disabled state clearly indicated

### Modals
- ✅ Focus trap within modal
- ✅ Escape key to close
- ✅ Semantic heading hierarchy
- ✅ Form labels properly associated
- ✅ Title announced by screen readers

## Performance Tips

1. **Quick Actions**: Use `React.memo` on action cards if list is large
2. **Modals**: Render conditionally (don't mount hidden modals)
3. **Animations**: Reduced motion respected via CSS
4. **Images**: Use `loading="lazy"` for modal content images

## Common Patterns

### Conditional Actions
```jsx
const actions = [
  baseActions,
  isPro && proActions,
  isAdmin && adminActions
].flat().filter(Boolean);
```

### Modal Form Submission
```jsx
const [isSubmitting, setIsSubmitting] = useState(false);

const handleSubmit = async (e) => {
  e.preventDefault();
  setIsSubmitting(true);
  try {
    await onSubmit(formData);
    onClose();
  } catch (error) {
    alert(error.message);
  } finally {
    setIsSubmitting(false);
  }
};
```

### Status Badges in Modals
```jsx
<span style={{
  display:'inline-flex',
  alignItems:'center',
  gap:'0.25rem',
  padding:'0.25rem 0.625rem',
  borderRadius:'9999px',
  fontSize:'0.75rem',
  fontWeight:'600',
  background:'rgba(220,252,231,0.5)',
  border:'1px solid rgba(134,239,172,0.5)',
  color:'#15803d'
}}>
  ✓ Confirmed
</span>
```

## Troubleshooting

### Quick Actions not showing
- Check `actions` array is not empty
- Verify `userPlan` and `roles` match action requirements
- Ensure component is imported correctly

### Modal not closing
- Verify `onClose` callback is provided
- Check for event.stopPropagation() preventing clicks
- Ensure `isOpen` state is being updated

### Styling conflicts
- Import order: design tokens → components → modals → quick-actions
- Check for global CSS overrides
- Use browser DevTools to inspect computed styles

---

For more examples, see:
- `/src/app/dashboard/page.jsx` - Quick actions integration
- `/src/components/modals/AvailabilityModal.jsx` - Complex modal form
- `QUICK_ACTIONS_REDESIGN.md` - Design rationale
