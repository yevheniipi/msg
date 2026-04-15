// ============================================================
// Filtering, searching, and sorting utilities
// ============================================================

import { store } from '@/data/store';
import type { Space, InboxFilter, Message } from '@/config/types';

/**
 * Filter spaces based on InboxFilter criteria.
 */
export function filterSpaces(spaces: Space[], filter: InboxFilter): Space[] {
  let result = spaces;

  // Filter by space type based on lens
  if (filter.lens === 'broadcasts') {
    result = result.filter((s) => s.type === 'broadcast_campaign');
  } else if (filter.lens === 'deals') {
    result = result.filter((s) => s.type === 'deal_review');
  } else if (filter.lens === 'projects') {
    result = result.filter((s) => s.type === 'project');
  } else if (filter.lens === 'spaces') {
    // All space types
  }

  if (filter.spaceType) {
    result = result.filter((s) => s.type === filter.spaceType);
  }

  if (filter.counterpartyEntityId) {
    result = result.filter(
      (s) => s.metadata.counterpartyEntityId === filter.counterpartyEntityId,
    );
  }

  if (filter.stage) {
    result = result.filter((s) => s.metadata.stage === filter.stage);
  }

  if (filter.tags && filter.tags.length > 0) {
    result = result.filter((s) =>
      filter.tags!.some((tag) => s.metadata.tags?.includes(tag)),
    );
  }

  // For inbox lens with assignment filter, filter spaces that have relevant queue items
  if (filter.lens === 'inbox' && filter.assignedTo) {
    const currentUserId = store.currentUserId;

    if (filter.assignedTo === 'me') {
      const mySpaceIds = new Set(
        store.queueItems
          .filter((qi) => qi.assigneeUserId === currentUserId)
          .map((qi) => qi.linkedSpaceId),
      );
      result = result.filter((s) => mySpaceIds.has(s.id));
    } else if (filter.assignedTo === 'unassigned') {
      const unassignedSpaceIds = new Set(
        store.queueItems
          .filter((qi) => !qi.assigneeUserId)
          .map((qi) => qi.linkedSpaceId),
      );
      result = result.filter((s) => unassignedSpaceIds.has(s.id));
    }
  }

  if (filter.status) {
    const spaceIdsWithStatus = new Set(
      store.queueItems
        .filter((qi) => qi.status === filter.status)
        .map((qi) => qi.linkedSpaceId),
    );
    result = result.filter((s) => spaceIdsWithStatus.has(s.id));
  }

  return result;
}

/**
 * Simple text search across all messages. Returns matching messages.
 */
export function searchMessages(query: string): Message[] {
  if (!query.trim()) return [];

  const lower = query.toLowerCase();
  return store.messages.filter((m) =>
    m.body.toLowerCase().includes(lower),
  );
}

/**
 * Sort items by lastActivityAt descending (most recent first).
 * Works with any object that has a lastActivityAt string field.
 */
export function sortByActivity<T extends { lastActivityAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime(),
  );
}
