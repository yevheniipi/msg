// ============================================================
// Constants — Enum-like objects for all domain types
// ============================================================

export const SPACE_TYPE = {
  DIRECT: 'direct',
  ENTITY_DIRECT: 'entity_direct',
  BROADCAST_CAMPAIGN: 'broadcast_campaign',
  PROJECT: 'project',
  DEAL_REVIEW: 'deal_review',
  INTRODUCTION: 'introduction',
} as const;

export const THREAD_TYPE = {
  GENERAL: 'general',
  WORKSTREAM: 'workstream',
  QA: 'qa',
  DECISION_LOG: 'decision_log',
  ANNOUNCEMENTS: 'announcements',
  DELIVERY: 'delivery',
} as const;

export const QUEUE_STATUS = {
  TRIAGE: 'triage',
  OPEN: 'open',
  PENDING: 'pending',
  DONE: 'done',
} as const;

export const MESSAGE_TYPE = {
  EXTERNAL: 'external',
  INTERNAL_NOTE: 'internal_note',
  SYSTEM: 'system',
} as const;

export const SPACE_STATUS = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
} as const;

export const THREAD_VISIBILITY = {
  ALL_PARTICIPANTS: 'all_participants',
  RESTRICTED: 'restricted',
} as const;

export const THREAD_STATUS = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
} as const;

export const ASSIGNMENT_MODE = {
  MANUAL: 'manual',
  ROUND_ROBIN: 'round_robin',
  BALANCED: 'balanced',
} as const;
