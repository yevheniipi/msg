# Code Best Practices & Patterns

## General Principles

- **Inline styles** for all React components (no CSS modules, no Tailwind)
- **CSS variables** from globals.css for all colors (--a, --al, --t2, --bg, etc.)
- **'use client'** directive on all page and component files (fully client-side app)
- **Compact UI** — font sizes 7-18px, tight spacing matching original design
- **DM Sans** font family throughout

## Component Patterns

### File Organization
- One component per file, co-located with related components
- Shared UI primitives in `src/components/ui/index.tsx`
- Domain-specific components in `src/components/{domain}/`
- Each component is self-contained with inline styles

### Component Structure
```tsx
'use client';

import React, { useState } from 'react';
// 1. External imports
// 2. Internal imports (types, context, data)
// 3. Sibling component imports

interface Props {
  // Explicit prop types, no `any`
}

export function ComponentName({ prop1, prop2 }: Props) {
  // 1. Hooks (state, context, router)
  // 2. Derived values
  // 3. Handlers
  // 4. Render
  return <div>...</div>;
}
```

### Styling Pattern
```tsx
// Use inline styles with CSS variables
<div style={{
  background: 'var(--w)',
  border: '1px solid var(--b2)',
  borderRadius: 8,
  padding: '8px 12px',
  fontSize: 11,
  color: 'var(--t2)',
}}>
```

### State Management
- **React Context** for global state (auth, active space, queue)
- **useState** for local component state
- **In-memory store** (`data/store.ts`) as single source of truth
- Context providers wrap the app shell, not individual pages
- Operations (create, update, delete) go through `data/*.ts` functions that mutate store + trigger re-render

### Data Flow
```
User Action -> Component Handler -> data/*.ts operation -> Store mutation -> Context update -> Re-render
```

### Navigation
- **Next.js App Router** with `useRouter()` for programmatic navigation
- **usePathname()** for active state detection
- All routes under `(app)/` group for the main three-panel layout

## Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Components | PascalCase | `SpaceHeader.tsx` |
| Files | PascalCase for components, camelCase for utils | `store.ts`, `SpaceList.tsx` |
| CSS variables | Short prefix | `--a` (accent), `--t2` (text secondary) |
| Types/Interfaces | PascalCase | `Space`, `Thread`, `Message` |
| Enums | UPPER_SNAKE in const objects | `SPACE_TYPE.PROJECT` |
| Event handlers | handle* or on* | `handleSend`, `onFollow` |
| Context hooks | use* | `useAuth`, `useSpace` |

## Key CSS Variables

```css
--a: #2e75b6;     /* Primary blue */
--al: #e6f1fb;    /* Light blue bg */
--tl: #1a6b8a;    /* Teal */
--bg: #f5f5f3;    /* Page background */
--w: #fff;        /* White */
--b: rgba(0,0,0,.08);   /* Light border */
--b2: rgba(0,0,0,.12);  /* Border */
--t2: #6b6b6b;    /* Text secondary */
--t3: #9e9e9e;    /* Text tertiary */
--g: #1d9e75;     /* Green/success */
--gl: #e1f5ee;    /* Green light bg */
--r: #e24b4a;     /* Red/danger */
--rl: #fcebeb;    /* Red light bg */
--am: #ba7517;    /* Amber/warning */
--aml: #faeeda;   /* Amber light bg */
--p: #7f77dd;     /* Purple */
--pl: #eeedfe;    /* Purple light bg */
--co: #d85a30;    /* Coral */
--cl: #faece7;    /* Coral light bg */
--br: #1a3a4a;    /* Brand dark */
```

## Avatar Color System

6 color slots (c1-c6) used for entity/user avatars:
- c1: blue (#e6f1fb / #0c447c)
- c2: green (#e1f5ee / #085041)
- c3: purple (#eeedfe / #3c3489)
- c4: coral (#faece7 / #712b13)
- c5: amber (#faeeda / #633806)
- c6: pink (#fbeaf0 / #72243e)

## Pill Variants

Used for status indicators throughout:
- `success` — green (sent, resolved, online)
- `pending` — amber (waiting, in progress)
- `active` — blue (active, open)
- `danger` — red (urgent, unread)
- `purple` — purple (project, entity)
- `coral` — coral (broadcast, deal)
- `archived` — gray (archived, done)

## Error Handling

- No error boundaries needed (client-only prototype)
- Toast notifications for user actions (success/failure)
- Overlay with spinner -> success for async-like flows

## Performance

- Virtualization not needed (prototype scale)
- Keep component trees shallow
- Memoize expensive list renders with useMemo if lists exceed 50 items
