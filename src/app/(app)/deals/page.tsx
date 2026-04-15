'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getSpaces, getSpaceParticipants } from '@/data/spaces';
import { getThreads } from '@/data/threads';
import { PageTitle, PageSubtitle, Pill, Button, Card } from '@/components/ui/index';
import type { Space } from '@/config/types';

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const stagePillVariant: Record<string, string> = {
  Intro: 'active',
  NDA: 'pending',
  'Q&A': 'coral',
  IC: 'purple',
  'Term Sheet': 'pending',
  Close: 'success',
};

function DealCard({ space, onClick }: { space: Space; onClick: () => void }) {
  const participants = getSpaceParticipants(space.id);
  const threads = getThreads(space.id);

  const entityNames = participants
    .filter(p => p.type === 'entity')
    .map(p => p.name);

  // Count threads by qaStatus
  const qaStatusCounts: Record<string, number> = {};
  threads.forEach(t => {
    if (t.qaStatus) {
      qaStatusCounts[t.qaStatus] = (qaStatusCounts[t.qaStatus] || 0) + 1;
    }
  });

  const qaSummaryParts: string[] = [];
  if (qaStatusCounts['new']) qaSummaryParts.push(`${qaStatusCounts['new']} new`);
  if (qaStatusCounts['in_review']) qaSummaryParts.push(`${qaStatusCounts['in_review']} in review`);
  if (qaStatusCounts['answer_proposed']) qaSummaryParts.push(`${qaStatusCounts['answer_proposed']} proposed`);
  if (qaStatusCounts['approved']) qaSummaryParts.push(`${qaStatusCounts['approved']} approved`);
  if (qaStatusCounts['closed']) qaSummaryParts.push(`${qaStatusCounts['closed']} closed`);

  const stage = space.metadata.stage || '';
  const tags = space.metadata.tags || [];

  return (
    <Card onClick={onClick} style={{ cursor: 'pointer', transition: 'box-shadow .1s' }}>
      {/* Title + Stage */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{space.title}</div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {stage && (
            <Pill variant={(stagePillVariant[stage] || 'pending') as any}>{stage}</Pill>
          )}
          <Pill variant={space.status === 'active' ? 'success' : 'archived'}>{space.status}</Pill>
        </div>
      </div>

      {/* Participants */}
      <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 4 }}>
        {entityNames.length > 0 ? entityNames.join(', ') : 'No participants'}
      </div>

      {/* Thread count + Q&A summary */}
      <div style={{ fontSize: 9, marginBottom: 6 }}>
        <span style={{ color: 'var(--t2)' }}>{threads.length} thread{threads.length !== 1 ? 's' : ''}</span>
        {qaSummaryParts.length > 0 && (
          <span style={{ color: 'var(--t2)' }}> &middot; {qaSummaryParts.join(' \u00b7 ')}</span>
        )}
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          {tags.map(tag => (
            <span key={tag} style={{
              fontSize: 8, padding: '1px 5px', borderRadius: 3,
              background: 'var(--bg)', color: 'var(--t2)', fontWeight: 500,
            }}>{tag}</span>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function DealsPage() {
  const router = useRouter();
  const { storeVersion } = useAuth();

  const dealSpaces = useMemo(() => {
    return getSpaces({ type: 'deal_review' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion]);

  return (
    <div style={{ padding: '12px 16px', height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <PageTitle>Deal Review</PageTitle>
          <PageSubtitle>Due diligence and investment review spaces</PageSubtitle>
        </div>
        <Button variant="primary">+ New Deal Review</Button>
      </div>

      {/* Deal cards */}
      <div>
        {dealSpaces.map(space => (
          <DealCard
            key={space.id}
            space={space}
            onClick={() => router.push(`/deals/${space.id}`)}
          />
        ))}
        {dealSpaces.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
            No deal review spaces yet
          </div>
        )}
      </div>
    </div>
  );
}
