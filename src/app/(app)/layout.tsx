'use client';

import React from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { OverlayProvider } from '@/context/OverlayContext';
import { LeftNav } from '@/components/shell/LeftNav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <OverlayProvider>
          <div style={{
            display: 'grid', gridTemplateColumns: '200px 1fr',
            height: '100vh', overflow: 'hidden',
          }}>
            <LeftNav />
            <main style={{ overflow: 'hidden', background: 'var(--bg)' }}>
              {children}
            </main>
          </div>
        </OverlayProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
