// ============================================================
// Thread operations — CRUD + follow/unfollow + visibility
// ============================================================

import { store, genId } from './store';
import type { Thread, ThreadType, ThreadStatus, ThreadVisibility } from '@/config/types';

interface ThreadFilters {
  type?: ThreadType;
  status?: ThreadStatus;
  visibility?: ThreadVisibility;
  qaCategory?: string;
  qaStatus?: string;
}

export function getThreads(spaceId: string, filters?: ThreadFilters): Thread[] {
  let result = store.threads.filter((t) => t.spaceId === spaceId);

  if (filters?.type) {
    result = result.filter((t) => t.type === filters.type);
  }
  if (filters?.status) {
    result = result.filter((t) => t.status === filters.status);
  }
  if (filters?.visibility) {
    result = result.filter((t) => t.visibility === filters.visibility);
  }
  if (filters?.qaCategory) {
    result = result.filter((t) => t.qaCategory === filters.qaCategory);
  }
  if (filters?.qaStatus) {
    result = result.filter((t) => t.qaStatus === filters.qaStatus);
  }

  return result;
}

export function getThread(id: string): Thread | undefined {
  return store.threads.find((t) => t.id === id);
}

export function createThread(data: Omit<Thread, 'id' | 'createdAt' | 'lastActivityAt'>): Thread {
  const now = new Date().toISOString();
  const thread: Thread = {
    ...data,
    id: genId('thread'),
    createdAt: now,
    lastActivityAt: now,
  };
  store.threads.push(thread);
  return thread;
}

export function archiveThread(id: string): Thread | undefined {
  const thread = store.threads.find((t) => t.id === id);
  if (thread) {
    thread.status = 'archived';
  }
  return thread;
}

export function followThread(threadId: string, userId: string): void {
  const thread = store.threads.find((t) => t.id === threadId);
  if (thread && !thread.followerUserIds.includes(userId)) {
    thread.followerUserIds.push(userId);
  }
}

export function unfollowThread(threadId: string, userId: string): void {
  const thread = store.threads.find((t) => t.id === threadId);
  if (thread) {
    thread.followerUserIds = thread.followerUserIds.filter((id) => id !== userId);
  }
}

export function isFollowing(threadId: string, userId: string): boolean {
  const thread = store.threads.find((t) => t.id === threadId);
  return thread ? thread.followerUserIds.includes(userId) : false;
}

export function getFollowedThreads(userId: string): Thread[] {
  return store.threads.filter((t) => t.followerUserIds.includes(userId));
}

export function canAccessThread(threadId: string, userId: string, entityId: string): boolean {
  const thread = store.threads.find((t) => t.id === threadId);
  if (!thread) return false;

  // All participants can see unrestricted threads
  if (thread.visibility === 'all_participants') return true;

  // For restricted threads, check if the user's entity is in the allowed list
  if (thread.allowedEntityIds && thread.allowedEntityIds.includes(entityId)) {
    return true;
  }

  // Check if user has a membership with allowed groups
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
