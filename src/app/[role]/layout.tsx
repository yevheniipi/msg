'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { AppHeader } from '@/components/AppHeader/AppHeader';
import { Sidebar } from '@/components/Sidebar/Sidebar';
import { ToastProvider } from '@/context/ToastContext';
import { OverlayProvider } from '@/context/OverlayContext';
import { AppDataProvider } from '@/context/AppDataContext';
import { Role } from '@/config/types';
import { ROLES } from '@/config/roles';

export default function RoleLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const role = params.role as Role;

  if (!ROLES[role]) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Unknown role</div>;
  }

  return (
    <ToastProvider>
      <OverlayProvider>
        <AppDataProvider>
          <div style={{
            display: 'grid', gridTemplateColumns: '190px 1fr',
            gridTemplateRows: '42px 1fr', height: '100vh', overflow: 'hidden',
          }}>
            <AppHeader role={role} />
            <Sidebar role={role} />
            <main style={{ background: 'var(--bg)', overflowY: 'auto', padding: '16px 20px' }}>
              <div style={{ animation: 'fadeIn .15s ease-out' }}>
                {children}
              </div>
            </main>
          </div>
        </AppDataProvider>
      </OverlayProvider>
    </ToastProvider>
  );
}
