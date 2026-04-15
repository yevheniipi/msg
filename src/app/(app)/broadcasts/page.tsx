'use client';

import React, { useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, DEFAULT_PAGE } from '@/context/AuthContext';
import { getCampaigns, getDeliveries } from '@/data/broadcasts';
import { getQueueItems } from '@/data/queue';
import { store } from '@/data/store';
import { PageTitle, PageSubtitle, Pill, Button, Card, StatCard, StatGrid, Table, Td, Avatar } from '@/components/ui/index';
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

// ── Admin/Manager Campaign Card ──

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

// ── Operator Campaign Card ──

function OperatorCampaignCard({ campaign, onClick }: { campaign: BroadcastCampaign; onClick: () => void }) {
  const { currentUser, currentEntity, storeVersion } = useAuth();

  const deliveries = useMemo(() => {
    return getDeliveries(campaign.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign.id, storeVersion]);

  const assignedCount = useMemo(() => {
    if (!currentUser) return 0;
    return deliveries.filter(d => d.assigneeUserId === currentUser.id).length;
  }, [deliveries, currentUser]);

  const queueItems = useMemo(() => {
    if (!currentEntity) return [];
    return getQueueItems(currentEntity.id, { type: 'broadcast_reply' }).filter(
      qi => qi.linkedSpaceId === campaign.spaceId
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEntity, campaign.spaceId, storeVersion]);

  // Count unread (triage + open assigned to me)
  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return queueItems.filter(qi =>
      qi.assigneeUserId === currentUser.id && (qi.status === 'triage' || qi.status === 'open')
    ).length;
  }, [queueItems, currentUser]);

  return (
    <Card onClick={onClick} style={{ cursor: 'pointer', transition: 'box-shadow .1s' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{campaign.title}</div>
        <Pill variant={statusPillVariant[campaign.status] || 'active'}>{campaign.status}</Pill>
      </div>
      <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 4 }}>
        {assignedCount} assigned to you
      </div>
      {unreadCount > 0 && (
        <div style={{ fontSize: 9 }}>
          <span style={{ color: 'var(--r)', fontWeight: 500 }}>{unreadCount}</span>
          <span style={{ color: 'var(--t2)' }}> unread</span>
        </div>
      )}
    </Card>
  );
}

// ── Main Page ──

export default function BroadcastsPage() {
  const router = useRouter();
  const { currentUser, currentEntity, currentRole, storeVersion } = useAuth();

  // Redirect external roles
  useEffect(() => {
    if (currentRole && ['prospect', 'investor', 'participant'].includes(currentRole)) {
      router.replace(DEFAULT_PAGE[currentRole] || '/inbox');
    }
  }, [currentRole, router]);

  const campaigns = useMemo(() => {
    if (!currentEntity) return [];
    return getCampaigns(currentEntity.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEntity, storeVersion]);

  // For operator: filter to campaigns where they have assigned deliveries
  const operatorCampaigns = useMemo(() => {
    if (currentRole !== 'operator' || !currentUser) return campaigns;
    return campaigns.filter(c => {
      const deliveries = getDeliveries(c.id);
      // Show if operator has assigned deliveries OR if there are any unassigned
      const hasAssigned = deliveries.some(d => d.assigneeUserId === currentUser.id);
      const hasUnassigned = deliveries.some(d => !d.assigneeUserId);
      return hasAssigned || hasUnassigned;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaigns, currentRole, currentUser, storeVersion]);

  // Don't render for external roles (redirect is in progress)
  if (currentRole && ['prospect', 'investor', 'participant'].includes(currentRole)) {
    return null;
  }

  // ── Operator view ──
  if (currentRole === 'operator') {
    return (
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ marginBottom: 4 }}>
          <PageTitle>My Broadcast Chats</PageTitle>
          <PageSubtitle>Your assigned broadcast conversations</PageSubtitle>
        </div>

        <div>
          {operatorCampaigns.map(c => (
            <OperatorCampaignCard
              key={c.id}
              campaign={c}
              onClick={() => router.push(`/broadcasts/${c.id}`)}
            />
          ))}
          {operatorCampaigns.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
              No broadcast chats assigned to you
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Manager view — analytics + campaign cards ──
  if (currentRole === 'manager') {
    const operators = currentEntity
      ? store.memberships
          .filter(m => m.role === 'operator' && m.entityId === currentEntity.id)
          .map(m => store.users.find(u => u.id === m.userId))
          .filter(Boolean) as typeof store.users
      : [];

    const allQueueItems = currentEntity
      ? store.queueItems.filter(qi => qi.entityId === currentEntity.id)
      : [];

    const totalUnanswered = allQueueItems.filter(qi => !qi.assigneeUserId && qi.status !== 'done').length;
    const slaBreaches = allQueueItems.filter(qi => {
      if (qi.status === 'done') return false;
      const age = Date.now() - new Date(qi.createdAt).getTime();
      return age > 24 * 60 * 60 * 1000;
    }).length;

    const avgResponseTimes = ['2.1h', '4.3h', '1.8h', '3.5h', '2.7h'];

    return (
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
          <div>
            <PageTitle>Broadcasts</PageTitle>
            <PageSubtitle>Campaign management</PageSubtitle>
          </div>
        </div>

        {/* Summary Stats */}
        <StatGrid columns={3}>
          <StatCard
            label="Total Unanswered"
            value={totalUnanswered}
            color={totalUnanswered > 0 ? 'var(--r)' : undefined}
          />
          <StatCard label="Avg Response Time" value="3.2h" />
          <StatCard
            label="SLA Breaches"
            value={slaBreaches}
            color={slaBreaches > 0 ? 'var(--r)' : undefined}
          />
        </StatGrid>

        {/* Operator Performance Table */}
        <Card style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 8 }}>Operator Response Analytics</div>
          <Table headers={['Operator', 'Assigned', 'Responded', 'Avg Time', 'Unresolved']}>
            {operators.map((op, idx) => {
              const assigned = allQueueItems.filter(qi => qi.assigneeUserId === op.id);
              const responded = assigned.filter(qi => qi.status === 'done');
              const unresolved = assigned.filter(qi => qi.status !== 'done').length;
              return (
                <tr key={op.id}>
                  <Td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Avatar initials={op.initials} colorIndex={op.avatarColor} size={20} />
                      <span style={{ fontWeight: 500 }}>{op.name}</span>
                    </div>
                  </Td>
                  <Td>{assigned.length}</Td>
                  <Td>{responded.length}</Td>
                  <Td>{avgResponseTimes[idx % avgResponseTimes.length]}</Td>
                  <Td style={{ color: unresolved > 0 ? 'var(--r)' : undefined, fontWeight: unresolved > 0 ? 600 : 400 }}>
                    {unresolved}
                  </Td>
                </tr>
              );
            })}
            {operators.length === 0 && (
              <tr>
                <Td style={{ textAlign: 'center', color: 'var(--t3)' }}>No operators found</Td>
                <Td>{''}</Td>
                <Td>{''}</Td>
                <Td>{''}</Td>
                <Td>{''}</Td>
              </tr>
            )}
          </Table>
        </Card>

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

  // ── Admin view (default) ──
  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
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
