// ============================================================
// Queue operations — assignment, status, filtering, stats
// ============================================================

import { store } from './store';
import type { QueueItem, QueueStatus } from '@/config/types';

interface QueueFilters {
  status?: QueueStatus;
  assigneeUserId?: string | null; // null = unassigned
  type?: QueueItem['type'];
}

export function getQueueItems(entityId: string, filters?: QueueFilters): QueueItem[] {
  let result = store.queueItems.filter((qi) => qi.entityId === entityId);

  if (filters?.status) {
    result = result.filter((qi) => qi.status === filters.status);
  }
  if (filters?.assigneeUserId !== undefined) {
    if (filters.assigneeUserId === null) {
      result = result.filter((qi) => !qi.assigneeUserId);
    } else {
      result = result.filter((qi) => qi.assigneeUserId === filters.assigneeUserId);
    }
  }
  if (filters?.type) {
    result = result.filter((qi) => qi.type === filters.type);
  }

  return result;
}

export function assignItem(itemId: string, userId: string): QueueItem | undefined {
  const item = store.queueItems.find((qi) => qi.id === itemId);
  if (item) {
    item.assigneeUserId = userId;
    item.updatedAt = new Date().toISOString();
  }
  return item;
}

export function bulkAssign(itemIds: string[], userId: string): QueueItem[] {
  const now = new Date().toISOString();
  const updated: QueueItem[] = [];

  for (const id of itemIds) {
    const item = store.queueItems.find((qi) => qi.id === id);
    if (item) {
      item.assigneeUserId = userId;
      item.updatedAt = now;
      updated.push(item);
    }
  }

  return updated;
}

export function updateItemStatus(itemId: string, status: QueueStatus): QueueItem | undefined {
  const item = store.queueItems.find((qi) => qi.id === itemId);
  if (item) {
    item.status = status;
    item.updatedAt = new Date().toISOString();
  }
  return item;
}

export function bulkUpdateStatus(itemIds: string[], status: QueueStatus): QueueItem[] {
  const now = new Date().toISOString();
  const updated: QueueItem[] = [];

  for (const id of itemIds) {
    const item = store.queueItems.find((qi) => qi.id === id);
    if (item) {
      item.status = status;
      item.updatedAt = now;
      updated.push(item);
    }
  }

  return updated;
}

export interface QueueStats {
  triage: number;
  open: number;
  pending: number;
  done: number;
  total: number;
  unassigned: number;
}

export function getQueueStats(entityId: string): QueueStats {
  const items = store.queueItems.filter((qi) => qi.entityId === entityId);

  return {
    triage: items.filter((qi) => qi.status === 'triage').length,
    open: items.filter((qi) => qi.status === 'open').length,
    pending: items.filter((qi) => qi.status === 'pending').length,
    done: items.filter((qi) => qi.status === 'done').length,
    total: items.length,
    unassigned: items.filter((qi) => !qi.assigneeUserId).length,
  };
}
