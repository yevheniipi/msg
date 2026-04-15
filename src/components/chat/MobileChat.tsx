'use client';

import React from 'react';

export function MobileContainer({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      maxWidth: 340, margin: '0 auto', background: 'var(--w)', borderRadius: 14,
      border: '1px solid var(--b2)', overflow: 'hidden', minHeight: 440,
      display: 'flex', flexDirection: 'column',
    }}>
      {children}
    </div>
  );
}

export function MobileHeader({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      padding: '8px 10px', borderBottom: '1px solid var(--b)',
      display: 'flex', alignItems: 'center', gap: 6, ...style,
    }}>
      {children}
    </div>
  );
}

export function MobileBody({ children, noPadding }: { children: React.ReactNode; noPadding?: boolean }) {
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: noPadding ? 0 : 8 }}>
      {children}
    </div>
  );
}

export function MobileFooter({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ padding: '6px 10px', borderTop: '1px solid var(--b)' }}>
      {children}
    </div>
  );
}

export function MobileListItem({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <div onClick={onClick} style={{
      padding: '8px 10px', borderBottom: '1px solid var(--b)',
      display: 'flex', alignItems: 'center', gap: 8,
      cursor: onClick ? 'pointer' : undefined, transition: 'background .06s',
    }}>
      {children}
    </div>
  );
}
