'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getSpace, getSpaceParticipants, ResolvedParticipant } from '@/data/spaces';
import { getThreads, followThread, unfollowThread, isFollowing, canAccessThread } from '@/data/threads';
import { getVisibleMessages, sendMessage } from '@/data/messages';
import { getVisibilityLabel } from '@/lib/permissions';
import { Avatar, Pill, Button } from '@/components/ui/index';
import { SendIcon } from '@/components/icons/Icons';
import type { Space, Thread, Message } from '@/config/types';

// --- Type helpers ---

const typeIcons: Record<string, string> = {
  deal_review: 'shield',
  project: 'folder',
  broadcast_campaign: 'radio',
  direct: 'msg',
  entity_direct: 'msg',
  introduction: 'users',
};

const typePillVariant: Record<string, string> = {
  broadcast_campaign: 'coral',
  deal_review: 'coral',
  project: 'purple',
  direct: 'success',
  entity_direct: 'success',
  introduction: 'pending',
};

const threadTypePillVariant: Record<string, string> = {
  general: 'active',
  workstream: 'purple',
  qa: 'coral',
  decision_log: 'pending',
  announcements: 'danger',
  delivery: 'success',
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

// --- Message Bubble ---

function MessageBubble({
  message,
  isOutgoing,
  replyMessage,
  authorUser,
  authorEntity,
}: {
  message: Message;
  isOutgoing: boolean;
  replyMessage?: Message;
  authorUser?: { name: string; initials: string; avatarColor: number };
  authorEntity?: { name: string; initials: string; avatarColor: number };
}) {
  if (message.type === 'system') {
    return (
      <div style={{ textAlign: 'center', fontSize: 8, color: 'var(--t3)', margin: '6px 0' }}>
        {message.body}
      </div>
    );
  }

  const isInternal = message.type === 'internal_note';

  return (
    <div style={{
      display: 'flex',
      justifyContent: isOutgoing ? 'flex-end' : 'flex-start',
      marginBottom: 4,
    }}>
      <div style={{
        maxWidth: '78%',
        padding: '6px 10px',
        fontSize: 11,
        lineHeight: 1.4,
        borderRadius: isOutgoing ? '8px 2px 8px 8px' : '2px 8px 8px 8px',
        background: isInternal
          ? 'var(--aml)'
          : isOutgoing
            ? 'var(--al)'
            : 'var(--w)',
        border: isInternal
          ? '1px solid var(--am)'
          : isOutgoing
            ? 'none'
            : '1px solid var(--b2)',
      }}>
        {/* Internal note label */}
        {isInternal && (
          <div style={{
            fontSize: 7, color: 'var(--am)', fontWeight: 600, marginBottom: 2,
            display: 'flex', alignItems: 'center', gap: 3,
          }}>
            <span style={{ fontSize: 9 }}>&#128274;</span> Internal note
          </div>
        )}

        {/* Author header */}
        {!isOutgoing && (authorEntity || authorUser) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
            {authorEntity && (
              <Avatar initials={authorEntity.initials} colorIndex={authorEntity.avatarColor} size={16} />
            )}
            <div>
              {authorEntity && (
                <span style={{ fontSize: 9, fontWeight: 600, color: 'var(--a)' }}>
                  {authorEntity.name}
                </span>
              )}
              {authorUser && (
                <span style={{ fontSize: 8, color: 'var(--t2)', marginLeft: authorEntity ? 4 : 0 }}>
                  {authorUser.name}
                </span>
              )}
            </div>
          </div>
        )}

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
        <div style={{ whiteSpace: 'pre-line' }}>{message.body}</div>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div style={{ marginTop: 3 }}>
            {message.attachments.map(att => (
              <div key={att.id} style={{
                padding: 3, background: 'var(--bg)', borderRadius: 4, fontSize: 8, marginTop: 2,
              }}>
                {att.type === 'file' ? 'PDF' : att.type} · {att.name}
              </div>
            ))}
          </div>
        )}

        {/* Time */}
        <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 2 }}>
          {formatTime(message.createdAt)}
        </div>
      </div>
    </div>
  );
}

// --- Message Composer ---

function MessageComposer({
  threadId,
  onSend,
}: {
  threadId: string;
  onSend: () => void;
}) {
  const { currentUser, currentEntity, refreshStore } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isInternalNote, setIsInternalNote] = useState(false);

  const handleSend = () => {
    if (!inputRef.current || !inputRef.current.value.trim() || !currentUser || !currentEntity) return;

    sendMessage({
      threadId,
      authorUserId: currentUser.id,
      sentAsType: 'entity',
      sentAsId: currentEntity.id,
      body: inputRef.current.value.trim(),
      type: isInternalNote ? 'internal_note' : 'external',
    });

    inputRef.current.value = '';
    refreshStore();
    onSend();
  };

  return (
    <div style={{
      padding: '6px 10px',
      background: isInternalNote ? 'var(--aml)' : 'var(--w)',
      borderTop: '1px solid var(--b)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
        <div
          onClick={() => setIsInternalNote(!isInternalNote)}
          style={{
            fontSize: 8, cursor: 'pointer', fontWeight: 500,
            padding: '2px 6px', borderRadius: 3,
            background: isInternalNote ? 'var(--am)' : 'var(--bg)',
            color: isInternalNote ? 'white' : 'var(--t2)',
          }}
        >
          {isInternalNote ? '&#128274; Internal note' : '&#128274; Internal'}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        <input
          ref={inputRef}
          placeholder={isInternalNote ? 'Write an internal note...' : 'Message...'}
          onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
          style={{
            flex: 1, height: 28, border: '1px solid var(--b2)', borderRadius: 14,
            padding: '0 10px', fontSize: 11, fontFamily: 'inherit', outline: 'none',
            background: isInternalNote ? 'var(--aml)' : 'var(--w)',
          }}
        />
        <div onClick={handleSend} style={{
          width: 28, height: 28, borderRadius: '50%', background: 'var(--a)',
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0,
        }}>
          <SendIcon />
        </div>
      </div>
    </div>
  );
}

// --- Thread List Panel ---

function ThreadListPanel({
  space,
  threads,
  participants,
  selectedThreadId,
  onSelectThread,
  currentUserId,
}: {
  space: Space;
  threads: Thread[];
  participants: ResolvedParticipant[];
  selectedThreadId: string | null;
  onSelectThread: (id: string) => void;
  currentUserId: string;
}) {
  const spaceTypeLabel = space.type.replace(/_/g, ' ');
  const visLabel = threads.length > 0 ? 'Shared' : 'Shared';

  return (
    <div style={{
      width: 280, borderRight: '1px solid var(--b2)', display: 'flex',
      flexDirection: 'column', background: 'var(--w)', overflow: 'hidden',
    }}>
      {/* Space header */}
      <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--b)' }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{space.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
          <Pill variant={(typePillVariant[space.type] || 'active') as any}>
            {spaceTypeLabel}
          </Pill>
          <Pill variant={space.status === 'active' ? 'success' : 'archived'}>
            {space.status}
          </Pill>
        </div>
        {/* Participants */}
        <div style={{ display: 'flex', alignItems: 'center', gap: -4, marginBottom: 6 }}>
          {participants.slice(0, 5).map((p, i) => (
            <Avatar
              key={p.id}
              initials={p.initials}
              colorIndex={p.avatarColor}
              size={20}
              style={{ marginLeft: i > 0 ? -4 : 0, border: '1px solid var(--w)' }}
            />
          ))}
          {participants.length > 5 && (
            <span style={{ fontSize: 8, color: 'var(--t2)', marginLeft: 4 }}>
              +{participants.length - 5}
            </span>
          )}
        </div>
        {/* Visibility */}
        <div style={{
          fontSize: 8, color: 'var(--t2)', background: 'var(--bg)',
          padding: '1px 6px', borderRadius: 3, display: 'inline-block', marginBottom: 6,
        }}>
          Shared
        </div>
        {/* Actions */}
        <div style={{ display: 'flex', gap: 4 }}>
          <Button variant="primary" style={{ fontSize: 9, height: 24, padding: '0 8px' }}>
            + New thread
          </Button>
          <Button style={{ fontSize: 9, height: 24, padding: '0 8px' }}>
            Archive space
          </Button>
        </div>
      </div>

      {/* Thread list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {threads.map(thread => {
          const isSelected = thread.id === selectedThreadId;
          const following = isFollowing(thread.id, currentUserId);
          const vis = getVisibilityLabel(thread);
          const replyCount = thread.followerUserIds.length;

          return (
            <div
              key={thread.id}
              onClick={() => onSelectThread(thread.id)}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                background: isSelected ? 'var(--al)' : 'transparent',
                borderLeft: isSelected ? '3px solid var(--a)' : '3px solid transparent',
                borderBottom: '1px solid var(--b)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                <span style={{ fontSize: 11, fontWeight: 500, flex: 1 }}>
                  {thread.title}
                </span>
                {following && (
                  <span style={{ fontSize: 10, color: 'var(--am)' }} title="Following">&#9733;</span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Pill variant={(threadTypePillVariant[thread.type] || 'active') as any}>
                  {thread.type}
                </Pill>
                {vis !== 'Shared' && (
                  <Pill variant={vis === 'Internal' ? 'pending' : 'danger'}>
                    {vis}
                  </Pill>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <span style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {formatTime(thread.lastActivityAt)}
                </span>
                <span style={{ fontSize: 8, color: 'var(--t2)' }}>
                  {replyCount} follower{replyCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          );
        })}
        {threads.length === 0 && (
          <div style={{ padding: 20, textAlign: 'center', fontSize: 10, color: 'var(--t3)' }}>
            No threads in this space
          </div>
        )}
      </div>
    </div>
  );
}

// --- Thread Content Panel ---

function ThreadContentPanel({
  thread,
  space,
}: {
  thread: Thread;
  space: Space;
}) {
  const { currentUser, currentEntity, getUserById, getEntityById, refreshStore, storeVersion } = useAuth();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [, setRefresh] = useState(0);

  const messages = useMemo(() => {
    if (!currentUser || !currentEntity) return [];
    return getVisibleMessages(thread.id, currentUser.id, currentEntity.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread.id, currentUser, currentEntity, storeVersion]);

  const messagesMap = useMemo(() => {
    const map: Record<string, Message> = {};
    messages.forEach(m => { map[m.id] = m; });
    return map;
  }, [messages]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages]);

  if (!currentUser || !currentEntity) return null;

  const following = isFollowing(thread.id, currentUser.id);
  const vis = getVisibilityLabel(thread);
  const participants = getSpaceParticipants(space.id);

  const handleFollow = () => {
    if (following) {
      unfollowThread(thread.id, currentUser.id);
    } else {
      followThread(thread.id, currentUser.id);
    }
    refreshStore();
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Thread header */}
      <div style={{
        padding: '8px 12px', background: 'var(--w)', borderBottom: '1px solid var(--b)',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{thread.title}</span>
            <Pill variant={(threadTypePillVariant[thread.type] || 'active') as any}>
              {thread.type}
            </Pill>
            <Pill variant={vis === 'Shared' ? 'success' : vis === 'Internal' ? 'pending' : 'danger'}>
              {vis}
            </Pill>
          </div>
          <div style={{ fontSize: 8, color: 'var(--t3)', marginTop: 1 }}>
            {participants.length} participant{participants.length !== 1 ? 's' : ''}
          </div>
        </div>
        <Button
          variant={following ? 'primary' : 'default'}
          onClick={handleFollow}
          style={{ fontSize: 9, height: 24, padding: '0 8px' }}
        >
          {following ? 'Unfollow' : 'Follow'}
        </Button>
      </div>

      {/* Messages */}
      <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
        {messages.map(msg => {
          const authorUser = getUserById(msg.authorUserId);
          const authorEntity = msg.sentAsType === 'entity' ? getEntityById(msg.sentAsId) : undefined;
          const isOutgoing = msg.sentAsType === 'entity'
            ? msg.sentAsId === currentEntity.id
            : msg.authorUserId === currentUser.id;
          const replyMsg = msg.replyToMessageId ? messagesMap[msg.replyToMessageId] : undefined;

          return (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOutgoing={isOutgoing}
              replyMessage={replyMsg}
              authorUser={authorUser ? { name: authorUser.name, initials: authorUser.initials, avatarColor: authorUser.avatarColor } : undefined}
              authorEntity={authorEntity ? { name: authorEntity.name, initials: authorEntity.initials, avatarColor: authorEntity.avatarColor } : undefined}
            />
          );
        })}
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', fontSize: 10, color: 'var(--t3)', padding: 40 }}>
            No messages yet. Start the conversation.
          </div>
        )}
      </div>

      {/* Composer */}
      <MessageComposer
        threadId={thread.id}
        onSend={() => setRefresh(r => r + 1)}
      />
    </div>
  );
}

// --- Main SpaceView ---

interface SpaceViewProps {
  spaceId: string;
  defaultThreadId?: string;
}

export function SpaceView({ spaceId, defaultThreadId }: SpaceViewProps) {
  const { currentUser, currentEntity, storeVersion } = useAuth();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(defaultThreadId || null);

  const space = useMemo(() => getSpace(spaceId), [spaceId, storeVersion]);
  const participants = useMemo(() => getSpaceParticipants(spaceId), [spaceId, storeVersion]);

  const threads = useMemo(() => {
    if (!currentUser || !currentEntity) return [];
    const all = getThreads(spaceId);
    return all.filter(t => canAccessThread(t.id, currentUser.id, currentEntity.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spaceId, currentUser, currentEntity, storeVersion]);

  // Auto-select first thread if none selected
  useEffect(() => {
    if (!selectedThreadId && threads.length > 0) {
      setSelectedThreadId(threads[0].id);
    }
  }, [threads, selectedThreadId]);

  // Update selection when defaultThreadId changes
  useEffect(() => {
    if (defaultThreadId) {
      setSelectedThreadId(defaultThreadId);
    }
  }, [defaultThreadId]);

  if (!space || !currentUser || !currentEntity) {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontSize: 12, color: 'var(--t3)' }}>
        Space not found
      </div>
    );
  }

  const selectedThread = threads.find(t => t.id === selectedThreadId) || null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', height: '100%' }}>
      <ThreadListPanel
        space={space}
        threads={threads}
        participants={participants}
        selectedThreadId={selectedThreadId}
        onSelectThread={setSelectedThreadId}
        currentUserId={currentUser.id}
      />
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {selectedThread ? (
          <ThreadContentPanel thread={selectedThread} space={space} />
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
  );
}
