// ============================================================
// Message operations — send, retrieve, visibility filtering
// ============================================================

import { store, genId } from './store';
import type { Message, MessageType } from '@/config/types';

export function getMessages(threadId: string): Message[] {
  return store.messages
    .filter((m) => m.threadId === threadId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function sendMessage(data: Omit<Message, 'id' | 'createdAt'>): Message {
  const now = new Date().toISOString();
  const message: Message = {
    ...data,
    id: genId('msg'),
    createdAt: now,
  };
  store.messages.push(message);

  // Update thread lastActivityAt
  const thread = store.threads.find((t) => t.id === data.threadId);
  if (thread) {
    thread.lastActivityAt = now;
  }

  return message;
}

export function getVisibleMessages(threadId: string, userId: string, entityId: string): Message[] {
  const all = getMessages(threadId);

  return all.filter((m) => {
    // External and system messages are always visible
    if (m.type !== 'internal_note') return true;

    // Internal notes are only visible to users of the same entity
    // Determine the author's entity from the sentAsId (if sent as entity) or membership
    if (m.sentAsType === 'entity') {
      return m.sentAsId === entityId;
    }

    // If sent as user, check the author's entity membership
    const authorMembership = store.memberships.find(
      (mem) => mem.userId === m.authorUserId && mem.entityId === entityId,
    );
    return !!authorMembership;
  });
}
