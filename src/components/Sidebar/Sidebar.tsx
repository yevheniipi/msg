'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ROLES } from '@/config/roles';
import { NAVIGATION } from '@/config/navigation';
import { Role } from '@/config/types';
import { getIcon } from '@/components/icons/Icons';
import { store } from '@/data/store';
import { seedStore } from '@/data/seed';

const ROLE_TO_USER: Record<Role, { userId: string; entityId: string }> = {
  admin:       { userId: 'user-jane',  entityId: 'ent-acme' },
  manager:     { userId: 'user-david', entityId: 'ent-acme' },
  operator:    { userId: 'user-alex',  entityId: 'ent-acme' },
  prospect:    { userId: 'user-john',  entityId: 'ent-acme' },
  investor:    { userId: 'user-sarah', entityId: 'ent-meridian' },
  participant: { userId: 'user-lisa',  entityId: 'ent-eventco' },
};

export function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const router = useRouter();
  const config = ROLES[role];
  const sections = NAVIGATION[role];

  return (
    <nav style={{
      background: 'var(--w)', borderRight: '1px solid var(--b)',
      padding: '10px 0', display: 'flex', flexDirection: 'column',
      overflowY: 'auto', fontSize: 12,
    }}>
      <div style={{ padding: '0 14px 8px' }}>
        <h3 style={{
          fontSize: 10, fontWeight: 700, color: 'var(--br)',
          letterSpacing: '.3px', textTransform: 'uppercase',
        }}>{config.entity}</h3>
        <p style={{ fontSize: 9, color: 'var(--t2)', marginTop: 1 }}>
          {{
            admin: 'Entity Admin',
            manager: 'Manager',
            operator: 'Operator',
            prospect: 'Prospect',
            investor: 'Investor (LP)',
            participant: 'Participant',
          }[role]}
        </p>
      </div>

      {/* Link to full messaging platform */}
      <button
        onClick={() => {
          if (store.entities.length === 0) seedStore();
          const mapping = ROLE_TO_USER[role];
          store.currentUserId = mapping.userId;
          store.currentEntityId = mapping.entityId;
          router.push('/inbox');
        }}
        style={{
          margin: '0 10px 6px', background: 'var(--a)', color: 'white',
          border: 'none', borderRadius: 6, height: 28, fontSize: 10,
          fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
        }}
      >
        Open Messaging Platform →
      </button>

      {role === 'admin' && (
        <button
          onClick={() => router.push('/admin/create')}
          style={{
            margin: '0 10px 10px', background: 'var(--tl)', color: 'white',
            border: 'none', borderRadius: 6, height: 28, fontSize: 11,
            fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
          }}
        >+ Create new</button>
      )}

      {sections.map((section, si) => (
        <div key={si}>
          {section.title && (
            <div style={{
              fontSize: 8, fontWeight: 600, color: 'var(--t3)',
              textTransform: 'uppercase', letterSpacing: '.4px', padding: '8px 14px 3px',
            }}>{section.title}</div>
          )}
          {section.items.filter(item => item.label).map(item => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
            const Icon = getIcon(item.icon);
            return (
              <div
                key={item.id}
                onClick={() => router.push(item.path)}
                style={{
                  height: 28, padding: '0 14px', display: 'flex', alignItems: 'center',
                  gap: 7, fontSize: 11, cursor: 'pointer',
                  borderLeft: `2px solid ${isActive ? 'var(--a)' : 'transparent'}`,
                  transition: 'all .08s', whiteSpace: 'nowrap', overflow: 'hidden',
                  color: isActive ? 'var(--a)' : 'var(--t2)',
                  fontWeight: isActive ? 500 : 400,
                  background: isActive ? 'var(--al)' : undefined,
                }}
              >
                <Icon style={{ flexShrink: 0 }} />
                {item.label}
                {item.badge ? (
                  <span style={{
                    marginLeft: 'auto', background: 'var(--r)', color: 'white',
                    fontSize: 7, minWidth: 13, height: 13, borderRadius: 7,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600,
                  }}>{item.badge}</span>
                ) : null}
              </div>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
