'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getSpace, getSpaceParticipants } from '@/data/spaces';
import { getThreads, followThread, unfollowThread, isFollowing, canAccessThread } from '@/data/threads';
import { getVisibleMessages, sendMessage } from '@/data/messages';
import { getVisibilityLabel } from '@/lib/permissions';
import { Avatar, Pill, Button, BackLink } from '@/components/ui/index';
import type { Thread, Message } from '@/config/types';

// ── Helpers ──

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatTimeFull(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

const threadTypePillVariant: Record<string, string> = {
  general: 'active',
  workstream: 'purple',
  qa: 'coral',
  decision_log: 'pending',
  announcements: 'danger',
  delivery: 'success',
};

const visibilityPillVariant: Record<string, string> = {
  Shared: 'success',
  Internal: 'pending',
  Restricted: 'danger',
};

// ── Message Bubble ──

function MessageBubble({ message, replyMessage }: {
  message: Message;
  replyMessage?: Message;
}) {
  const { getUserById, getEntityById, currentUser } = useAuth();

  const author = getUserById(message.authorUserId);
  const sentAsEntity = message.sentAsType === 'entity' ? getEntityById(message.sentAsId) : null;
  const isOwn = message.authorUserId === currentUser?.id;
  const isInternal = message.type === 'internal_note';
  const isSystem = message.type === 'system';

  if (isSystem) {
    return (
      <div style={{ textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '4px 0', margin: '4px 0' }}>
        {message.body}
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex', flexDirection: isOwn ? 'row-reverse' : 'row',
      gap: 8, marginBottom: 10, alignItems: 'flex-start',
    }}>
      <Avatar
        initials={author?.initials ?? '?'}
        colorIndex={author?.avatarColor ?? 1}
        size={24}
      />
      <div style={{
        maxWidth: '70%', minWidth: 120,
        background: isInternal ? 'var(--aml)' : isOwn ? 'var(--al)' : 'var(--w)',
        border: isInternal ? '1px solid var(--am)' : '1px solid var(--b2)',
        borderRadius: 8, padding: '6px 10px',
      }}>
        {/* Sender - Entity + User dual identity */}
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
          {isInternal && (
            <Pill variant="pending" style={{ marginLeft: 2 }}>Internal</Pill>
          )}
        </div>

        {/* Reply quote */}
        {replyMessage && (
          <div style={{
            background: 'var(--bg)', borderLeft: '2px solid var(--t3)',
            padding: '3px 6px', marginBottom: 4, borderRadius: 2,
            fontSize: 9, fontStyle: 'italic', color: 'var(--t2)',
          }}>
            {replyMessage.body.slice(0, 80)}{replyMessage.body.length > 80 ? '...' : ''}
          </div>
        )}

        {/* Body */}
        <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
          {message.body}
        </div>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div style={{ marginTop: 3 }}>
            {message.attachments.map(att => (
              <div key={att.id} style={{
                padding: 3, background: 'var(--bg)', borderRadius: 4, fontSize: 8, marginTop: 2,
              }}>
                {att.type === 'file' ? 'PDF' : att.type} &middot; {att.name}
              </div>
            ))}
          </div>
        )}

        {/* Time */}
        <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
          {formatTimeFull(message.createdAt)}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──

// ── Participant Mobile View ──

function ParticipantMessageBubble({ message, replyMessage }: {
  message: Message;
  replyMessage?: Message;
}) {
  const { getUserById, getEntityById, currentUser } = useAuth();

  const author = getUserById(message.authorUserId);
  const sentAsEntity = message.sentAsType === 'entity' ? getEntityById(message.sentAsId) : null;
  const isOwn = message.authorUserId === currentUser?.id;
  const isInternal = message.type === 'internal_note';
  const isSystem = message.type === 'system';

  if (isSystem) {
    return (
      <div style={{ textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '4px 0', margin: '4px 0' }}>
        {message.body}
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex', flexDirection: isOwn ? 'row-reverse' : 'row',
      gap: 8, marginBottom: 10, alignItems: 'flex-start',
    }}>
      <Avatar
        initials={author?.initials ?? '?'}
        colorIndex={author?.avatarColor ?? 1}
        size={24}
      />
      <div style={{
        maxWidth: '70%', minWidth: 120,
        background: isInternal ? 'var(--aml)' : isOwn ? 'var(--al)' : 'var(--w)',
        border: isInternal ? '1px solid var(--am)' : '1px solid var(--b2)',
        borderRadius: 8, padding: '6px 10px',
      }}>
        {/* Sender with entity badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
          {sentAsEntity && (
            <Avatar initials={sentAsEntity.initials} colorIndex={sentAsEntity.avatarColor} size={14} />
          )}
          <span style={{ fontSize: 9, fontWeight: 600 }}>
            {author?.name ?? 'Unknown'}
          </span>
          {sentAsEntity && (
            <Pill variant="purple" style={{ marginLeft: 2 }}>{sentAsEntity.name}</Pill>
          )}
          {isInternal && (
            <Pill variant="pending" style={{ marginLeft: 2 }}>Internal</Pill>
          )}
        </div>

        {/* Reply quote */}
        {replyMessage && (
          <div style={{
            background: 'var(--bg)', borderLeft: '2px solid var(--t3)',
            padding: '3px 6px', marginBottom: 4, borderRadius: 2,
            fontSize: 9, fontStyle: 'italic', color: 'var(--t2)',
          }}>
            {replyMessage.body.slice(0, 80)}{replyMessage.body.length > 80 ? '...' : ''}
          </div>
        )}

        {/* Body */}
        <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
          {message.body}
        </div>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div style={{ marginTop: 3 }}>
            {message.attachments.map(att => (
              <div key={att.id} style={{
                padding: 3, background: 'var(--bg)', borderRadius: 4, fontSize: 8, marginTop: 2,
              }}>
                {att.type === 'file' ? 'PDF' : att.type} &middot; {att.name}
              </div>
            ))}
          </div>
        )}

        {/* Time */}
        <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
          {formatTimeFull(message.createdAt)}
        </div>
      </div>
    </div>
  );
}

function ParticipantProjectDetailView({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { currentUser, currentEntity, getUserById, getEntityById, storeVersion, refreshStore } = useAuth();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  const space = useMemo(() => getSpace(projectId), [projectId, storeVersion]);

  const threads = useMemo(() => {
    if (!currentUser || !currentEntity) return [];
    const all = getThreads(projectId);
    return all.filter(t => canAccessThread(t.id, currentUser.id, currentEntity.id));
  }, [projectId, currentUser, currentEntity, storeVersion]);

  const selectedThread = useMemo(() => {
    if (!selectedThreadId) return null;
    return threads.find(t => t.id === selectedThreadId) || null;
  }, [selectedThreadId, threads]);

  const messages = useMemo(() => {
    if (!selectedThread || !currentUser || !currentEntity) return [];
    return getVisibleMessages(selectedThread.id, currentUser.id, currentEntity.id);
  }, [selectedThread, currentUser, currentEntity, storeVersion]);

  const messagesMap = useMemo(() => {
    const map: Record<string, Message> = {};
    messages.forEach(m => { map[m.id] = m; });
    return map;
  }, [messages]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!selectedThreadId && threads.length > 0) {
      setSelectedThreadId(threads[0].id);
    }
  }, [threads, selectedThreadId]);

  const isAnnouncementChannel = selectedThread
    ? selectedThread.type === 'announcements' || selectedThread.title.toLowerCase().includes('announcement')
    : false;

  const handleSendMessage = () => {
    if (!composerText.trim() || !selectedThread || !currentUser || !currentEntity || isAnnouncementChannel) return;
    sendMessage({
      threadId: selectedThread.id,
      authorUserId: currentUser.id,
      sentAsType: 'entity',
      sentAsId: currentEntity.id,
      body: composerText.trim(),
      type: isInternalNote ? 'internal_note' : 'external',
    });
    setComposerText('');
    refreshStore();
  };

  if (!space || !currentUser || !currentEntity) {
    return (
      <div style={{ maxWidth: 400, margin: '0 auto', padding: 0 }}>
        <BackLink onClick={() => router.push('/projects')}>{'\u2190'} Back to Projects</BackLink>
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          Project space not found
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 400, margin: '0 auto', padding: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <BackLink onClick={() => router.push('/projects')}>{'\u2190'} Back to Projects</BackLink>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{space.title}</div>

      {/* Channel tabs */}
      <div style={{
        display: 'flex', gap: 0, borderBottom: '1px solid var(--b)', marginBottom: 0,
        overflowX: 'auto', flexShrink: 0,
      }}>
        {threads.map((t) => (
          <div
            key={t.id}
            onClick={() => { setSelectedThreadId(t.id); setIsInternalNote(false); }}
            style={{
              padding: '6px 12px', fontSize: 11, cursor: 'pointer', whiteSpace: 'nowrap',
              borderBottom: `2px solid ${t.id === selectedThreadId ? 'var(--a)' : 'transparent'}`,
              color: t.id === selectedThreadId ? 'var(--a)' : 'var(--t2)',
              fontWeight: t.id === selectedThreadId ? 500 : 400,
            }}
          >
            <span style={{ color: 'var(--t3)', fontWeight: 400 }}>#</span>{t.title}
          </div>
        ))}
      </div>

      {/* Thread header with read-only pill for announcements */}
      {selectedThread && isAnnouncementChannel && (
        <div style={{
          padding: '6px 0', display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <Pill variant="danger">Read-only</Pill>
          <span style={{ fontSize: 9, color: 'var(--t3)' }}>Announcements channel</span>
        </div>
      )}

      {/* Messages area */}
      <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '10px 0', minHeight: 0 }}>
        {selectedThread && messages.map(msg => {
          const replyMsg = msg.replyToMessageId ? messagesMap[msg.replyToMessageId] : undefined;
          return (
            <ParticipantMessageBubble
              key={msg.id}
              message={msg}
              replyMessage={replyMsg}
            />
          );
        })}
        {selectedThread && messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
            No messages yet
          </div>
        )}
        {!selectedThread && (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
            Select a channel above
          </div>
        )}
      </div>

      {/* Composer / read-only footer */}
      {selectedThread && (
        <div style={{
          padding: '8px 0', borderTop: '1px solid var(--b2)', flexShrink: 0,
        }}>
          {isAnnouncementChannel ? (
            <div style={{
              padding: '10px 12px', background: 'var(--bg)', borderRadius: 6,
              fontSize: 10, color: 'var(--t3)', textAlign: 'center',
            }}>
              This channel is read-only
            </div>
          ) : (
            <>
              {/* Reply vs Note toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <div
                  onClick={() => setIsInternalNote(false)}
                  style={{
                    fontSize: 10, padding: '3px 10px', borderRadius: 10, cursor: 'pointer',
                    background: !isInternalNote ? 'var(--a)' : 'var(--bg)',
                    color: !isInternalNote ? 'white' : 'var(--t2)',
                    fontWeight: !isInternalNote ? 500 : 400,
                  }}
                >
                  Reply
                </div>
                <div
                  onClick={() => setIsInternalNote(true)}
                  style={{
                    fontSize: 10, padding: '3px 10px', borderRadius: 10, cursor: 'pointer',
                    background: isInternalNote ? 'var(--am)' : 'var(--bg)',
                    color: isInternalNote ? 'white' : 'var(--t2)',
                    fontWeight: isInternalNote ? 500 : 400,
                  }}
                >
                  Note
                </div>
                {isInternalNote && (
                  <span style={{ fontSize: 8, color: 'var(--am)', fontWeight: 500 }}>
                    Only visible to your team
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <textarea
                  value={composerText}
                  onChange={e => setComposerText(e.target.value)}
                  placeholder={isInternalNote ? 'Write an internal note...' : 'Message...'}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  style={{
                    flex: 1, minHeight: 36, maxHeight: 80, border: '1px solid var(--b2)',
                    borderRadius: 6, padding: '6px 10px', fontSize: 11, fontFamily: 'inherit',
                    outline: 'none', resize: 'none',
                    background: isInternalNote ? 'var(--aml)' : 'var(--w)',
                  }}
                />
                <Button
                  variant={isInternalNote ? 'default' : 'primary'}
                  onClick={handleSendMessage}
                  style={{ alignSelf: 'flex-end' }}
                >
                  {isInternalNote ? 'Add Note' : 'Send'}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Default admin/manager/operator View ──

function DefaultProjectDetailView({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { currentUser, currentEntity, currentRole, getUserById, storeVersion, refreshStore } = useAuth();
  const { showToast } = useToast();
  const isManagerReadOnly = currentRole === 'manager';

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  // ── Data ──

  const space = useMemo(() => getSpace(projectId), [projectId, storeVersion]);
  const participants = useMemo(() => getSpaceParticipants(projectId), [projectId, storeVersion]);

  const threads = useMemo(() => {
    if (!currentUser || !currentEntity) return [];
    const all = getThreads(projectId);
    return all.filter(t => canAccessThread(t.id, currentUser.id, currentEntity.id));
  }, [projectId, currentUser, currentEntity, storeVersion]);

  // Selected thread
  const selectedThread = useMemo(() => {
    if (!selectedThreadId) return null;
    return threads.find(t => t.id === selectedThreadId) || null;
  }, [selectedThreadId, threads]);

  // Messages for selected thread
  const messages = useMemo(() => {
    if (!selectedThread || !currentUser || !currentEntity) return [];
    return getVisibleMessages(selectedThread.id, currentUser.id, currentEntity.id);
  }, [selectedThread, currentUser, currentEntity, storeVersion]);

  const messagesMap = useMemo(() => {
    const map: Record<string, Message> = {};
    messages.forEach(m => { map[m.id] = m; });
    return map;
  }, [messages]);

  // Auto-scroll messages
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages]);

  // Auto-select first thread
  useEffect(() => {
    if (!selectedThreadId && threads.length > 0) {
      setSelectedThreadId(threads[0].id);
    }
  }, [threads, selectedThreadId]);

  // ── Handlers ──

  const handleSendMessage = () => {
    if (!composerText.trim() || !selectedThread || !currentUser || !currentEntity) return;
    sendMessage({
      threadId: selectedThread.id,
      authorUserId: currentUser.id,
      sentAsType: 'entity',
      sentAsId: currentEntity.id,
      body: composerText.trim(),
      type: isInternalNote ? 'internal_note' : 'external',
    });
    setComposerText('');
    refreshStore();
  };

  const handleFollow = () => {
    if (!selectedThread || !currentUser) return;
    if (isFollowing(selectedThread.id, currentUser.id)) {
      unfollowThread(selectedThread.id, currentUser.id);
    } else {
      followThread(selectedThread.id, currentUser.id);
    }
    refreshStore();
  };

  // ── Guard ──

  if (!space || !currentUser || !currentEntity) {
    return (
      <div style={{ padding: '12px 16px' }}>
        <BackLink onClick={() => router.push('/projects')}>{'\u2190'} Back to Projects</BackLink>
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          Project space not found
        </div>
      </div>
    );
  }

  const following = selectedThread ? isFollowing(selectedThread.id, currentUser.id) : false;

  // ── Render ──

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{
        padding: '6px 16px', borderBottom: '1px solid var(--b2)', background: 'var(--w)', flexShrink: 0,
      }}>
        <BackLink onClick={() => router.push('/projects')}>{'\u2190'} Back to Projects</BackLink>
      </div>

      {/* Two-column layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '260px 1fr', overflow: 'hidden' }}>

        {/* ── Left Panel ── */}
        <div style={{
          borderRight: '1px solid var(--b2)', background: 'var(--w)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          {/* Project header */}
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--b)' }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{space.title}</div>

            {/* Entity participants with avatars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: -4, marginBottom: 4 }}>
              {participants.filter(p => p.type === 'entity').slice(0, 5).map((p, i) => (
                <Avatar
                  key={p.id}
                  initials={p.initials}
                  colorIndex={p.avatarColor}
                  size={20}
                  style={{ marginLeft: i > 0 ? -4 : 0, border: '1px solid var(--w)' }}
                />
              ))}
              {participants.filter(p => p.type === 'entity').length > 5 && (
                <span style={{ fontSize: 8, color: 'var(--t2)', marginLeft: 4 }}>
                  +{participants.filter(p => p.type === 'entity').length - 5}
                </span>
              )}
            </div>
            <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 6 }}>
              {participants.filter(p => p.type === 'entity').map(p => p.name).join(' \u00b7 ')}
            </div>

            {/* Status pill */}
            <Pill variant={space.status === 'active' ? 'success' : 'archived'}>{space.status}</Pill>
          </div>

          {/* Divider + Workstreams label */}
          <div style={{
            padding: '8px 12px 4px', fontSize: 8, fontWeight: 600, color: 'var(--t3)',
            textTransform: 'uppercase', letterSpacing: '.3px',
          }}>
            Workstreams
          </div>

          {/* Thread list */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {threads.map(thread => {
              const isSelected = thread.id === selectedThreadId;
              const vis = getVisibilityLabel(thread);
              const threadFollowing = isFollowing(thread.id, currentUser.id);
              const restrictedCount = thread.allowedEntityIds?.length;

              return (
                <div
                  key={thread.id}
                  onClick={() => setSelectedThreadId(thread.id)}
                  style={{
                    padding: '8px 12px', cursor: 'pointer',
                    background: isSelected ? 'var(--al)' : 'transparent',
                    borderLeft: isSelected ? '3px solid var(--a)' : '3px solid transparent',
                    borderBottom: '1px solid var(--b)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                    <span style={{
                      fontSize: 11, fontWeight: 500, flex: 1, color: 'var(--a)',
                    }}>
                      <span style={{ color: 'var(--t3)', fontWeight: 400 }}>#</span> {thread.title}
                    </span>
                    {threadFollowing && (
                      <span style={{ fontSize: 10, color: 'var(--am)' }} title="Following">&#9733;</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                    <Pill variant={(threadTypePillVariant[thread.type] || 'active') as any}>
                      {thread.type}
                    </Pill>
                    <Pill variant={(visibilityPillVariant[vis] || 'success') as any}>
                      {vis}
                    </Pill>
                    {thread.visibility === 'restricted' && restrictedCount && (
                      <span style={{ fontSize: 8, color: 'var(--t3)' }}>
                        {restrictedCount} member{restrictedCount !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            {threads.length === 0 && (
              <div style={{ padding: 20, textAlign: 'center', fontSize: 10, color: 'var(--t3)' }}>
                No threads yet
              </div>
            )}
          </div>

          {/* New Thread button (hidden for manager read-only) */}
          {!isManagerReadOnly && (
            <div style={{ padding: '8px 12px', borderTop: '1px solid var(--b)' }}>
              <Button variant="primary" style={{ width: '100%', fontSize: 9 }}>
                + New Thread
              </Button>
            </div>
          )}
        </div>

        {/* ── Right Panel ── */}
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg)' }}>
          {selectedThread ? (
            <>
              {/* Thread header */}
              <div style={{
                padding: '8px 16px', background: 'var(--w)', borderBottom: '1px solid var(--b2)',
                flexShrink: 0,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{selectedThread.title}</span>
                  {isManagerReadOnly && (
                    <Pill variant="pending">Read-only</Pill>
                  )}
                  <Pill variant={(threadTypePillVariant[selectedThread.type] || 'active') as any}>
                    {selectedThread.type}
                  </Pill>
                  {(() => {
                    const vis = getVisibilityLabel(selectedThread);
                    return (
                      <Pill variant={(visibilityPillVariant[vis] || 'success') as any}>{vis}</Pill>
                    );
                  })()}
                  <Button
                    variant={following ? 'primary' : 'default'}
                    onClick={handleFollow}
                    style={{ fontSize: 9, height: 24, padding: '0 8px' }}
                  >
                    {following ? 'Unfollow' : 'Follow'}
                  </Button>
                </div>

                {/* Participants (expandable) */}
                <div
                  onClick={() => setShowParticipants(!showParticipants)}
                  style={{ fontSize: 9, color: 'var(--t2)', cursor: 'pointer' }}
                >
                  {participants.length} participant{participants.length !== 1 ? 's' : ''}
                  <span style={{ marginLeft: 4, fontSize: 8 }}>{showParticipants ? '\u25B2' : '\u25BC'}</span>
                </div>
                {showParticipants && (
                  <div style={{
                    marginTop: 6, padding: '6px 0',
                    display: 'flex', flexWrap: 'wrap', gap: 6,
                  }}>
                    {participants.map(p => (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Avatar initials={p.initials} colorIndex={p.avatarColor} size={18} />
                        <div>
                          <div style={{ fontSize: 9, fontWeight: 500 }}>{p.name}</div>
                          <div style={{ fontSize: 7, color: 'var(--t3)' }}>{p.type}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Messages */}
              <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
                {messages.map(msg => {
                  const replyMsg = msg.replyToMessageId ? messagesMap[msg.replyToMessageId] : undefined;
                  return (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      replyMessage={replyMsg}
                    />
                  );
                })}
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                    No messages yet. Start the conversation.
                  </div>
                )}
              </div>

              {/* Composer (or read-only notice for managers) */}
              {isManagerReadOnly ? (
                <div style={{
                  padding: '12px 16px', borderTop: '1px solid var(--b2)', background: 'var(--w)', flexShrink: 0,
                  textAlign: 'center', fontSize: 11, color: 'var(--t3)',
                }}>
                  Read-only &middot; Monitoring mode
                </div>
              ) : (
                <div style={{
                  padding: '8px 16px', borderTop: '1px solid var(--b2)', background: 'var(--w)', flexShrink: 0,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontSize: 9, color: 'var(--t2)' }}>
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={e => setIsInternalNote(e.target.checked)}
                      />
                      Internal note
                    </label>
                    {isInternalNote && (
                      <span style={{ fontSize: 8, color: 'var(--am)', fontWeight: 500 }}>
                        Only visible to your team
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <textarea
                      value={composerText}
                      onChange={e => setComposerText(e.target.value)}
                      placeholder={isInternalNote ? 'Write an internal note...' : 'Message...'}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      style={{
                        flex: 1, minHeight: 36, maxHeight: 80, border: '1px solid var(--b2)',
                        borderRadius: 6, padding: '6px 10px', fontSize: 11, fontFamily: 'inherit',
                        outline: 'none', resize: 'none',
                        background: isInternalNote ? 'var(--aml)' : 'var(--w)',
                      }}
                    />
                    <Button
                      variant={isInternalNote ? 'default' : 'primary'}
                      onClick={handleSendMessage}
                      style={{ alignSelf: 'flex-end' }}
                    >
                      {isInternalNote ? 'Add Note' : 'Send'}
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--t3)', fontSize: 12,
            }}>
              Select a thread to view messages
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Page (routes by role) ──

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { currentRole } = useAuth();

  if (currentRole === 'participant') {
    return <ParticipantProjectDetailView projectId={projectId} />;
  }

  return <DefaultProjectDetailView projectId={projectId} />;
}
