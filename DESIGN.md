# MeetSphere Design System

## Intent

MeetSphere is a playful-premium conversation product used in mixed lighting on phones and laptops. Electric light mode makes the first impression; midnight mode is a complete equivalent rather than an inverted afterthought.

Tinted white and charcoal establish trust. Cobalt drives primary action, acid lime signals mutual fit, coral adds social warmth, violet owns guided practice, and sun yellow marks temporary attention. Strong colour appears in purposeful blocks and signals, never as gradient text, glow, glass, or permanent background animation.

## Colour Tokens

All foundational colours are CSS variables expressed in OKLCH. Components use semantic roles instead of raw Tailwind palette colours. Foreground tokens must be used with their matching backgrounds so every pair meets WCAG 2.2 AA.

### Light

- `canvas`: `oklch(0.975 0.012 235)`
- `ink`: `oklch(0.195 0.032 262)`
- `surface`: `oklch(0.995 0.006 235)`
- `cobalt`: `oklch(0.540 0.235 262)`
- `acid-lime`: `oklch(0.860 0.190 132)`
- `coral`: `oklch(0.690 0.190 28)`
- `violet`: `oklch(0.620 0.200 305)`
- `sun-yellow`: `oklch(0.860 0.170 90)`
- `signal-red`: `oklch(0.580 0.210 25)`

### Dark

- `canvas`: `oklch(0.150 0.025 270)`
- `ink`: `oklch(0.950 0.012 230)`
- `surface`: `oklch(0.200 0.030 270)`
- `cobalt`: `oklch(0.680 0.190 257)`
- `acid-lime`: `oklch(0.820 0.170 132)`
- `coral`: `oklch(0.740 0.160 28)`
- `violet`: `oklch(0.720 0.170 305)`
- `sun-yellow`: `oklch(0.800 0.150 90)`
- `signal-red`: `oklch(0.680 0.180 25)`

## Typography

- Display family: `Space Grotesk Variable`, used for the wordmark, route titles, and milestones.
- Interface family: `Inter`, `Segoe UI Variable`, `Segoe UI`, system-ui, sans-serif.
- Timer family: `Geist Mono`, `Cascadia Mono`, `Consolas`, monospace.
- Body: 14px on dense product surfaces, 16px for prose and forms.
- Page title: 32px desktop, 26px mobile, 700 weight.
- Section title: 18px, 650 weight.
- Labels: 13px to 14px, 600 weight.
- Use fixed sizes only. Letter spacing is zero. Prose line length is capped at 70ch.

## Layout

- Desktop: fixed 72px global icon rail, optional 320px to 360px contextual pane, and one flexible workspace.
- Tablet: 68px icon rail with route content using the remaining viewport.
- Mobile: compact route header, 68px bottom navigation, and one visible workspace pane at a time.
- The application shell is `100dvh`; the rail is fixed and working panes scroll independently.
- Messages, Discover, and Connections use contextual panes. Profile, Notifications, Settings, Admin, legal, and suspension screens use a wider single workspace.
- Discovery keeps filters and search in context, uses one featured learner plus compact rows, and opens profiles without losing search state.
- Messaging is an inbox-plus-conversation workspace. Active mobile conversations hide global navigation and reserve safe-area space for the composer.

## Shape, Border, And Elevation

- Base radius: 8px. Small controls may use 5px to 6px. Avatars remain circular.
- Use 1px neutral separators on working surfaces. Crisp outlines are reserved for the logo, selected micro-controls, and milestone feedback.
- Menus, popovers, dialogs, and lifted active media may use soft elevation.
- Never nest cards. Prefer full-width bands, lists, timelines, and split panes.
- Do not use coloured side stripes, gradient text, glass cards, ornamental blobs, or full-page gradients.
- Capsules are reserved for languages, filters, statuses, and segmented controls.

## Component Rules

- Buttons use semantic cobalt, lime, coral, violet, warning, and destructive tones. Icon buttons use Lucide, stable hit areas, accessible names, and tooltips where needed.
- Forms use persistent labels, field errors, descriptions only when useful, and predictable focus order.
- Match signals explain language, timezone, goals, and proficiency overlap. They never invent a compatibility percentage.
- Loading uses layout-matched skeletons. Empty states point to the next useful action. Errors preserve filters and provide retry.
- Member imagery uses real avatars with patterned initials fallbacks.
- Settings, legal, safety, and moderation use the same typography and controls with lower saturation and restrained motion.

## Navigation

Primary destinations are Messages, Discover, Connections, Notifications, and Profile. Desktop and tablet use a midnight icon rail with a travelling indicator and tooltips; mobile uses icon plus short-label bottom navigation. Settings and Admin live at the bottom of the rail and in account controls.

## Motion

- Press feedback: 90ms to scale `0.97`.
- Hover and selection: 160ms. Panels, filters, sheets, and menus: 220ms.
- Route content: 280ms opacity plus 8px vertical movement.
- Standard easing: `cubic-bezier(0.16, 1, 0.3, 1)`.
- Animate transform, opacity, colour, clipping, and SVG stroke progress only.
- Milestone bursts use 8 to 12 geometric pieces and finish within 650ms.
- Under reduced motion, remove route movement, stagger, tilt, bursts, and progress animation while retaining instant state feedback.
- No sound, cursor trails, elastic bouncing, continuous particles, or permanent background animation.

## Graphic Identity

- The conversation portal mark is formed by two intersecting speech shapes.
- Stamps, language arrows, fallback patterns, and geometric celebration pieces share crisp outlines and the semantic palette.
- Authentication uses one compressed privacy-safe conversation photograph with graphic stamps. Real member avatars remain the primary imagery inside the product.
- Haptics are optional, off by default, stored per device, and used only after explicit milestones.

## Responsive And Accessibility Rules

- Minimum interactive target is 44px on touch screens.
- No horizontal page overflow at 320px width.
- Text wraps without clipping at 200% zoom and supports translated-copy expansion.
- Desktop hover behavior has keyboard and touch equivalents.
- State is never communicated through hue alone.
- Every foreground/background pair must meet WCAG 2.2 AA.
