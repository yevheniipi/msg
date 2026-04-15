'use client';

import React, { useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/ui/index';

interface Props {
  entityId: string;
  onInvite: (userId: string) => void;
  onClose: () => void;
}

export function InviteOperator({ entityId, onInvite, onClose }: Props) {
  const { getMembersOfEntity } = useAuth();
  const [search, setSearch] = useState('');

  const members = useMemo(() => {
    return getMembersOfEntity(entityId);
  }, [entityId, getMembersOfEntity]);

  const filtered = useMemo(() => {
    if (!search.trim()) return members;
    const q = search.toLowerCase();
    return members.filter(m => m.name.toLowerCase().includes(q));
  }, [members, search]);

  return (
    <div style={{
      position: 'absolute',
      top: '100%',
      right: 0,
      background: 'var(--w)',
      border: '1px solid var(--b2)',
      borderRadius: 8,
      boxShadow: '0 4px 16px rgba(0,0,0,.1)',
      width: 240,
      padding: 8,
      zIndex: 10,
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, marginBottom: 6 }}>
        Invite operator
      </div>
      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search operators..."
        style={{
          width: '100%',
          height: 28,
          borderRadius: 6,
          fontSize: 10,
          border: '1px solid var(--b2)',
          padding: '0 8px',
          outline: 'none',
          fontFamily: 'inherit',
          boxSizing: 'border-box',
          marginBottom: 6,
        }}
      />
      <div style={{ maxHeight: 180, overflowY: 'auto' }}>
        {filtered.map(member => (
          <div
            key={member.id}
            onClick={() => { onInvite(member.id); onClose(); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 6px',
              borderRadius: 4,
              cursor: 'pointer',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <Avatar
              initials={member.initials}
              colorIndex={member.avatarColor}
              size={24}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11 }}>{member.name}</div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ fontSize: 9, color: 'var(--t3)', padding: 8, textAlign: 'center' }}>
            No operators found
          </div>
        )}
      </div>
    </div>
  );
}
