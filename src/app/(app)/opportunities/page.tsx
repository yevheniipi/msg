'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getStore } from '@/data/store';
import { Avatar, Card, Button, PageTitle, PageSubtitle } from '@/components/ui/index';

const STATIC_FUNDS = [
  { entityId: 'ent-meridian', fund: 'Fund III · PE · $500M', detail: 'Mid-market healthcare & tech' },
  { entityId: 'ent-vertex', fund: 'RE Fund II · $300M', detail: 'Industrial & logistics Europe' },
];

export default function OpportunitiesPage() {
  const router = useRouter();
  const { currentUser, currentEntity, getEntityById, storeVersion } = useAuth();
  const store = getStore();

  const funds = useMemo(() => {
    if (!currentUser || !currentEntity) return [];

    // Find deal_review spaces where the prospect's entity is a participant
    const dealSpaces = store.spaces.filter(
      (s) =>
        s.type === 'deal_review' &&
        s.participantIds.some((p) => p.id === currentEntity.id)
    );

    if (dealSpaces.length > 0) {
      return dealSpaces.map((space) => {
        // The counterparty is the other entity in the space
        const counterpartyParticipant = space.participantIds.find(
          (p) => p.type === 'entity' && p.id !== currentEntity.id
        );
        const counterpartyEntity = counterpartyParticipant
          ? getEntityById(counterpartyParticipant.id)
          : null;

        // Find matching static fund data for extra info
        const staticMatch = STATIC_FUNDS.find(
          (sf) => sf.entityId === counterpartyParticipant?.id
        );

        return {
          id: counterpartyParticipant?.id ?? space.id,
          name: counterpartyEntity?.name ?? space.title,
          initials: counterpartyEntity?.initials ?? '??',
          color: counterpartyEntity?.avatarColor ?? 1,
          fund: staticMatch?.fund ?? space.title,
          detail: staticMatch?.detail ?? (space.metadata.stage ?? ''),
        };
      });
    }

    // Fallback: show static funds with entity data from store
    return STATIC_FUNDS.map((sf) => {
      const entity = getEntityById(sf.entityId);
      return {
        id: sf.entityId,
        name: entity?.name ?? sf.entityId,
        initials: entity?.initials ?? '??',
        color: entity?.avatarColor ?? 1,
        fund: sf.fund,
        detail: sf.detail,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, currentEntity, storeVersion]);

  return (
    <div style={{ maxWidth: 400, margin: '0 auto' }}>
      <PageTitle>Opportunities</PageTitle>
      <PageSubtitle>Fund opportunities available to you</PageSubtitle>

      {funds.map((fund) => (
        <Card key={fund.id}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Avatar initials={fund.initials} colorIndex={fund.color} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{fund.name}</div>
              <div style={{ fontSize: 9, color: 'var(--t2)' }}>{fund.fund}</div>
            </div>
          </div>
          <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 10 }}>
            {fund.detail}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <Button variant="default" onClick={() => router.push(`/opportunities/${fund.id}/materials`)}>Materials</Button>
            <Button variant="primary" onClick={() => router.push(`/opportunities/${fund.id}/chat`)}>Chat</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
