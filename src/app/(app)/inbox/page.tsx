'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getStore } from '@/data/store';
import { getQueueItems, getQueueStats } from '@/data/queue';
import { getMessages } from '@/data/messages';
import { PageTitle, PageSubtitle, Tabs, Pill, Avatar, Card } from '@/components/ui/index';
import type { QueueItem, QueueStatus } from '@/config/types';

type TabFilter = 'all' | 'assigned_to_me' | 'unassigned' | 'mentions';
type TypeFilter = 'all' | 'broadcast_reply' | 'deal_review' | 'qa_question';
type StatusFilter = 'all' | QueueStatus;

const typeLabels: Record<TypeFilter, string> = {
  all: 'All',
  broadcast_reply: 'Broadcast',
  deal_review: 'Deal',
  qa_question: 'Q&A',
};

const statusLabels: Record<StatusFilter, string> = {
  all: 'All',
  triage: 'Triage',
  open: 'Open',
  pending: 'Pending',
  done: 'Done',
};

const typeColors: Record<string, string> = {
  broadcast_reply: 'var(--co)',
  deal_review: 'var(--p)',
  qa_question: 'var(--a)',
};

const statusVariants: Record<string, string> = {
  triage: 'danger',
  open: 'active',
  pending: 'pending',
  done: 'archived',
};

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d`;
}

// ── Investor Inbox View ──

function InvestorInboxView() {
  const router = useRouter();
  const { currentUser, currentEntity, getEntityById, storeVersion } = useAuth();
  const store = getStore();

  const deliveryConversations = useMemo(() => {
    if (!currentUser || !currentEntity) return [];

    // Find delivery threads where recipient matches current user or entity
    const deliveries = store.deliveries.filter(
      (d) => d.recipientId === currentUser.id || d.recipientId === currentEntity.id
    );

    return deliveries.map((delivery) => {
      const thread = store.threads.find((t) => t.id === delivery.deliveryThreadId);
      const campaign = store.campaigns.find((c) => c.id === delivery.campaignId);
      const senderEntity = campaign ? getEntityById(campaign.senderEntityId) : null;
      const msgs = thread ? getMessages(thread.id) : [];
      const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
      const hasReply = delivery.lastReplyAt != null;

      return {
        delivery,
        thread,
        campaign,
        senderEntity,
        lastMsg,
        hasReply,
      };
    }).filter((c) => c.thread != null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, currentEntity, storeVersion]);

  return (
    <div style={{ maxWidth: 400, margin: '0 auto' }}>
      <PageTitle>Inbox</PageTitle>
      <PageSubtitle>{deliveryConversations.length} conversation{deliveryConversations.length !== 1 ? 's' : ''}</PageSubtitle>

      {deliveryConversations.length === 0 && (
        <div style={{ textAlign: 'center', padding: 30, color: 'var(--t3)', fontSize: 11 }}>
          No messages yet
        </div>
      )}

      {deliveryConversations.map((conv) => {
        const { delivery, thread, campaign, senderEntity, lastMsg, hasReply } = conv;
        if (!thread) return null;

        return (
          <Card
            key={delivery.id}
            onClick={() => router.push(`/spaces/${thread.spaceId}/threads/${thread.id}`)}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {senderEntity && (
                <Avatar
                  initials={senderEntity.initials}
                  colorIndex={senderEntity.avatarColor}
                  size={32}
                />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 1 }}>
                  {senderEntity?.name ?? 'Unknown'}
                </div>
                <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 2 }}>
                  {campaign?.title ?? 'Broadcast'}
                </div>
                {lastMsg && (
                  <div style={{
                    fontSize: 9, color: 'var(--t3)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {lastMsg.body.slice(0, 80)}{lastMsg.body.length > 80 ? '...' : ''}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                <Pill variant={hasReply ? 'success' : 'active'}>
                  {hasReply ? 'Active' : 'New'}
                </Pill>
                <span style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {formatTime(thread.lastActivityAt)}
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ── Default Queue Inbox View (admin/manager/operator) ──

function QueueInboxView() {
  const router = useRouter();
  const { currentUser, currentEntity, currentRole, getUserById } = useAuth();
  const [activeTab, setActiveTab] = useState(() => {
    // Operator defaults to "Assigned to me"
    return currentRole === 'operator' ? 1 : 0;
  });
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const entityId = currentEntity?.id ?? '';

  const stats = useMemo(() => getQueueStats(entityId), [entityId]);

  const allItems = useMemo(() => getQueueItems(entityId), [entityId]);

  const tabFilters: TabFilter[] = ['all', 'assigned_to_me', 'unassigned', 'mentions'];

  const filteredItems = useMemo(() => {
    let items = allItems;

    // Tab filter
    const tab = tabFilters[activeTab];
    if (tab === 'assigned_to_me') {
      items = items.filter((qi) => qi.assigneeUserId === currentUser?.id);
    } else if (tab === 'unassigned') {
      items = items.filter((qi) => !qi.assigneeUserId);
    }
    // 'mentions' and 'all' show everything (mentions would need mention data)

    // Type filter
    if (typeFilter !== 'all') {
      items = items.filter((qi) => qi.type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      items = items.filter((qi) => qi.status === statusFilter);
    }

    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allItems, activeTab, typeFilter, statusFilter, currentUser?.id]);

  const openCount = stats.triage + stats.open;

  return (
    <div>
      <PageTitle>Inbox</PageTitle>
      <PageSubtitle>
        {openCount} open &middot; {stats.unassigned} unassigned &middot; {stats.pending} pending
      </PageSubtitle>

      <Tabs
        tabs={['All', 'Assigned to me', 'Unassigned', 'Mentions']}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Filter row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Type filter pills */}
        <div style={{ display: 'flex', gap: 4 }}>
          {(Object.keys(typeLabels) as TypeFilter[]).map((key) => (
            <div
              key={key}
              onClick={() => setTypeFilter(key)}
              style={{
                fontSize: 10,
                padding: '3px 10px',
                borderRadius: 10,
                cursor: 'pointer',
                background: typeFilter === key ? 'var(--a)' : 'var(--bg)',
                color: typeFilter === key ? 'white' : 'var(--t2)',
                fontWeight: typeFilter === key ? 500 : 400,
              }}
            >
              {typeLabels[key]}
            </div>
          ))}
        </div>

        {/* Status filter pills */}
        <div style={{ display: 'flex', gap: 4 }}>
          {(Object.keys(statusLabels) as StatusFilter[]).map((key) => (
            <div
              key={key}
              onClick={() => setStatusFilter(key)}
              style={{
                fontSize: 10,
                padding: '3px 10px',
                borderRadius: 10,
                cursor: 'pointer',
                background: statusFilter === key ? 'var(--a)' : 'var(--bg)',
                color: statusFilter === key ? 'white' : 'var(--t2)',
                fontWeight: statusFilter === key ? 500 : 400,
              }}
            >
              {statusLabels[key]}
            </div>
          ))}
        </div>
      </div>

      {/* Queue items list */}
      <div>
        {filteredItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: 30, color: 'var(--t3)', fontSize: 11 }}>
            No items match the current filters
          </div>
        )}
        {filteredItems.map((item) => {
          const assignee = item.assigneeUserId ? getUserById(item.assigneeUserId) : null;
          const isHighPriority = item.priority === 'high' || item.priority === 'urgent';

          return (
            <div
              key={item.id}
              onClick={() => router.push(`/spaces/${item.linkedSpaceId}/threads/${item.linkedThreadId}`)}
              style={{
                background: 'var(--w)',
                border: '1px solid var(--b2)',
                borderRadius: 6,
                padding: '8px 10px',
                marginBottom: 4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {/* Type dot */}
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: typeColors[item.type] || 'var(--t3)',
                  flexShrink: 0,
                }}
              />

              {/* Center content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 1 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 1 }}>
                  {item.counterpartyName}{item.subtitle ? ` \u00b7 ${item.subtitle}` : ''}
                </div>
                {item.lastMessagePreview && (
                  <div
                    style={{
                      fontSize: 9,
                      color: 'var(--t3)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.lastMessagePreview}
                  </div>
                )}
              </div>

              {/* Right side */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                <Pill variant={(statusVariants[item.status] || 'active') as any}>
                  {statusLabels[item.status] || item.status}
                </Pill>
                <div style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {assignee ? assignee.name : 'Unassigned'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 8, color: 'var(--t3)' }}>
                    {formatTime(item.updatedAt)}
                  </span>
                  {isHighPriority && (
                    <div
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: 'var(--r)',
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Inbox Page (routes to correct view by role) ──

export default function InboxPage() {
  const { currentRole } = useAuth();

  if (currentRole === 'investor') {
    return <InvestorInboxView />;
  }

  return <QueueInboxView />;
}
