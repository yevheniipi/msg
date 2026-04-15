'use client';

import React, { useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getSpace, getSpaces } from '@/data/spaces';
import { getThreads } from '@/data/threads';
import { getQueueItems } from '@/data/queue';
import { PageTitle, PageSubtitle, BackLink, Card, Pill, Avatar, Button } from '@/components/ui/index';
import { store } from '@/data/store';
import type { Space, Message } from '@/config/types';

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const stagePillVariant: Record<string, string> = {
  Intro: 'active',
  NDA: 'pending',
  'Q&A': 'coral',
  IC: 'purple',
  'Term Sheet': 'pending',
  Close: 'success',
  due_diligence: 'coral',
};

interface DealInfo {
  space: Space;
  entity: { id: string; name: string; initials: string; avatarColor: number; type: string } | undefined;
  threadCount: number;
  unresolvedCount: number;
  stage: string;
}

interface ActivityItem {
  messageId: string;
  time: string;
  authorName: string;
  body: string;
  dealTitle: string;
  dealSpaceId: string;
}

export default function IntroductionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { storeVersion, getEntityById, getUserById } = useAuth();

  const introSpace = useMemo(() => getSpace(id), [id, storeVersion]);

  const dealInfos = useMemo((): DealInfo[] => {
    if (!introSpace) return [];
    const dealSpaces = getSpaces({ type: 'deal_review' });
    const linked = dealSpaces.filter(d => d.metadata.introductionSpaceId === introSpace.id);

    return linked.map(ds => {
      const entity = ds.metadata.counterpartyEntityId
        ? getEntityById(ds.metadata.counterpartyEntityId)
        : undefined;
      const threads = getThreads(ds.id);
      const qaThreads = threads.filter(t => t.type === 'qa');
      const unresolvedCount = qaThreads.filter(
        t => t.qaStatus && !['approved', 'closed'].includes(t.qaStatus),
      ).length;

      return {
        space: ds,
        entity: entity as DealInfo['entity'],
        threadCount: qaThreads.length,
        unresolvedCount,
        stage: ds.metadata.stage || '',
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introSpace, storeVersion]);

  const activityFeed = useMemo((): ActivityItem[] => {
    if (!introSpace) return [];
    const items: ActivityItem[] = [];
    const dealSpaces = getSpaces({ type: 'deal_review' });
    const linked = dealSpaces.filter(d => d.metadata.introductionSpaceId === introSpace.id);

    linked.forEach(ds => {
      const threads = getThreads(ds.id);
      threads.forEach(t => {
        const threadMessages = store.messages
          .filter(m => m.threadId === t.id && m.type === 'external')
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        threadMessages.forEach(m => {
          const author = getUserById(m.authorUserId);
          items.push({
            messageId: m.id,
            time: m.createdAt,
            authorName: author?.name || 'Unknown',
            body: m.body,
            dealTitle: ds.title,
            dealSpaceId: ds.id,
          });
        });
      });
    });

    items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    return items.slice(0, 15);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introSpace, storeVersion]);

  if (!introSpace) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--t3)', fontSize: 11 }}>
        Introduction not found
      </div>
    );
  }

  const prospectName = introSpace.title.replace('Introduction: ', '');

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <BackLink onClick={() => router.push('/introductions')}>← Introductions</BackLink>

      <div style={{ marginBottom: 4 }}>
        <PageTitle>Introduction: {prospectName}</PageTitle>
        <PageSubtitle>
          {dealInfos.length} provider{dealInfos.length !== 1 ? 's' : ''} introduced &middot; Created {formatDate(introSpace.createdAt)}
        </PageSubtitle>
      </div>

      {/* Deal cards grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: 10,
        marginBottom: 16,
      }}>
        {dealInfos.map(deal => (
          <Card key={deal.space.id} style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              {deal.entity && (
                <Avatar
                  initials={deal.entity.initials}
                  colorIndex={deal.entity.avatarColor}
                  size={28}
                />
              )}
              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>
                  {deal.entity?.name || 'Unknown'}
                </div>
                <div style={{ fontSize: 9, color: 'var(--t3)' }}>
                  {deal.entity?.type || 'fund'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              {deal.stage && (
                <Pill variant={(stagePillVariant[deal.stage] || 'pending') as any}>
                  {deal.stage}
                </Pill>
              )}
              <span style={{ fontSize: 9, color: 'var(--t2)' }}>
                {deal.threadCount} Q&A thread{deal.threadCount !== 1 ? 's' : ''}
              </span>
              {deal.unresolvedCount > 0 && (
                <>
                  <span style={{ fontSize: 9, color: 'var(--t3)' }}>&middot;</span>
                  <span style={{ fontSize: 9, color: 'var(--am)' }}>
                    {deal.unresolvedCount} unresolved
                  </span>
                </>
              )}
            </div>

            <Button
              variant="default"
              onClick={() => router.push(`/deals/${deal.space.id}`)}
              style={{ width: '100%', textAlign: 'center' }}
            >
              Open Deal &rarr;
            </Button>
          </Card>
        ))}
      </div>

      {/* Activity feed */}
      <div style={{ marginBottom: 4 }}>
        <h2 style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Recent Activity</h2>
      </div>
      <Card>
        {activityFeed.length === 0 && (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 11 }}>
            No activity yet
          </div>
        )}
        {activityFeed.map(item => (
          <div
            key={item.messageId}
            style={{
              padding: '6px 0',
              borderBottom: '1px solid var(--b)',
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
            }}
          >
            <span style={{ fontSize: 8, color: 'var(--t3)', minWidth: 48, flexShrink: 0, paddingTop: 1 }}>
              {formatTime(item.time)}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 10, marginBottom: 1 }}>
                <span style={{ fontWeight: 500 }}>{item.authorName}</span>
                <span style={{ color: 'var(--t3)', marginLeft: 4, fontSize: 8 }}>
                  in {item.dealTitle}
                </span>
              </div>
              <div style={{
                fontSize: 10, color: 'var(--t2)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {item.body}
              </div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
