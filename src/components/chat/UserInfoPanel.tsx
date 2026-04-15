'use client';

import React from 'react';
import { Avatar, Pill } from '@/components/ui/index';
import type { User, Entity } from '@/config/types';

interface Props {
  user: User | null;
  entity: Entity | null;
  threadInfo: {
    broadcastName?: string;
    startedDate?: string;
    status?: string;
    assignee?: string;
  };
  previousChats?: { title: string; status: string }[];
  noteCount?: number;
  onClose: () => void;
}

const sectionLabelStyle: React.CSSProperties = {
  fontSize: 8,
  fontWeight: 600,
  color: 'var(--t3)',
  textTransform: 'uppercase',
  letterSpacing: '.3px',
  marginTop: 14,
  marginBottom: 6,
};

const statusVariant = (status: string): 'success' | 'active' | 'pending' | 'danger' | 'archived' => {
  if (status === 'resolved' || status === 'done') return 'success';
  if (status === 'active' || status === 'open') return 'active';
  if (status === 'pending') return 'pending';
  if (status === 'triage') return 'danger';
  return 'archived';
};

export function UserInfoPanel({ user, entity, threadInfo, previousChats, noteCount, onClose }: Props) {
  return (
    <div style={{
      borderLeft: '1px solid var(--b)',
      background: 'var(--w)',
      padding: 14,
      overflowY: 'auto',
      height: '100%',
      width: 280,
      minWidth: 280,
      position: 'relative',
    }}>
      {/* Close button */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          fontSize: 20,
          cursor: 'pointer',
          color: 'var(--t3)',
          lineHeight: 1,
        }}
      >
        {'\u00D7'}
      </div>

      {/* Avatar + identity */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <Avatar
          initials={user?.initials ?? entity?.initials ?? '??'}
          colorIndex={user?.avatarColor ?? entity?.avatarColor ?? 1}
          size={48}
          style={{ margin: '0 auto 8px' }}
        />
        <div style={{ fontSize: 13, fontWeight: 700 }}>
          {user?.name ?? 'Unknown'}
        </div>
        {entity && (
          <div style={{ fontSize: 10, color: 'var(--t2)' }}>
            {entity.name}
          </div>
        )}
        {user?.email && (
          <div style={{ fontSize: 9, color: 'var(--t3)', marginTop: 2 }}>
            {user.email}
          </div>
        )}
      </div>

      {/* Divider */}
      <div style={{ borderBottom: '1px solid var(--b)', marginBottom: 4 }} />

      {/* This Conversation */}
      <div style={sectionLabelStyle}>This Conversation</div>
      {threadInfo.broadcastName && (
        <div style={{ fontSize: 10, marginBottom: 4 }}>
          <span style={{ color: 'var(--t2)' }}>Broadcast: </span>
          <span style={{ fontWeight: 500 }}>{threadInfo.broadcastName}</span>
        </div>
      )}
      {threadInfo.startedDate && (
        <div style={{ fontSize: 10, marginBottom: 4 }}>
          <span style={{ color: 'var(--t2)' }}>Started: </span>
          <span>{threadInfo.startedDate}</span>
        </div>
      )}
      {threadInfo.status && (
        <div style={{ fontSize: 10, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ color: 'var(--t2)' }}>Status: </span>
          <Pill variant={statusVariant(threadInfo.status)}>{threadInfo.status}</Pill>
        </div>
      )}
      {threadInfo.assignee && (
        <div style={{ fontSize: 10 }}>
          <span style={{ color: 'var(--t2)' }}>Operator: </span>
          <span>{threadInfo.assignee}</span>
        </div>
      )}

      {/* Previous Conversations */}
      <div style={sectionLabelStyle}>Previous Conversations</div>
      {previousChats && previousChats.length > 0 ? (
        previousChats.map((chat, i) => (
          <div key={i} style={{
            padding: '4px 0',
            fontSize: 10,
            borderBottom: '1px solid var(--b)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span style={{ color: 'var(--t2)' }}>{chat.title}</span>
            <Pill variant={statusVariant(chat.status)}>{chat.status}</Pill>
          </div>
        ))
      ) : (
        <div style={{ fontSize: 9, color: 'var(--t3)' }}>No previous conversations</div>
      )}

      {/* Internal Notes */}
      <div style={sectionLabelStyle}>Internal Notes</div>
      <div style={{ fontSize: 10, color: 'var(--t2)' }}>
        {noteCount ?? 0} note{(noteCount ?? 0) !== 1 ? 's' : ''} in this chat
      </div>
    </div>
  );
}
