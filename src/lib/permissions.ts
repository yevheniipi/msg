// ============================================================
// Permissions — visibility checks for spaces, threads, messages
// ============================================================

import { store } from '@/data/store';
import type { Space, Thread, Message } from '@/config/types';

/**
 * Check if a user (via their entity) can view a space.
 * A user can view a space if their entity or their user id is in the participant list.
 */
export function canViewSpace(userId: string, entityId: string, space: Space): boolean {
  return space.participantIds.some(
    (p) =>
      (p.type === 'entity' && p.id === entityId) ||
      (p.type === 'user' && p.id === userId),
  );
}

/**
 * Check if a user can view a thread within a space.
 * - First, the user must be able to see the space.
 * - For all_participants visibility, any space participant can see.
 * - For restricted visibility, the user's entity must be in allowedEntityIds
 *   or the user's membership groups must overlap with allowedGroups.
 */
export function canViewThread(userId: string, entityId: string, thread: Thread, space: Space): boolean {
  if (!canViewSpace(userId, entityId, space)) return false;

  if (thread.visibility === 'all_participants') return true;

  // Restricted: check entity allowlist
  if (thread.allowedEntityIds?.includes(entityId)) return true;

  // Check group-based access
  if (thread.allowedGroups && thread.allowedGroups.length > 0) {
    const membership = store.memberships.find(
      (m) => m.userId === userId && m.entityId === entityId,
    );
    if (membership) {
      return thread.allowedGroups.some((g) => membership.groups.includes(g));
    }
  }

  return false;
}

/**
 * Check if an internal_note message is visible to a viewer from a given entity.
 * Internal notes are only visible to users belonging to the same entity as the author.
 */
export function isInternalNoteVisible(message: Message, viewerEntityId: string): boolean {
  if (message.type !== 'internal_note') return true;

  // If sent as entity, compare directly
  if (message.sentAsType === 'entity') {
    return message.sentAsId === viewerEntityId;
  }

  // If sent as user, check if the author belongs to the viewer's entity
  const authorMembership = store.memberships.find(
    (m) => m.userId === message.authorUserId && m.entityId === viewerEntityId,
  );
  return !!authorMembership;
}

/**
 * Get a human-readable visibility label for a thread.
 */
export function getVisibilityLabel(thread: Thread): 'Shared' | 'Internal' | 'Restricted' {
  if (thread.visibility === 'all_participants') return 'Shared';

  if (thread.allowedEntityIds && thread.allowedEntityIds.length === 1) {
    return 'Internal';
  }

  return 'Restricted';
}
