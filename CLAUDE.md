# BroadcastHub

Multi-threaded B2B messaging platform with Spaces, Threads, Messages, and Queue management.

## Required Reading (ALWAYS read before any code change)

@ARCHITECTURE.md — Full system architecture, data model, file structure, design decisions
@BEST_PRACTICES.md — Coding patterns, styling conventions, CSS variables, component structure

## Project Overview

- **Framework**: Next.js 16 (App Router), TypeScript, React 19
- **Styling**: Inline styles with CSS custom properties (no Tailwind, no CSS modules)
- **State**: React Context + in-memory store (no backend)
- **Font**: DM Sans from Google Fonts

## Key Commands

```bash
npm run dev    # Start dev server (port 3000)
npm run build  # Production build
npm run lint   # ESLint
```

## Commit Discipline

- Commit after each completed feature area
- Commit message format: `feat(area): description` or `fix(area): description`
- Always verify `npm run build` passes before committing
- Read ARCHITECTURE.md before making structural changes

## Core Concepts

1. **Space** = top-level container (broadcast, project, deal, direct)
2. **Thread** = topic within space (always linear, one level)
3. **Message** = content unit (external, internal note, system)
4. **Queue Item** = operational metadata (assignment, status) for entity teams

## Three Scenarios

1. **Broadcast**: Entity sends 1 message -> system creates private delivery threads per recipient -> replies enter managed queue
2. **Project**: Multi-entity collaboration with workstream threads, follow/unfollow, archive
3. **Deal Review**: Q&A categories, SME routing, visibility restrictions (clean team), stage tracking
