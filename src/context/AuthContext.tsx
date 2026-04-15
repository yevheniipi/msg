'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Entity, User, Membership, Role } from '@/config/types';
import { getStore, store } from '@/data/store';
import { seedStore } from '@/data/seed';

const ROLE_MAPPING: Record<Role, { userId: string; entityId: string }> = {
  admin:       { userId: 'user-jane',  entityId: 'ent-acme' },
  manager:     { userId: 'user-david', entityId: 'ent-acme' },
  operator:    { userId: 'user-alex',  entityId: 'ent-acme' },
  prospect:    { userId: 'user-john',  entityId: 'ent-acme' },
  investor:    { userId: 'user-sarah', entityId: 'ent-meridian' },
  participant: { userId: 'user-lisa',  entityId: 'ent-eventco' },
};

const DEFAULT_PAGE: Record<Role, string> = {
  admin: '/inbox',
  manager: '/inbox',
  operator: '/inbox',
  prospect: '/opportunities',
  investor: '/inbox',
  participant: '/projects',
};

interface AuthContextType {
  currentUser: User | null;
  currentEntity: Entity | null;
  currentMembership: Membership | null;
  currentRole: Role | null;
  allEntities: Entity[];
  allUsers: User[];
  setRole: (role: Role) => void;
  switchUser: (userId: string) => void;
  switchEntity: (entityId: string) => void;
  getUserById: (id: string) => User | undefined;
  getEntityById: (id: string) => Entity | undefined;
  getMembersOfEntity: (entityId: string) => User[];
  storeVersion: number;
  refreshStore: () => void;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  currentEntity: null,
  currentMembership: null,
  currentRole: null,
  allEntities: [],
  allUsers: [],
  setRole: () => {},
  switchUser: () => {},
  switchEntity: () => {},
  getUserById: () => undefined,
  getEntityById: () => undefined,
  getMembersOfEntity: () => [],
  storeVersion: 0,
  refreshStore: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export { ROLE_MAPPING, DEFAULT_PAGE };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [storeVersion, setStoreVersion] = useState(0);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      // Only seed if store is empty (role selector may have already seeded)
      if (store.entities.length === 0) {
        seedStore();
      }
      setInitialized(true);
    }
  }, [initialized]);

  const refreshStore = useCallback(() => {
    setStoreVersion(v => v + 1);
  }, []);

  const store = getStore();

  const currentUser = store.users.find(u => u.id === store.currentUserId) || null;
  const currentEntity = store.entities.find(e => e.id === store.currentEntityId) || null;
  const currentRole = (store.currentRole || null) as Role | null;
  const currentMembership = store.memberships.find(
    m => m.userId === store.currentUserId && m.entityId === store.currentEntityId
  ) || null;

  const setRole = useCallback((role: Role) => {
    const mapping = ROLE_MAPPING[role];
    store.currentUserId = mapping.userId;
    store.currentEntityId = mapping.entityId;
    store.currentRole = role;
    refreshStore();
  }, [store, refreshStore]);

  const switchUser = useCallback((userId: string) => {
    store.currentUserId = userId;
    refreshStore();
  }, [store, refreshStore]);

  const switchEntity = useCallback((entityId: string) => {
    store.currentEntityId = entityId;
    refreshStore();
  }, [store, refreshStore]);

  const getUserById = useCallback((id: string) => store.users.find(u => u.id === id), [store]);
  const getEntityById = useCallback((id: string) => store.entities.find(e => e.id === id), [store]);
  const getMembersOfEntity = useCallback((entityId: string) => {
    const memberIds = store.memberships.filter(m => m.entityId === entityId).map(m => m.userId);
    return store.users.filter(u => memberIds.includes(u.id));
  }, [store]);

  if (!initialized) return null;

  return (
    <AuthContext.Provider value={{
      currentUser, currentEntity, currentMembership, currentRole,
      allEntities: store.entities, allUsers: store.users,
      setRole, switchUser, switchEntity, getUserById, getEntityById, getMembersOfEntity,
      storeVersion, refreshStore,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
