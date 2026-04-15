'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AuthProvider, useAuth, DEFAULT_PAGE } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { OverlayProvider } from '@/context/OverlayContext';
import { LogoIcon, getIcon } from '@/components/icons/Icons';
import { Role } from '@/config/types';
import { getQueueStats } from '@/data/queue';

// Role-specific sidebar configuration
const SIDEBAR_CONFIG: Record<Role, { label: string; items: { id: string; icon: string; label: string; path: string; badge?: boolean }[] }> = {
  admin: {
    label: 'Admin',
    items: [
      { id: 'dashboard', icon: 'chart', label: 'Dashboard', path: '/dashboard' },
      { id: 'inbox', icon: 'inbox', label: 'Inbox', path: '/inbox', badge: true },
      { id: 'broadcasts', icon: 'radio', label: 'Broadcasts', path: '/broadcasts' },
      { id: 'deals', icon: 'shield', label: 'Deals', path: '/deals' },
      { id: 'introductions', icon: 'users', label: 'Introductions', path: '/introductions' },
      { id: 'projects', icon: 'folder', label: 'Projects', path: '/projects' },
      { id: 'spaces', icon: 'msg', label: 'Spaces', path: '/spaces' },
      { id: 'contacts', icon: 'users', label: 'Contacts', path: '/contacts' },
      { id: 'team', icon: 'users', label: 'Team', path: '/team' },
      { id: 'approvals', icon: 'check', label: 'Approvals', path: '/approvals' },
      { id: 'followed', icon: 'check', label: 'Followed', path: '/followed' },
      { id: 'settings', icon: 'users', label: 'Settings', path: '/settings' },
    ],
  },
  manager: {
    label: 'Manager',
    items: [
      { id: 'dashboard', icon: 'chart', label: 'Dashboard', path: '/dashboard' },
      { id: 'inbox', icon: 'inbox', label: 'Inbox', path: '/inbox', badge: true },
      { id: 'broadcasts', icon: 'radio', label: 'Broadcasts', path: '/broadcasts' },
      { id: 'projects', icon: 'folder', label: 'Projects', path: '/projects' },
      { id: 'deals', icon: 'shield', label: 'Deals', path: '/deals' },
      { id: 'team', icon: 'users', label: 'Team', path: '/team' },
      { id: 'approvals', icon: 'check', label: 'Approvals', path: '/approvals' },
      { id: 'followed', icon: 'check', label: 'Followed', path: '/followed' },
      { id: 'settings', icon: 'users', label: 'Settings', path: '/settings' },
    ],
  },
  operator: {
    label: 'Operator',
    items: [
      { id: 'inbox', icon: 'inbox', label: 'Inbox', path: '/inbox', badge: true },
      { id: 'broadcasts', icon: 'radio', label: 'Investor Chats', path: '/broadcasts' },
      { id: 'deals', icon: 'shield', label: 'Prospect Chats', path: '/deals' },
      { id: 'projects', icon: 'folder', label: 'Project Channels', path: '/projects' },
      { id: 'followed', icon: 'check', label: 'Followed', path: '/followed' },
    ],
  },
  prospect: {
    label: 'Prospect',
    items: [
      { id: 'opportunities', icon: 'shield', label: 'My Opportunities', path: '/opportunities' },
      { id: 'chat', icon: 'msg', label: 'Chat', path: '/spaces' },
    ],
  },
  investor: {
    label: 'Investor',
    items: [
      { id: 'inbox', icon: 'inbox', label: 'Inbox', path: '/inbox', badge: true },
    ],
  },
  participant: {
    label: 'Participant',
    items: [
      { id: 'projects', icon: 'folder', label: 'My Projects', path: '/projects' },
    ],
  },
};

function AppShellInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, currentEntity, currentRole, storeVersion } = useAuth();

  // Redirect to role selector if no role set
  if (!currentRole) {
    if (typeof window !== 'undefined') router.replace('/');
    return null;
  }

  const config = SIDEBAR_CONFIG[currentRole] || SIDEBAR_CONFIG.admin;
  const stats = currentEntity ? getQueueStats(currentEntity.id) : null;
  const unassignedCount = stats?.unassigned || 0;

  const roleColors: Record<string, { bg: string; text: string }> = {
    admin: { bg: 'var(--rl)', text: 'var(--r)' },
    manager: { bg: 'var(--pl)', text: 'var(--p)' },
    operator: { bg: 'var(--aml)', text: 'var(--am)' },
    prospect: { bg: 'var(--cl)', text: 'var(--co)' },
    investor: { bg: 'var(--gl)', text: 'var(--g)' },
    participant: { bg: 'var(--al)', text: 'var(--a)' },
  };
  const rc = roleColors[currentRole] || roleColors.admin;

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '200px 1fr',
      gridTemplateRows: '42px 1fr', height: '100vh', overflow: 'hidden',
    }}>
      {/* ===== HEADER ===== */}
      <header style={{
        gridColumn: '1 / 3', background: 'var(--w)', borderBottom: '1px solid var(--b)',
        padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            onClick={() => router.push('/')}
            style={{
              fontSize: 10, color: 'var(--t2)', cursor: 'pointer', display: 'flex',
              alignItems: 'center', gap: 3, fontWeight: 500, padding: '2px 8px 2px 0',
              borderRight: '1px solid var(--b)', marginRight: 4,
            }}
          >← Roles</div>
          <LogoIcon />
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--br)' }}>BroadcastHub</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontSize: 9, padding: '2px 8px', borderRadius: 8, fontWeight: 500,
            background: rc.bg, color: rc.text,
          }}>{config.label} · {currentEntity?.name}</span>
          <div style={{
            width: 26, height: 26, borderRadius: '50%', background: 'var(--al)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 600, color: 'var(--a)',
          }}>{currentUser?.initials}</div>
        </div>
      </header>

      {/* ===== SIDEBAR ===== */}
      <nav style={{
        background: 'var(--w)', borderRight: '1px solid var(--b)',
        padding: '10px 0', display: 'flex', flexDirection: 'column',
        overflowY: 'auto', fontSize: 12,
      }}>
        <div style={{ padding: '0 14px 8px' }}>
          <h3 style={{
            fontSize: 10, fontWeight: 700, color: 'var(--br)',
            letterSpacing: '.3px', textTransform: 'uppercase',
          }}>{currentEntity?.name}</h3>
          <p style={{ fontSize: 9, color: 'var(--t2)', marginTop: 1 }}>
            {currentUser?.name}
          </p>
        </div>

        <div style={{ flex: 1 }}>
          {config.items.map(item => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
            const Icon = getIcon(item.icon);
            const badge = item.badge && unassignedCount > 0 ? unassignedCount : undefined;

            return (
              <div
                key={item.id}
                onClick={() => router.push(item.path)}
                style={{
                  height: 30, padding: '0 14px', display: 'flex', alignItems: 'center',
                  gap: 7, fontSize: 11, cursor: 'pointer',
                  borderLeft: `2px solid ${isActive ? 'var(--a)' : 'transparent'}`,
                  color: isActive ? 'var(--a)' : 'var(--t2)',
                  fontWeight: isActive ? 500 : 400,
                  background: isActive ? 'var(--al)' : undefined,
                  transition: 'all .08s',
                }}
              >
                <Icon style={{ width: 13, height: 13, flexShrink: 0 }} />
                {item.label}
                {badge !== undefined && (
                  <span style={{
                    marginLeft: 'auto', background: 'var(--r)', color: 'white',
                    fontSize: 7, minWidth: 13, height: 13, borderRadius: 7,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600,
                  }}>{badge}</span>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* ===== MAIN ===== */}
      <main style={{ background: 'var(--bg)', overflowY: 'auto', padding: '12px 16px' }}>
        {children}
      </main>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <OverlayProvider>
          <AppShellInner>{children}</AppShellInner>
        </OverlayProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
