// ============================================================
// Assignment logic — round-robin, balanced, operator lookup
// ============================================================

import { store } from '@/data/store';
import type { QueueItem } from '@/config/types';

/**
 * Get all operators (role = 'operator') for an entity.
 */
export function getOperators(entityId: string): string[] {
  return store.memberships
    .filter((m) => m.entityId === entityId && m.role === 'operator')
    .map((m) => m.userId);
}

/**
 * Distribute items evenly across entity operators in round-robin order.
 * Mutates the items in the store directly.
 */
export function assignRoundRobin(entityId: string, items: QueueItem[]): QueueItem[] {
  const operators = getOperators(entityId);
  if (operators.length === 0) return items;

  const now = new Date().toISOString();

  items.forEach((item, index) => {
    const operatorId = operators[index % operators.length];
    item.assigneeUserId = operatorId;
    item.updatedAt = now;
  });

  return items;
}

/**
 * Assign items to the least-loaded operator (fewest current open/pending items).
 * Mutates the items in the store directly.
 */
export function assignBalanced(entityId: string, items: QueueItem[]): QueueItem[] {
  const operators = getOperators(entityId);
  if (operators.length === 0) return items;

  const now = new Date().toISOString();

  // Count current load per operator (open + pending items)
  const loadMap = new Map<string, number>();
  for (const op of operators) {
    const count = store.queueItems.filter(
      (qi) =>
        qi.entityId === entityId &&
        qi.assigneeUserId === op &&
        (qi.status === 'open' || qi.status === 'pending'),
    ).length;
    loadMap.set(op, count);
  }

  for (const item of items) {
    // Find operator with lowest load
    let minLoad = Infinity;
    let minOperator = operators[0];

    for (const op of operators) {
      const load = loadMap.get(op) ?? 0;
      if (load < minLoad) {
        minLoad = load;
        minOperator = op;
      }
    }

    item.assigneeUserId = minOperator;
    item.updatedAt = now;

    // Increment the load for the assigned operator
    loadMap.set(minOperator, (loadMap.get(minOperator) ?? 0) + 1);
  }

  return items;
}
