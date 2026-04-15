'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getSpaces } from '@/data/spaces';
import { getThreads } from '@/data/threads';
import { PageTitle, PageSubtitle, Button, Card, Pill, Avatar } from '@/components/ui/index';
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
  due_diligence: 'coral',
};

interface IntroductionRow {
  space: Space;
  prospectName: string;
  linkedDeals: Space[];
  stages: string[];
  lastActivity: string;
}

export default function IntroductionsPage() {
  const router = useRouter();
  const { storeVersion, getEntityById, getUserById } = useAuth();
  const { showToast } = useToast();

  const introductions = useMemo(() => {
    const introSpaces = getSpaces({ type: 'introduction' });
    const dealSpaces = getSpaces({ type: 'deal_review' });

    return introSpaces.map((introSpace): IntroductionRow => {
      // Find linked deal_review spaces
      const linked = dealSpaces.filter(
        d => d.metadata.introductionSpaceId === introSpace.id,
      );

      // Prospect name from title (strip "Introduction: " prefix)
      const prospectName = introSpace.title.replace('Introduction: ', '');

      // Collect stages
      const stages = linked
        .map(d => d.metadata.stage)
        .filter(Boolean) as string[];

      // Last activity across all linked deals
      let lastAct = introSpace.createdAt;
      linked.forEach(d => {
        const threads = getThreads(d.id);
        threads.forEach(t => {
          if (t.lastActivityAt > lastAct) lastAct = t.lastActivityAt;
        });
      });

      return {
        space: introSpace,
        prospectName,
        linkedDeals: linked,
        stages,
        lastActivity: lastAct,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion]);

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <PageTitle>Introductions</PageTitle>
          <PageSubtitle>Prospect introductions to investment providers</PageSubtitle>
        </div>
        <Button variant="primary" onClick={() => showToast('Coming soon')}>
          + New Introduction
        </Button>
      </div>

      {introductions.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          No introductions yet
        </div>
      )}

      {introductions.map(row => {
        const providerEntities = row.linkedDeals
          .map(d => d.metadata.counterpartyEntityId)
          .filter(Boolean)
          .map(id => getEntityById(id!))
          .filter(Boolean);

        return (
          <Card
            key={row.space.id}
            onClick={() => router.push(`/introductions/${row.space.id}`)}
            style={{ cursor: 'pointer', transition: 'box-shadow .1s' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{row.prospectName}</div>
              <span style={{ fontSize: 8, color: 'var(--t3)' }}>{formatTime(row.lastActivity)}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <div style={{ display: 'flex', gap: -4 }}>
                {providerEntities.map(ent => ent && (
                  <Avatar key={ent.id} initials={ent.initials} colorIndex={ent.avatarColor} size={20} />
                ))}
              </div>
              <span style={{ fontSize: 9, color: 'var(--t2)' }}>
                {providerEntities.length} provider{providerEntities.length !== 1 ? 's' : ''}
              </span>
              <span style={{ fontSize: 9, color: 'var(--t3)' }}>&middot;</span>
              <span style={{ fontSize: 9, color: 'var(--t2)' }}>
                {row.linkedDeals.length} active deal{row.linkedDeals.length !== 1 ? 's' : ''}
              </span>
            </div>

            {row.stages.length > 0 && (
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {row.stages.map((stage, i) => (
                  <Pill key={i} variant={(stagePillVariant[stage] || 'pending') as any}>
                    {stage}
                  </Pill>
                ))}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
