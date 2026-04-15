// ============================================================
// Space operations — CRUD + participant management
// ============================================================

import { store, genId } from './store';
import type { Space, SpaceType, SpaceStatus, SpaceParticipant } from '@/config/types';

interface SpaceFilters {
  type?: SpaceType;
  status?: SpaceStatus;
  participantId?: string; // entity or user id
}

export function getSpaces(filters?: SpaceFilters): Space[] {
  let result = store.spaces;

  if (filters?.type) {
    result = result.filter((s) => s.type === filters.type);
  }
  if (filters?.status) {
    result = result.filter((s) => s.status === filters.status);
  }
  if (filters?.participantId) {
    result = result.filter((s) =>
      s.participantIds.some((p) => p.id === filters.participantId),
    );
  }

  return result;
}

export function getSpace(id: string): Space | undefined {
  return store.spaces.find((s) => s.id === id);
}

export function createSpace(data: Omit<Space, 'id' | 'createdAt'>): Space {
  const space: Space = {
    ...data,
    id: genId('space'),
    createdAt: new Date().toISOString(),
  };
  store.spaces.push(space);
  return space;
}

export function archiveSpace(id: string): Space | undefined {
  const space = store.spaces.find((s) => s.id === id);
  if (space) {
    space.status = 'archived';
    space.archivedAt = new Date().toISOString();
  }
  return space;
}

export function addParticipant(spaceId: string, participant: SpaceParticipant): Space | undefined {
  const space = store.spaces.find((s) => s.id === spaceId);
  if (space) {
    const exists = space.participantIds.some(
      (p) => p.id === participant.id && p.type === participant.type,
    );
    if (!exists) {
      space.participantIds.push(participant);
    }
  }
  return space;
}

export interface ResolvedParticipant {
  type: 'user' | 'entity';
  id: string;
  role: string;
  joinedAt: string;
  name: string;
  initials: string;
  avatarColor: number;
}

export function getSpaceParticipants(spaceId: string): ResolvedParticipant[] {
  const space = store.spaces.find((s) => s.id === spaceId);
  if (!space) return [];

  return space.participantIds.map((p) => {
    if (p.type === 'entity') {
      const entity = store.entities.find((e) => e.id === p.id);
      return {
        type: p.type,
        id: p.id,
        role: p.role,
        joinedAt: p.joinedAt,
        name: entity?.name ?? 'Unknown Entity',
        initials: entity?.initials ?? '??',
        avatarColor: entity?.avatarColor ?? 1,
      };
    }
    const user = store.users.find((u) => u.id === p.id);
    return {
      type: p.type,
      id: p.id,
      role: p.role,
      joinedAt: p.joinedAt,
      name: user?.name ?? 'Unknown User',
      initials: user?.initials ?? '??',
      avatarColor: user?.avatarColor ?? 1,
    };
  });
}
