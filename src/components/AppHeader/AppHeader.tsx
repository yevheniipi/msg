'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LogoIcon } from '@/components/icons/Icons';
import { ROLES } from '@/config/roles';
import { Role } from '@/config/types';

export function AppHeader({ role }: { role: Role }) {
  const router = useRouter();
  const config = ROLES[role];

  return (
    <header style={{
      gridColumn: '1 / 3', background: 'var(--w)', borderBottom: '1px solid var(--b)',
      padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <LogoIcon />
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--br)' }}>BroadcastHub</span>
        <span style={{
          fontSize: 9, padding: '2px 7px', borderRadius: 8, fontWeight: 500,
          background: config.bgColor, color: config.textColor,
        }}>{config.label} · {config.entity}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={() => router.push('/')} style={{
          height: 24, padding: '0 8px', borderRadius: 6, border: '1px solid var(--b2)',
          background: 'var(--w)', fontSize: 10, cursor: 'pointer', fontFamily: 'inherit',
          color: 'var(--t2)',
        }}>⇄ Switch role</button>
        <div style={{
          width: 26, height: 26, borderRadius: '50%', background: 'var(--al)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, fontWeight: 600, color: '#0c447c',
        }}>{config.initials}</div>
      </div>
    </header>
  );
}
