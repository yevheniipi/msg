'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LogoIcon, getIcon } from '@/components/icons/Icons';
import { getQueueStats } from '@/data/queue';
import { LensType } from '@/config/types';

const NAV_ITEMS: { id: LensType; icon: string; label: string; path: string }[] = [
  { id: 'inbox', icon: 'inbox', label: 'Inbox', path: '/inbox' },
  { id: 'spaces', icon: 'msg', label: 'Spaces', path: '/spaces' },
  { id: 'broadcasts', icon: 'radio', label: 'Broadcasts', path: '/broadcasts' },
  { id: 'deals', icon: 'shield', label: 'Deals', path: '/deals' },
  { id: 'projects', icon: 'folder', label: 'Projects', path: '/projects' },
  { id: 'followed', icon: 'check', label: 'Followed', path: '/followed' },
];

export function LeftNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, currentEntity, storeVersion } = useAuth();

  const stats = currentEntity ? getQueueStats(currentEntity.id) : null;
  const unassignedCount = stats?.unassigned || 0;

  return (
    <nav style={{
      width: 200, background: 'var(--w)', borderRight: '1px solid var(--b)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        padding: '10px 14px', borderBottom: '1px solid var(--b)',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <LogoIcon />
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--br)' }}>BroadcastHub</span>
      </div>

      {/* User info */}
      <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--b)' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--br)' }}>
          {currentEntity?.name || 'No entity'}
        </div>
        <div style={{ fontSize: 9, color: 'var(--t2)', marginTop: 1 }}>
          {currentUser?.name || 'No user'}
        </div>
      </div>

      {/* Nav items */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        <div style={{
          fontSize: 8, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase',
          letterSpacing: '.4px', padding: '6px 14px 3px',
        }}>Navigation</div>

        {NAV_ITEMS.map(item => {
          const isActive = pathname.startsWith(item.path);
          const Icon = getIcon(item.icon);
          const badge = item.id === 'inbox' && unassignedCount > 0 ? unassignedCount : undefined;

          return (
            <div
              key={item.id}
              onClick={() => router.push(item.path)}
              style={{
                height: 30, padding: '0 14px', display: 'flex', alignItems: 'center',
                gap: 8, fontSize: 11, cursor: 'pointer',
                borderLeft: `2px solid ${isActive ? 'var(--a)' : 'transparent'}`,
                color: isActive ? 'var(--a)' : 'var(--t2)',
                fontWeight: isActive ? 500 : 400,
                background: isActive ? 'var(--al)' : undefined,
                transition: 'all .08s',
              }}
            >
              <Icon style={{ width: 14, height: 14, flexShrink: 0 }} />
              {item.label}
              {badge !== undefined && (
                <span style={{
                  marginLeft: 'auto', background: 'var(--r)', color: 'white',
                  fontSize: 7, minWidth: 14, height: 14, borderRadius: 7,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 600,
                }}>{badge}</span>
              )}
            </div>
          );
        })}

        <div style={{
          fontSize: 8, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase',
          letterSpacing: '.4px', padding: '12px 14px 3px',
        }}>Quick access</div>

        <div
          onClick={() => router.push('/app/settings')}
          style={{
            height: 30, padding: '0 14px', display: 'flex', alignItems: 'center',
            gap: 8, fontSize: 11, cursor: 'pointer', color: 'var(--t2)',
          }}
        >
          <span style={{ fontSize: 12 }}>⚙</span> Settings
        </div>

        <div
          onClick={() => router.push('/')}
          style={{
            height: 30, padding: '0 14px', display: 'flex', alignItems: 'center',
            gap: 8, fontSize: 11, cursor: 'pointer', color: 'var(--t2)',
          }}
        >
          <span style={{ fontSize: 12 }}>⇄</span> Switch role (demo)
        </div>
      </div>
    </nav>
  );
}
