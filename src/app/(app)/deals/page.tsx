'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, DEFAULT_PAGE } from '@/context/AuthContext';
import { useOverlay } from '@/context/OverlayContext';
import { getSpaces, getSpaceParticipants, createSpace } from '@/data/spaces';
import { getThreads, createThread } from '@/data/threads';
import { getQueueItems } from '@/data/queue';
import { PageTitle, PageSubtitle, Pill, Button, Card, Input, TextArea, FormLabel, ChipInput } from '@/components/ui/index';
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

// ── Admin/Manager Deal Card ──

function DealCard({ space, onClick }: { space: Space; onClick: () => void }) {
  const participants = getSpaceParticipants(space.id);
  const threads = getThreads(space.id);

  const entityNames = participants
    .filter(p => p.type === 'entity')
    .map(p => p.name);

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{space.title}</div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {stage && (
            <Pill variant={(stagePillVariant[stage] || 'pending') as any}>{stage}</Pill>
          )}
          <Pill variant={space.status === 'active' ? 'success' : 'archived'}>{space.status}</Pill>
        </div>
      </div>

      <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 4 }}>
        {entityNames.length > 0 ? entityNames.join(', ') : 'No participants'}
      </div>

      <div style={{ fontSize: 9, marginBottom: 6 }}>
        <span style={{ color: 'var(--t2)' }}>{threads.length} thread{threads.length !== 1 ? 's' : ''}</span>
        {qaSummaryParts.length > 0 && (
          <span style={{ color: 'var(--t2)' }}> &middot; {qaSummaryParts.join(' \u00b7 ')}</span>
        )}
      </div>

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

// ── Operator Deal Card (chat-style) ──

function OperatorDealCard({ space, onClick }: { space: Space; onClick: () => void }) {
  const threads = getThreads(space.id);
  const participants = getSpaceParticipants(space.id);
  const entityNames = participants.filter(p => p.type === 'entity').map(p => p.name);

  const activeThreads = threads.filter(t => t.status === 'active').length;
  const lastActivity = threads.length > 0
    ? threads.sort((a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime())[0].lastActivityAt
    : space.createdAt;

  const stage = space.metadata.stage || '';

  return (
    <Card onClick={onClick} style={{ cursor: 'pointer', transition: 'box-shadow .1s' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{space.title}</div>
        <span style={{ fontSize: 8, color: 'var(--t3)' }}>{formatTime(lastActivity)}</span>
      </div>
      <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 4 }}>
        {entityNames.join(', ')}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {stage && (
          <Pill variant={(stagePillVariant[stage] || 'pending') as any}>{stage}</Pill>
        )}
        <span style={{ fontSize: 9, color: 'var(--t2)' }}>
          {activeThreads} active thread{activeThreads !== 1 ? 's' : ''}
        </span>
      </div>
    </Card>
  );
}

// ── Main Page ──

export default function DealsPage() {
  const router = useRouter();
  const { currentRole, storeVersion } = useAuth();

  // Redirect non-allowed roles
  useEffect(() => {
    if (currentRole && ['prospect', 'investor', 'participant'].includes(currentRole)) {
      router.replace(DEFAULT_PAGE[currentRole] || '/inbox');
    }
  }, [currentRole, router]);

  const dealSpaces = useMemo(() => {
    return getSpaces({ type: 'deal_review' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion]);

  // Don't render for external roles (redirect is in progress)
  if (currentRole && ['prospect', 'investor', 'participant'].includes(currentRole)) {
    return null;
  }

  // ── Operator view — "Prospect Chats" ──
  if (currentRole === 'operator') {
    return (
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ marginBottom: 4 }}>
          <PageTitle>Prospect Chats</PageTitle>
          <PageSubtitle>Deal-related conversations</PageSubtitle>
        </div>

        <div>
          {dealSpaces.map(space => (
            <OperatorDealCard
              key={space.id}
              space={space}
              onClick={() => router.push(`/deals/${space.id}`)}
            />
          ))}
          {dealSpaces.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
              No deal conversations yet
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Manager view — same as admin but no create button ──
  if (currentRole === 'manager') {
    return (
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
          <div>
            <PageTitle>Deal Review</PageTitle>
            <PageSubtitle>Due diligence and investment review spaces</PageSubtitle>
          </div>
          {/* No create button for manager */}
        </div>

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

  // ── Admin view (default) ──
  return <AdminDealsView dealSpaces={dealSpaces} />;
}

function AdminDealsView({ dealSpaces }: { dealSpaces: Space[] }) {
  const router = useRouter();
  const { currentEntity, refreshStore } = useAuth();
  const { showOverlay } = useOverlay();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [prospectName, setProspectName] = useState('');
  const [prospectEmail, setProspectEmail] = useState('');
  const [spaceTitle, setSpaceTitle] = useState('');
  const [introMessage, setIntroMessage] = useState('');
  const [funds, setFunds] = useState<string[]>(['Meridian Partners']);
  const [channels, setChannels] = useState<string[]>(['#general']);

  const handleNameBlur = () => {
    if (prospectName.trim() && !spaceTitle) {
      setSpaceTitle(`Opportunities for ${prospectName.trim()}`);
    }
  };

  const handleCreate = () => {
    if (!prospectName.trim() || !currentEntity) return;

    const title = spaceTitle.trim() || `Opportunities for ${prospectName.trim()}`;

    const newSpace = createSpace({
      type: 'deal_review',
      title,
      status: 'active',
      metadata: {
        counterpartyEntityId: undefined,
        stage: 'Intro',
        tags: funds,
      },
      participantIds: [{
        type: 'entity',
        id: currentEntity.id,
        role: 'owner',
        joinedAt: new Date().toISOString(),
      }],
    });

    // Create #general thread
    createThread({
      spaceId: newSpace.id,
      title: 'general',
      type: 'general',
      visibility: 'all_participants',
      status: 'active',
      followerUserIds: [],
    });

    // Create per-fund threads
    funds.forEach(fund => {
      createThread({
        spaceId: newSpace.id,
        title: `${fund.toLowerCase().replace(/\s+/g, '-')}-chat`,
        type: 'workstream',
        visibility: 'all_participants',
        status: 'active',
        followerUserIds: [],
      });
    });

    refreshStore();

    showOverlay('Creating Deal Space', `Setting up "${title}"...`, () => {
      router.push(`/deals/${newSpace.id}`);
    });
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <PageTitle>Deal Review</PageTitle>
          <PageSubtitle>Due diligence and investment review spaces</PageSubtitle>
        </div>
        <Button variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New Deal Review</Button>
      </div>

      {showCreateForm && (
        <Card style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>New Deal Review Space</div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Prospect Name</FormLabel>
            <Input
              value={prospectName}
              onChange={e => setProspectName(e.target.value)}
              onBlur={handleNameBlur}
              placeholder="Enter prospect name"
              required
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Prospect Email</FormLabel>
            <Input
              type="email"
              value={prospectEmail}
              onChange={e => setProspectEmail(e.target.value)}
              placeholder="prospect@example.com"
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Space Title</FormLabel>
            <Input
              value={spaceTitle}
              onChange={e => setSpaceTitle(e.target.value)}
              placeholder="Auto-fills from prospect name"
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Intro Message</FormLabel>
            <TextArea
              value={introMessage}
              onChange={e => setIntroMessage(e.target.value)}
              placeholder="Write an introduction message..."
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Fund Companies</FormLabel>
            <ChipInput
              chips={funds}
              onAdd={v => setFunds([...funds, v])}
              onRemove={i => setFunds(funds.filter((_, idx) => idx !== i))}
              placeholder="Add fund..."
              chipClass="fund"
            />
          </div>

          <div style={{ marginBottom: 10 }}>
            <FormLabel>Shared Channels</FormLabel>
            <ChipInput
              chips={channels}
              onAdd={v => setChannels([...channels, v])}
              onRemove={i => setChannels(channels.filter((_, idx) => idx !== i))}
              placeholder="Add channel..."
              chipClass="chan"
            />
          </div>

          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
            <Button onClick={() => setShowCreateForm(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate}>Create &amp; Invite</Button>
          </div>
        </Card>
      )}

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
