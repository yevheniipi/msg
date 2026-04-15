'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { DealSpace, Project } from '@/config/types';
import { initialDeals, initialProjects } from '@/data/mock';

interface AppDataContextType {
  deals: DealSpace[];
  addDeal: (deal: DealSpace) => void;
  projects: Project[];
  addProject: (project: Project) => void;
}

const AppDataContext = createContext<AppDataContextType>({
  deals: [], addDeal: () => {},
  projects: [], addProject: () => {},
});

export function useAppData() {
  return useContext(AppDataContext);
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [deals, setDeals] = useState<DealSpace[]>(initialDeals);
  const [projects, setProjects] = useState<Project[]>(initialProjects);

  const addDeal = useCallback((deal: DealSpace) => {
    setDeals(prev => [deal, ...prev]);
  }, []);

  const addProject = useCallback((project: Project) => {
    setProjects(prev => [project, ...prev]);
  }, []);

  return (
    <AppDataContext.Provider value={{ deals, addDeal, projects, addProject }}>
      {children}
    </AppDataContext.Provider>
  );
}
