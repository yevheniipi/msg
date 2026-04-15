'use client';

import React from 'react';

interface Props {
  title: string;
  sentDate: string;
  recipientCount: number;
  body: string;
  attachments?: { name: string }[];
}

function formatDateDisplay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function BroadcastCard({ title, sentDate, recipientCount, body, attachments }: Props) {
  return (
    <div style={{
      background: 'var(--al)',
      border: '1px solid var(--b2)',
      borderRadius: 10,
      padding: 14,
      marginBottom: 12,
    }}>
      <div style={{
        fontSize: 9,
        fontWeight: 600,
        color: 'var(--a)',
        textTransform: 'uppercase' as const,
        marginBottom: 6,
      }}>
        {'📡'} Broadcast: {title}
      </div>
      <div style={{
        fontSize: 10,
        color: 'var(--t2)',
        marginBottom: 4,
      }}>
        Sent {formatDateDisplay(sentDate)} to {recipientCount} recipients
      </div>
      <div style={{
        fontSize: 11,
        color: 'var(--br)',
        lineHeight: 1.5,
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical' as const,
        overflow: 'hidden',
      }}>
        {body}
      </div>
      {attachments && attachments.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const, marginTop: 8 }}>
          {attachments.map((att, i) => (
            <span key={i} style={{
              padding: '3px 8px',
              background: 'var(--w)',
              border: '1px solid var(--b2)',
              borderRadius: 6,
              fontSize: 9,
            }}>
              {att.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
