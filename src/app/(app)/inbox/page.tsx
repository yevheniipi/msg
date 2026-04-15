'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getQueueItems, getQueueStats } from '@/data/queue';
import { PageTitle, PageSubtitle, Tabs, Pill } from '@/components/ui/index';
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

export default function InboxPage() {
  const router = useRouter();
  const { currentUser, currentEntity, getUserById } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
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
  }, [allItems, activeTab, typeFilter, statusFilter, currentUser?.id]);

  const openCount = stats.triage + stats.open;

  return (
    <div style={{ padding: 0 }}>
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
                color: typeFilter === key ? '#fff' : 'var(--t2)',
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
                color: statusFilter === key ? '#fff' : 'var(--t2)',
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
                borderRadius: 8,
                padding: 10,
                marginBottom: 6,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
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
                  {item.counterpartyName}{item.subtitle ? ` · ${item.subtitle}` : ''}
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
