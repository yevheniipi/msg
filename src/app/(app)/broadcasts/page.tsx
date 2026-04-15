'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getCampaigns } from '@/data/broadcasts';
import { getQueueItems } from '@/data/queue';
import { PageTitle, PageSubtitle, Pill, Button, Card } from '@/components/ui/index';
import type { BroadcastCampaign } from '@/config/types';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const statusPillVariant: Record<string, 'active' | 'success' | 'pending' | 'archived'> = {
  draft: 'pending',
  sent: 'active',
  completed: 'success',
};

function CampaignCard({ campaign, onClick }: { campaign: BroadcastCampaign; onClick: () => void }) {
  const { currentEntity, storeVersion } = useAuth();

  const space = useMemo(() => {
    const { store } = require('@/data/store');
    return store.spaces.find((s: any) => s.id === campaign.spaceId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign.spaceId, storeVersion]);

  const stats = space?.metadata?.stats ?? { sent: 0, delivered: 0, read: 0, replied: 0 };

  const queueItems = useMemo(() => {
    if (!currentEntity) return [];
    return getQueueItems(currentEntity.id, { type: 'broadcast_reply' }).filter(
      qi => qi.linkedSpaceId === campaign.spaceId
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEntity, campaign.spaceId, storeVersion]);

  const unassigned = queueItems.filter(qi => !qi.assigneeUserId && qi.status !== 'done').length;
  const inProgress = queueItems.filter(qi => qi.assigneeUserId && qi.status !== 'done').length;
  const resolved = queueItems.filter(qi => qi.status === 'done').length;

  const readRatio = stats.sent > 0 ? stats.read / stats.sent : 0;

  return (
    <Card onClick={onClick} style={{ cursor: 'pointer', transition: 'box-shadow .1s' }}>
      {/* Title + Status */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{campaign.title}</div>
        <Pill variant={statusPillVariant[campaign.status] || 'active'}>{campaign.status}</Pill>
      </div>

      {/* Stats row */}
      <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 6 }}>
        {stats.sent} sent · {stats.read} read · {stats.replied} replied
      </div>

      {/* Progress bar */}
      <div style={{
        height: 3, background: 'var(--b)', borderRadius: 2, marginBottom: 8, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${readRatio * 100}%`, background: 'var(--g)',
          borderRadius: 2, transition: 'width .3s',
        }} />
      </div>

      {/* Queue summary */}
      <div style={{ fontSize: 9, marginBottom: 6 }}>
        <span style={{ color: 'var(--r)', fontWeight: 500 }}>{unassigned}</span>
        <span style={{ color: 'var(--t2)' }}> unassigned · </span>
        <span style={{ color: 'var(--am)', fontWeight: 500 }}>{inProgress}</span>
        <span style={{ color: 'var(--t2)' }}> in progress · </span>
        <span style={{ color: 'var(--g)', fontWeight: 500 }}>{resolved}</span>
        <span style={{ color: 'var(--t2)' }}> resolved</span>
      </div>

      {/* Created date */}
      <div style={{ fontSize: 8, color: 'var(--t3)' }}>
        Created {formatDate(campaign.createdAt)}
      </div>
    </Card>
  );
}

export default function BroadcastsPage() {
  const router = useRouter();
  const { currentEntity, storeVersion } = useAuth();

  const campaigns = useMemo(() => {
    if (!currentEntity) return [];
    return getCampaigns(currentEntity.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEntity, storeVersion]);

  return (
    <div style={{ padding: '12px 16px', height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <PageTitle>Broadcasts</PageTitle>
          <PageSubtitle>Campaign management</PageSubtitle>
        </div>
        <Button variant="primary" onClick={() => router.push('/broadcasts/new')}>+ New Broadcast</Button>
      </div>

      {/* Campaign cards */}
      <div>
        {campaigns.map(c => (
          <CampaignCard
            key={c.id}
            campaign={c}
            onClick={() => router.push(`/broadcasts/${c.id}`)}
          />
        ))}
        {campaigns.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
            No campaigns yet
          </div>
        )}
      </div>
    </div>
  );
}
