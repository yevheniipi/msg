'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Avatar, Card, Button, PageTitle, PageSubtitle } from '@/components/ui/index';

export default function SettingsPage() {
  const { currentUser, currentEntity, allEntities, allUsers, switchUser, switchEntity } = useAuth();
  const router = useRouter();

  return (
    <div style={{ padding: '16px 20px', overflowY: 'auto', height: '100%' }}>
      <PageTitle>Settings</PageTitle>
      <PageSubtitle>Switch user/entity for demo purposes</PageSubtitle>

      <Card>
        <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', marginBottom: 6 }}>
          Current Session
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          {currentUser && <Avatar initials={currentUser.initials} colorIndex={currentUser.avatarColor} size={28} />}
          <div>
            <div style={{ fontSize: 12, fontWeight: 500 }}>{currentUser?.name}</div>
            <div style={{ fontSize: 9, color: 'var(--t2) ' }}>{currentEntity?.name} · {currentUser?.email}</div>
          </div>
        </div>
      </Card>

      <Card>
        <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', marginBottom: 6 }}>
          Switch Entity
        </div>
        {allEntities.map(ent => (
          <div
            key={ent.id}
            onClick={() => { switchEntity(ent.id); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              borderBottom: '1px solid var(--b)', cursor: 'pointer',
              background: ent.id === currentEntity?.id ? 'var(--al)' : undefined,
              borderRadius: 4, padding: '6px 8px', marginBottom: 2,
            }}
          >
            <Avatar initials={ent.initials} colorIndex={ent.avatarColor} size={24} />
            <div>
              <div style={{ fontSize: 11, fontWeight: 500 }}>{ent.name}</div>
              <div style={{ fontSize: 9, color: 'var(--t2)' }}>{ent.type}</div>
            </div>
            {ent.id === currentEntity?.id && (
              <span style={{ marginLeft: 'auto', fontSize: 8, color: 'var(--g)', fontWeight: 600 }}>ACTIVE</span>
            )}
          </div>
        ))}
      </Card>

      <Card>
        <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', marginBottom: 6 }}>
          Switch User
        </div>
        {allUsers.map(user => (
          <div
            key={user.id}
            onClick={() => { switchUser(user.id); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
              background: user.id === currentUser?.id ? 'var(--al)' : undefined,
              borderRadius: 4, padding: '6px 8px', marginBottom: 2,
            }}
          >
            <Avatar initials={user.initials} colorIndex={user.avatarColor} size={24} />
            <div>
              <div style={{ fontSize: 11, fontWeight: 500 }}>{user.name}</div>
              <div style={{ fontSize: 9, color: 'var(--t2)' }}>{user.email}</div>
            </div>
            {user.id === currentUser?.id && (
              <span style={{ marginLeft: 'auto', fontSize: 8, color: 'var(--g)', fontWeight: 600 }}>ACTIVE</span>
            )}
          </div>
        ))}
      </Card>

      <div style={{ marginTop: 12 }}>
        <Button variant="default" onClick={() => router.push('/')}>
          ← Back to role demo
        </Button>
      </div>
    </div>
  );
}
