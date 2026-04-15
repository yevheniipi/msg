'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getSpaces, getSpaceParticipants } from '@/data/spaces';
import { getThreads } from '@/data/threads';
import { PageTitle, PageSubtitle, Pill, Button, Tabs, Avatar } from '@/components/ui/index';
import { RadioIcon, ShieldIcon, FolderIcon, MsgIcon } from '@/components/icons/Icons';
import type { Space, SpaceType } from '@/config/types';

const tabs = ['All', 'Direct', 'Projects', 'Deals', 'Broadcasts', 'Archived'];

const tabFilter: Record<number, { type?: SpaceType | SpaceType[]; status?: string }> = {
  0: {},
  1: { type: 'direct' },
  2: { type: 'project' },
  3: { type: 'deal_review' },
  4: { type: 'broadcast_campaign' },
  5: { status: 'archived' },
};

const typeIconMap: Record<string, React.FC<React.SVGProps<SVGSVGElement>>> = {
  deal_review: ShieldIcon,
  project: FolderIcon,
  broadcast_campaign: RadioIcon,
  direct: MsgIcon,
  entity_direct: MsgIcon,
  introduction: FolderIcon,
};

const typePillVariant: Record<string, string> = {
  broadcast_campaign: 'coral',
  deal_review: 'coral',
  project: 'purple',
  direct: 'success',
  entity_direct: 'success',
  introduction: 'pending',
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function SpaceRow({ space, onClick }: { space: Space; onClick: () => void }) {
  const participants = getSpaceParticipants(space.id);
  const threads = getThreads(space.id);
  const Icon = typeIconMap[space.type] || RadioIcon;
  const typeLabel = space.type.replace(/_/g, ' ');
  const participantSummary = participants
    .filter(p => p.type === 'entity')
    .map(p => p.name)
    .slice(0, 3)
    .join(' · ');

  // Get last activity from threads
  const lastActivity = threads.length > 0
    ? threads.reduce((latest, t) =>
        new Date(t.lastActivityAt) > new Date(latest) ? t.lastActivityAt : latest,
      threads[0].lastActivityAt)
    : space.createdAt;

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--w)',
        border: '1px solid var(--b2)',
        borderRadius: 8,
        padding: '10px 14px',
        marginBottom: 6,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        transition: 'background .1s',
      }}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'var(--w)')}
    >
      {/* Icon */}
      <div style={{
        width: 32, height: 32, borderRadius: 6, background: 'var(--bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, color: 'var(--t2)',
      }}>
        <Icon width={16} height={16} />
      </div>

      {/* Center */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 2 }}>{space.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 1 }}>
          <Pill variant={(typePillVariant[space.type] || 'active') as any}>
            {typeLabel}
          </Pill>
        </div>
        {participantSummary && (
          <div style={{ fontSize: 9, color: 'var(--t2)' }}>{participantSummary}</div>
        )}
      </div>

      {/* Right */}
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ marginBottom: 2 }}>
          <Pill variant={space.status === 'active' ? 'success' : 'archived'}>
            {space.status}
          </Pill>
        </div>
        <div style={{ fontSize: 8, color: 'var(--t3)' }}>{formatTime(lastActivity)}</div>
        <div style={{ fontSize: 8, color: 'var(--t2)' }}>
          {threads.length} thread{threads.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}

export default function SpacesPage() {
  const router = useRouter();
  const { storeVersion } = useAuth();
  const [activeTab, setActiveTab] = useState(0);

  const spaces = useMemo(() => {
    const filter = tabFilter[activeTab] || {};
    let all = getSpaces();

    if (filter.status === 'archived') {
      all = all.filter(s => s.status === 'archived');
    } else if (filter.type) {
      const types = Array.isArray(filter.type) ? filter.type : [filter.type];
      all = all.filter(s => types.includes(s.type) && s.status !== 'archived');
    } else {
      // "All" tab: show active only
      all = all.filter(s => s.status !== 'archived');
    }

    return all;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, storeVersion]);

  return (
    <div style={{ padding: '12px 16px', height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <PageTitle>Spaces</PageTitle>
          <PageSubtitle>All communication spaces</PageSubtitle>
        </div>
        <Button variant="primary">+ New Space</Button>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Space list */}
      <div>
        {spaces.map(space => (
          <SpaceRow
            key={space.id}
            space={space}
            onClick={() => router.push(`/spaces/${space.id}`)}
          />
        ))}
        {spaces.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
            No spaces found
          </div>
        )}
      </div>
    </div>
  );
}
