// ============================================================
// In-memory singleton store — single source of truth
// ============================================================

import type {
  Entity,
  User,
  Membership,
  Space,
  Thread,
  Message,
  BroadcastCampaign,
  BroadcastDelivery,
  QueueItem,
} from '@/config/types';

export interface AppStore {
  entities: Entity[];
  users: User[];
  memberships: Membership[];
  spaces: Space[];
  threads: Thread[];
  messages: Message[];
  campaigns: BroadcastCampaign[];
  deliveries: BroadcastDelivery[];
  queueItems: QueueItem[];
  // Current session
  currentUserId: string;
  currentEntityId: string;
  currentRole: string;
}

function createEmptyStore(): AppStore {
  return {
    entities: [],
    users: [],
    memberships: [],
    spaces: [],
    threads: [],
    messages: [],
    campaigns: [],
    deliveries: [],
    queueItems: [],
    currentUserId: '',
    currentEntityId: '',
    currentRole: '',
  };
}

export const store: AppStore = createEmptyStore();

export function getStore(): AppStore {
  return store;
}

let idCounter = 1000;

export function genId(prefix = 'id'): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function resetStore(): void {
  Object.assign(store, createEmptyStore());
  idCounter = 1000;
}
