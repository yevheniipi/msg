'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Entity, User, Membership } from '@/config/types';
import { getStore } from '@/data/store';
import { seedStore } from '@/data/seed';

interface AuthContextType {
  currentUser: User | null;
  currentEntity: Entity | null;
  currentMembership: Membership | null;
  allEntities: Entity[];
  allUsers: User[];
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
  allEntities: [],
  allUsers: [],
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [storeVersion, setStoreVersion] = useState(0);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      seedStore();
      setInitialized(true);
    }
  }, [initialized]);

  const refreshStore = useCallback(() => {
    setStoreVersion(v => v + 1);
  }, []);

  const store = getStore();

  const currentUser = store.users.find(u => u.id === store.currentUserId) || null;
  const currentEntity = store.entities.find(e => e.id === store.currentEntityId) || null;
  const currentMembership = store.memberships.find(
    m => m.userId === store.currentUserId && m.entityId === store.currentEntityId
  ) || null;

  const switchUser = useCallback((userId: string) => {
    store.currentUserId = userId;
    refreshStore();
  }, [store, refreshStore]);

  const switchEntity = useCallback((entityId: string) => {
    store.currentEntityId = entityId;
    refreshStore();
  }, [store, refreshStore]);

  const getUserById = useCallback((id: string) => {
    return store.users.find(u => u.id === id);
  }, [store]);

  const getEntityById = useCallback((id: string) => {
    return store.entities.find(e => e.id === id);
  }, [store]);

  const getMembersOfEntity = useCallback((entityId: string) => {
    const memberIds = store.memberships
      .filter(m => m.entityId === entityId)
      .map(m => m.userId);
    return store.users.filter(u => memberIds.includes(u.id));
  }, [store]);

  if (!initialized) return null;

  return (
    <AuthContext.Provider value={{
      currentUser,
      currentEntity,
      currentMembership,
      allEntities: store.entities,
      allUsers: store.users,
      switchUser,
      switchEntity,
      getUserById,
      getEntityById,
      getMembersOfEntity,
      storeVersion,
      refreshStore,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
