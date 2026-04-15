'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useOverlay } from '@/context/OverlayContext';
import { getSpaces, getSpaceParticipants, createSpace } from '@/data/spaces';
import { getThreads, createThread } from '@/data/threads';
import { getVisibleMessages } from '@/data/messages';
import { PageTitle, PageSubtitle, Pill, Button, Card, Input, FormLabel, ChipInput, Avatar } from '@/components/ui/index';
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

// ── Default admin/operator view ──

function DefaultProjectsView() {
  const router = useRouter();
  const { currentEntity, storeVersion, refreshStore } = useAuth();
  const { showOverlay } = useOverlay();

  const projectSpaces = useMemo(() => {
    return getSpaces({ type: 'project' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion]);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [companies, setCompanies] = useState<string[]>(['EventCo']);
  const [channels, setChannels] = useState<string[]>(['#announcements', '#general']);
  const [groups, setGroups] = useState<string[]>([]);

  const handleCreate = () => {
    if (!projectName.trim() || !currentEntity) return;

    const newSpace = createSpace({
      type: 'project',
      title: projectName.trim(),
      status: 'active',
      metadata: {
        tags: companies,
      },
      participantIds: [{
        type: 'entity',
        id: currentEntity.id,
        role: 'owner',
        joinedAt: new Date().toISOString(),
      }],
    });

    // Create one thread per channel
    channels.forEach(ch => {
      const name = ch.replace(/^#/, '');
      createThread({
        spaceId: newSpace.id,
        title: name,
        type: name === 'announcements' ? 'announcements' : 'general',
        visibility: 'all_participants',
        status: 'active',
        followerUserIds: [],
      });
    });

    refreshStore();

    showOverlay('Creating Project', `Setting up "${projectName.trim()}"...`, () => {
      router.push(`/projects/${newSpace.id}`);
    });
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <PageTitle>Projects</PageTitle>
          <PageSubtitle>Multi-entity collaboration spaces</PageSubtitle>
        </div>
        <Button variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New Project</Button>
      </div>

      {showCreateForm && (
        <Card style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>New Project Space</div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Project Name</FormLabel>
            <Input
              value={projectName}
              onChange={e => setProjectName(e.target.value)}
              placeholder="Enter project name"
              required
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Companies</FormLabel>
            <ChipInput
              chips={companies}
              onAdd={v => setCompanies([...companies, v])}
              onRemove={i => setCompanies(companies.filter((_, idx) => idx !== i))}
              placeholder="Add company..."
              chipClass="co"
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <FormLabel>Channels</FormLabel>
            <ChipInput
              chips={channels}
              onAdd={v => setChannels([...channels, v])}
              onRemove={i => setChannels(channels.filter((_, idx) => idx !== i))}
              placeholder="Add channel..."
              chipClass="chan"
            />
          </div>

          <div style={{ marginBottom: 10 }}>
            <FormLabel>Groups</FormLabel>
            <ChipInput
              chips={groups}
              onAdd={v => setGroups([...groups, v])}
              onRemove={i => setGroups(groups.filter((_, idx) => idx !== i))}
              placeholder="Add group..."
            />
          </div>

          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
            <Button onClick={() => setShowCreateForm(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate}>Create &amp; Invite</Button>
          </div>
        </Card>
      )}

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

// ── Manager 3-column project browser ──

function ManagerProjectBrowser() {
  const { currentUser, currentEntity, getUserById, getEntityById, storeVersion } = useAuth();

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);

  const projectSpaces = useMemo(() => {
    return getSpaces({ type: 'project' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeVersion]);

  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null;
    return projectSpaces.find(s => s.id === selectedProjectId) || null;
  }, [selectedProjectId, projectSpaces]);

  const threads = useMemo(() => {
    if (!selectedProjectId) return [];
    return getThreads(selectedProjectId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId, storeVersion]);

  const selectedThread = useMemo(() => {
    if (!selectedChannelId) return null;
    return threads.find(t => t.id === selectedChannelId) || null;
  }, [selectedChannelId, threads]);

  const messages = useMemo(() => {
    if (!selectedThread || !currentUser || !currentEntity) return [];
    return getVisibleMessages(selectedThread.id, currentUser.id, currentEntity.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedThread, currentUser, currentEntity, storeVersion]);

  // Auto-select first project
  useMemo(() => {
    if (!selectedProjectId && projectSpaces.length > 0) {
      setSelectedProjectId(projectSpaces[0].id);
    }
  }, [projectSpaces, selectedProjectId]);

  // Auto-select first channel when project changes
  useMemo(() => {
    if (threads.length > 0 && (!selectedChannelId || !threads.find(t => t.id === selectedChannelId))) {
      setSelectedChannelId(threads[0].id);
    }
  }, [threads, selectedChannelId]);

  return (
    <div style={{
      margin: '-12px -16px',
      height: 'calc(100vh - 42px)',
      display: 'flex',
      overflow: 'hidden',
      background: 'var(--w)',
    }}>
      {/* Col 1: Project list */}
      <div style={{
        width: 180, minWidth: 180, borderRight: '1px solid var(--b2)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        <div style={{
          padding: '8px 10px', fontSize: 9, fontWeight: 600, color: 'var(--t3)',
          textTransform: 'uppercase', letterSpacing: '.3px', borderBottom: '1px solid var(--b)',
        }}>
          Projects
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {projectSpaces.map(space => {
            const isSelected = space.id === selectedProjectId;
            const participants = getSpaceParticipants(space.id);
            const entityCount = participants.filter(p => p.type === 'entity').length;
            return (
              <div
                key={space.id}
                onClick={() => { setSelectedProjectId(space.id); setSelectedChannelId(null); }}
                style={{
                  padding: '8px 10px', cursor: 'pointer',
                  background: isSelected ? 'var(--al)' : 'transparent',
                  borderLeft: isSelected ? '3px solid var(--a)' : '3px solid transparent',
                  borderBottom: '1px solid var(--b)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 2, color: isSelected ? 'var(--a)' : undefined }}>
                  {space.title}
                </div>
                <div style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {entityCount} entit{entityCount !== 1 ? 'ies' : 'y'}
                </div>
              </div>
            );
          })}
          {projectSpaces.length === 0 && (
            <div style={{ padding: 16, textAlign: 'center', fontSize: 9, color: 'var(--t3)' }}>
              No projects
            </div>
          )}
        </div>
      </div>

      {/* Col 2: Channel list */}
      <div style={{
        width: 220, minWidth: 220, borderRight: '1px solid var(--b2)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        <div style={{
          padding: '8px 10px', fontSize: 9, fontWeight: 600, color: 'var(--t3)',
          textTransform: 'uppercase', letterSpacing: '.3px', borderBottom: '1px solid var(--b)',
        }}>
          {selectedProject ? selectedProject.title : 'Channels'}
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {threads.map(thread => {
            const isSelected = thread.id === selectedChannelId;
            const msgCount = getVisibleMessages(thread.id, currentUser?.id || '', currentEntity?.id || '').length;
            return (
              <div
                key={thread.id}
                onClick={() => setSelectedChannelId(thread.id)}
                style={{
                  padding: '8px 10px', cursor: 'pointer',
                  background: isSelected ? 'var(--al)' : 'transparent',
                  borderLeft: isSelected ? '3px solid var(--a)' : '3px solid transparent',
                  borderBottom: '1px solid var(--b)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 2, color: isSelected ? 'var(--a)' : undefined }}>
                  <span style={{ color: 'var(--t3)', fontWeight: 400 }}>#</span> {thread.title}
                </div>
                <div style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {msgCount} message{msgCount !== 1 ? 's' : ''}
                </div>
              </div>
            );
          })}
          {selectedProjectId && threads.length === 0 && (
            <div style={{ padding: 16, textAlign: 'center', fontSize: 9, color: 'var(--t3)' }}>
              No channels
            </div>
          )}
          {!selectedProjectId && (
            <div style={{ padding: 16, textAlign: 'center', fontSize: 9, color: 'var(--t3)' }}>
              Select a project
            </div>
          )}
        </div>
      </div>

      {/* Col 3: Messages */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
        background: 'var(--bg)',
      }}>
        {selectedThread ? (
          <>
            <div style={{
              padding: '8px 12px', background: 'var(--w)', borderBottom: '1px solid var(--b2)', flexShrink: 0,
            }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                <span style={{ color: 'var(--t3)', fontWeight: 400 }}>#</span> {selectedThread.title}
              </span>
              <Pill variant="pending" style={{ marginLeft: 8 }}>Read-only</Pill>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>
              {messages.map(msg => {
                const author = getUserById(msg.authorUserId);
                const sentAsEntity = msg.sentAsType === 'entity' ? getEntityById(msg.sentAsId) : null;
                const isSystem = msg.type === 'system';

                if (isSystem) {
                  return (
                    <div key={msg.id} style={{ textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '4px 0', margin: '4px 0' }}>
                      {msg.body}
                    </div>
                  );
                }

                return (
                  <div key={msg.id} style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'flex-start' }}>
                    <Avatar
                      initials={author?.initials ?? '?'}
                      colorIndex={author?.avatarColor ?? 1}
                      size={24}
                    />
                    <div style={{
                      maxWidth: '70%', minWidth: 120,
                      background: msg.type === 'internal_note' ? 'var(--aml)' : 'var(--w)',
                      border: msg.type === 'internal_note' ? '1px solid var(--am)' : '1px solid var(--b2)',
                      borderRadius: 8, padding: '6px 10px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                        {sentAsEntity && (
                          <Avatar initials={sentAsEntity.initials} colorIndex={sentAsEntity.avatarColor} size={14} />
                        )}
                        <span style={{ fontSize: 9, fontWeight: 600 }}>
                          {sentAsEntity ? sentAsEntity.name : author?.name ?? 'Unknown'}
                        </span>
                        {sentAsEntity && author && (
                          <span style={{ fontSize: 8, color: 'var(--t3)' }}>({author.name})</span>
                        )}
                        {msg.type === 'internal_note' && (
                          <Pill variant="pending" style={{ marginLeft: 2 }}>Internal</Pill>
                        )}
                      </div>
                      <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{msg.body}</div>
                      <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
                        {new Date(msg.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                  No messages in this channel
                </div>
              )}
            </div>
            <div style={{
              padding: '10px 12px', borderTop: '1px solid var(--b2)', background: 'var(--w)',
              textAlign: 'center', fontSize: 11, color: 'var(--t3)', flexShrink: 0,
            }}>
              Read-only &middot; Monitoring mode
            </div>
          </>
        ) : (
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--t3)', fontSize: 12,
          }}>
            Select a channel to view messages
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

  if (currentRole === 'manager') {
    return <ManagerProjectBrowser />;
  }

  return <DefaultProjectsView />;
}
