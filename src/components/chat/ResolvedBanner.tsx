'use client';

import React from 'react';

interface Props {
  resolvedDate?: string;
  resolvedBy?: string;
}

function formatDateDisplay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function ResolvedBanner({ resolvedDate, resolvedBy }: Props) {
  return (
    <div style={{
      background: 'var(--bg)',
      borderTop: '1px solid var(--b)',
      padding: 14,
      textAlign: 'center',
      flexShrink: 0,
    }}>
      <div style={{ fontSize: 10, color: 'var(--t3)' }}>
        {'\u2713'} Resolved{resolvedDate ? ` ${formatDateDisplay(resolvedDate)}` : ''}{resolvedBy ? ` by ${resolvedBy}` : ''}
      </div>
      <div style={{ fontSize: 9, color: 'var(--t3)', marginTop: 4 }}>
        Investor can reopen this chat from their side.
      </div>
    </div>
  );
}
