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

function ProjectCard({ space, onClick }: { space: Space; onClick: () => void }) {
  const participants = getSpaceParticipants(space.id);
  const threads = getThreads(space.id);

  const entityNames = participants
    .filter(p => p.type === 'entity')
    .map(p => p.name);

  // Get last activity from threads
  const lastActivity = threads.length > 0
    ? threads.reduce((latest, t) =>
        new Date(t.lastActivityAt) > new Date(latest) ? t.lastActivityAt : latest,
      threads[0].lastActivityAt)
    : space.createdAt;

  const tags = space.metadata.tags || [];

  return (
    <Card onClick={onClick} style={{ cursor: 'pointer', transition: 'box-shadow .1s' }}>
      {/* Title + Status */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{space.title}</div>
        <Pill variant={space.status === 'active' ? 'success' : 'archived'}>{space.status}</Pill>
      </div>

      {/* Participants */}
      <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 4 }}>
        {entityNames.length > 0 ? entityNames.join(' \u00b7 ') : 'No participants'}
      </div>

      {/* Thread count + last activity */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 9, color: 'var(--t2)' }}>
          {threads.length} thread{threads.length !== 1 ? 's' : ''}
        </span>
        <span style={{ fontSize: 8, color: 'var(--t3)' }}>
          {formatTime(lastActivity)}
        </span>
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

// ── Participant mobile view ──

function ParticipantProjectCard({ space, onClick }: { space: Space; onClick: () => void }) {
  const participants = getSpaceParticipants(space.id);
  const threads = getThreads(space.id);
  const entityNames = participants
    .filter(p => p.type === 'entity')
    .map(p => p.name);

  return (
    <Card onClick={onClick} style={{ cursor: 'pointer' }}>
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{space.title}</div>
      <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 4 }}>
        {entityNames.length > 0 ? entityNames.join(' \u00b7 ') : 'No participants'}
      </div>
      <div style={{ fontSize: 9, color: 'var(--t2)' }}>
        {threads.length} channel{threads.length !== 1 ? 's' : ''}
      </div>
    </Card>
  );
}

function ParticipantProjectsView() {
  const router = useRouter();
  const { currentEntity, storeVersion } = useAuth();

  const projectSpaces = useMemo(() => {
    if (!currentEntity) return [];
    return getSpaces({ type: 'project' }).filter(space =>
      space.participantIds.some(p => p.id === currentEntity.id)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEntity, storeVersion]);

  return (
    <div style={{ maxWidth: 400, margin: '0 auto' }}>
      <PageTitle>Projects</PageTitle>
      <PageSubtitle>Your project spaces</PageSubtitle>

      {projectSpaces.map(space => (
        <ParticipantProjectCard
          key={space.id}
          space={space}
          onClick={() => router.push(`/projects/${space.id}`)}
        />
      ))}
      {projectSpaces.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          No project spaces yet
        </div>
      )}
    </div>
  );
}

// ── Default admin/manager/operator view ──

function DefaultProjectsView() {
  const router = useRouter();
  const { storeVersion } = useAuth();

  const projectSpaces = useMemo(() => {
    return getSpaces({ type: 'project' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion]);

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <PageTitle>Projects</PageTitle>
          <PageSubtitle>Multi-entity collaboration spaces</PageSubtitle>
        </div>
        <Button variant="primary">+ New Project</Button>
      </div>

      {/* Project cards */}
      <div>
        {projectSpaces.map(space => (
          <ProjectCard
            key={space.id}
            space={space}
            onClick={() => router.push(`/projects/${space.id}`)}
          />
        ))}
        {projectSpaces.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
            No project spaces yet
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { currentRole } = useAuth();

  if (currentRole === 'participant') {
    return <ParticipantProjectsView />;
  }

  return <DefaultProjectsView />;
}
