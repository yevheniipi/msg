# BroadcastHub Architecture

## Overview

BroadcastHub is a multi-threaded messaging platform for B2B communication supporting User-User, Entity-User, and Entity-Entity interactions. It uses a **Spaces -> Threads -> Messages** model with navigation lenses and operational queues.

## Core Domain Model

```
Entity (organization)
  └── User (person, member of entity)

Space (top-level context container)
  ├── type: direct | entity_direct | broadcast_campaign | project | deal_review | introduction
  ├── participants: User[] | Entity[]
  ├── status: active | archived
  ├── metadata: counterparty, deal_id, stage, tags
  └── Thread[] (topics within space)
       ├── type: general | workstream | qa | decision_log | announcements | delivery
       ├── visibility: all_participants | restricted (subset)
       ├── status: active | archived
       ├── followers: User[]
       └── Message[] (linear, flat - NO nesting)
            ├── author: user_id + sent_as (user | entity)
            ├── type: external | internal_note | system
            ├── reply_to: message_id (quote only, no tree)
            └── attachments[]

Queue Item (operational layer for Entity teams)
  ├── linked to: delivery thread or Q&A thread
  ├── assignee: user_id
  ├── status: triage | open | pending | done
  ├── priority, tags, due_date
  └── bulk operations support
```

## Space Types

| Type | Scenario | Participants | Key Feature |
|------|----------|-------------|-------------|
| `direct` | User-User DM | 2 users | Simple chat |
| `entity_direct` | Entity-User or Entity-Entity | entities + users | Team can see |
| `broadcast_campaign` | 1-to-many broadcast | sender entity + recipients | Private delivery threads per recipient |
| `project` | Multi-entity collaboration | 2+ entities + teams | Workstream threads, follow/unfollow |
| `deal_review` | Investment/deal diligence | entities + advisors | Q&A categories, SME routing, clean team |
| `introduction` | Introducer links deals | introducer + parties | Container for multiple deal_review spaces |

## Navigation Architecture (Three-Panel Layout)

```
┌──────────────┬──────────────────┬─────────────────────────────┐
│  Left Panel  │  Center Panel    │  Right Panel                │
│  (Nav/Lens)  │  (List)          │  (Content + Meta)           │
├──────────────┼──────────────────┼─────────────────────────────┤
│ • Inbox      │ List of spaces   │ Thread messages             │
│ • Spaces     │ or threads       │ + participants              │
│ • Broadcasts │ matching the     │ + status/assignment         │
│ • Deals      │ selected lens    │ + visibility indicator      │
│ • Projects   │ with filters     │ + follow/unfollow           │
│ • Followed   │                  │ + internal notes            │
│ • Search     │                  │                             │
└──────────────┴──────────────────┴─────────────────────────────┘
```

## Data Flow Patterns

### Broadcast Flow
```
Entity creates Campaign -> System creates Delivery Thread per recipient
  -> Recipient sees normal message, replies privately
  -> Reply enters Entity's Reply Queue (Queue Item)
  -> Team member is assigned (manual/round-robin/balanced)
  -> Back-and-forth in delivery thread with internal notes
  -> Mark done when resolved
```

### Project Flow
```
Create Project Space -> Invite Entity teams
  -> Create workstream Threads (Venue, Video, Catering...)
  -> Each thread can have subset participants
  -> Users follow/unfollow threads they care about
  -> Archive threads on completion, archive space when project done
```

### Deal Review Flow
```
Create Deal Review Space -> Set up Q&A categories (Legal, Finance...)
  -> Assign SME/owner per category
  -> Restrict visibility (clean team rules)
  -> Q&A thread status: New -> In Review -> Answered -> Closed
  -> Introducer sees only permitted threads
```

## File Structure

```
src/
├── app/
│   ├── layout.tsx                    # Root layout with providers
│   ├── page.tsx                      # Role selection (kept for demo)
│   ├── globals.css                   # CSS variables, resets
│   └── (app)/                        # Main app routes
│       ├── layout.tsx                # Three-panel shell
│       ├── inbox/page.tsx            # Inbox with lenses
│       ├── spaces/
│       │   ├── page.tsx              # All spaces list
│       │   └── [spaceId]/
│       │       ├── page.tsx          # Space view with thread list
│       │       └── threads/[threadId]/page.tsx
│       ├── broadcasts/
│       │   ├── page.tsx              # Campaigns list
│       │   ├── new/page.tsx          # Create campaign
│       │   └── [campaignId]/page.tsx # Campaign detail + reply queue
│       ├── deals/
│       │   ├── page.tsx              # Deal spaces list
│       │   └── [dealId]/page.tsx     # Deal review with Q&A
│       ├── projects/
│       │   ├── page.tsx              # Project spaces list
│       │   └── [projectId]/page.tsx  # Project with workstreams
│       └── settings/page.tsx
├── components/
│   ├── ui/index.tsx                  # Shared UI primitives
│   ├── icons/Icons.tsx               # SVG icons
│   ├── shell/                        # App shell components
│   │   ├── AppShell.tsx              # Three-panel layout
│   │   ├── LeftNav.tsx               # Navigation lenses
│   │   ├── CenterList.tsx            # Space/thread lists
│   │   └── RightPanel.tsx            # Content area
│   ├── spaces/                       # Space-related components
│   │   ├── SpaceHeader.tsx
│   │   ├── SpaceList.tsx
│   │   └── CreateSpaceModal.tsx
│   ├── threads/                      # Thread components
│   │   ├── ThreadList.tsx
│   │   ├── ThreadView.tsx
│   │   ├── ThreadItem.tsx
│   │   └── FollowButton.tsx
│   ├── messages/                     # Message components
│   │   ├── MessageList.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── MessageComposer.tsx
│   │   ├── InternalNote.tsx
│   │   └── ReplyQuote.tsx
│   ├── broadcast/                    # Broadcast components
│   │   ├── CampaignDashboard.tsx
│   │   ├── ReplyQueue.tsx
│   │   ├── DeliveryThread.tsx
│   │   └── BulkActions.tsx
│   ├── deals/                        # Deal review components
│   │   ├── QACategories.tsx
│   │   ├── QAThread.tsx
│   │   └── DealTimeline.tsx
│   └── queue/                        # Queue/assignment components
│       ├── QueueView.tsx
│       ├── AssignmentBar.tsx
│       └── StatusDropdown.tsx
├── config/
│   ├── types.ts                      # All TypeScript types
│   ├── constants.ts                  # Enums, static config
│   └── navigation.ts                 # Nav structure
├── context/
│   ├── AuthContext.tsx                # Current user + entity
│   ├── SpaceContext.tsx               # Active space state
│   ├── QueueContext.tsx               # Queue/assignment state
│   ├── ToastContext.tsx               # Notifications
│   └── OverlayContext.tsx             # Modals
├── data/
│   ├── store.ts                      # In-memory data store
│   ├── spaces.ts                     # Space operations
│   ├── threads.ts                    # Thread operations
│   ├── messages.ts                   # Message operations
│   ├── broadcasts.ts                 # Broadcast operations
│   ├── queue.ts                      # Queue operations
│   └── seed.ts                       # Seed data for all scenarios
└── lib/
    ├── permissions.ts                # Visibility/ACL logic
    ├── assignment.ts                 # Assignment modes (manual/round-robin/balanced)
    └── filters.ts                    # Filter/search logic
```

## Key Design Decisions

1. **One-level threads only** - No nested replies. Threads are linear. Reply-to is quote-only.
2. **Space as lifecycle container** - Spaces are long-lived, archivable. They own threads.
3. **Delivery threads for broadcast** - System auto-creates one private thread per recipient.
4. **Queue Items separate from Messages** - Operational metadata (assignment, status) lives in Queue Items, not messages.
5. **Visibility at thread level** - Space participants see the space, but individual threads can restrict to subsets.
6. **Internal notes** - Messages marked as internal_note are only visible to same-entity users.
7. **Follow/unfollow** - Users control their notification surface per thread.

## State Management

All state is managed client-side with React Context + in-memory store (no backend). The store (`data/store.ts`) holds all entities, users, spaces, threads, messages, and queue items. Operations in `data/*.ts` mutate the store and trigger re-renders via context.
