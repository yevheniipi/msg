# Agent Instructions

Before writing any code, ALWAYS read:
- ARCHITECTURE.md — for file structure, data model, and design decisions
- BEST_PRACTICES.md — for coding patterns, styling, and conventions

## Key Rules

1. All components use `'use client'` directive
2. All styling is inline using CSS variables from globals.css
3. State lives in React Context + in-memory store (src/data/store.ts)
4. Threads are ALWAYS linear (one level, no nesting)
5. Messages have `author (user)` + `sent_as (user|entity)` dual identity
6. Internal notes are only visible to same-entity users
7. Follow/unfollow is per-thread, not per-space
8. Queue Items are separate from Messages (operational metadata)
9. Use existing UI primitives from `src/components/ui/index.tsx`
10. Font sizes: 7-18px range, compact spacing

## Import Conventions

```tsx
// Types
import { Space, Thread, Message, QueueItem } from '@/config/types';
// Store operations
import { createSpace, getSpaces } from '@/data/spaces';
// Context
import { useAuth } from '@/context/AuthContext';
// UI
import { Button, Card, Pill, Table, Avatar } from '@/components/ui/index';
```
