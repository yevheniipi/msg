'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, DEFAULT_PAGE } from '@/context/AuthContext';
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

const DEAL_STAGES = ['Intro', 'NDA', 'Q&A', 'IC', 'Term Sheet', 'Close'];

const QA_CATEGORIES = ['Legal', 'Financial', 'Commercial', 'ESG'];

const qaStatusPillVariant: Record<string, string> = {
  new: 'danger',
  in_review: 'pending',
  answer_proposed: 'active',
  approved: 'success',
  closed: 'archived',
};

const qaStatusLabel: Record<string, string> = {
  new: 'New',
  in_review: 'In Review',
  answer_proposed: 'Proposed',
  approved: 'Approved',
  closed: 'Closed',
};

// ── Message Bubble ──

function MessageBubble({ message, replyMessage }: {
  message: Message;
  replyMessage?: Message;
}) {
  const { getUserById, getEntityById, currentUser, currentEntity } = useAuth();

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
        {/* Sender */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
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

// ══════════════════════════════════════════════════════════════
// OPERATOR DEAL VIEW — chat-style for deal threads
// ══════════════════════════════════════════════════════════════

function OperatorDealView({ dealId }: { dealId: string }) {
  const router = useRouter();
  const { currentUser, currentEntity, getUserById, getEntityById, storeVersion, refreshStore } = useAuth();
  const { showToast } = useToast();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState('');
  const [composerMode, setComposerMode] = useState<'reply' | 'note'>('reply');
  const bodyRef = useRef<HTMLDivElement>(null);

  const space = useMemo(() => getSpace(dealId), [dealId, storeVersion]);
  const participants = useMemo(() => getSpaceParticipants(dealId), [dealId, storeVersion]);

  const allThreads = useMemo(() => {
    if (!currentUser || !currentEntity) return [];
    const threads = getThreads(dealId);
    return threads.filter(t => canAccessThread(t.id, currentUser.id, currentEntity.id));
  }, [dealId, currentUser, currentEntity, storeVersion]);

  const selectedThread = useMemo(() => {
    if (!selectedThreadId) return allThreads[0] ?? null;
    return allThreads.find(t => t.id === selectedThreadId) ?? allThreads[0] ?? null;
  }, [selectedThreadId, allThreads]);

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

  const handleSendMessage = () => {
    if (!composerText.trim() || !selectedThread || !currentUser || !currentEntity) return;
    sendMessage({
      threadId: selectedThread.id,
      authorUserId: currentUser.id,
      sentAsType: 'entity',
      sentAsId: currentEntity.id,
      body: composerText.trim(),
      type: composerMode === 'note' ? 'internal_note' : 'external',
    });
    setComposerText('');
    refreshStore();
  };

  if (!space || !currentUser || !currentEntity) {
    return (
      <div style={{ padding: '12px 16px' }}>
        <BackLink onClick={() => router.push('/deals')}>← Back to Prospect Chats</BackLink>
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          Deal space not found
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* ── Two-Panel Chat Layout ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── Left: Thread List ── */}
        <div style={{
          width: 220, minWidth: 220, borderRight: '1px solid var(--b2)', background: 'var(--w)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--b)', flexShrink: 0 }}>
            <BackLink onClick={() => router.push('/deals')}>← Back</BackLink>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{space.title}</div>
            <div style={{ fontSize: 8, color: 'var(--t3)' }}>
              {allThreads.length} thread{allThreads.length !== 1 ? 's' : ''}
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {allThreads.map(thread => {
              const isSelected = thread.id === (selectedThread?.id);
              return (
                <div
                  key={thread.id}
                  onClick={() => { setSelectedThreadId(thread.id); setComposerText(''); setComposerMode('reply'); }}
                  style={{
                    padding: '8px 10px', cursor: 'pointer',
                    borderBottom: '1px solid var(--b)',
                    borderLeft: isSelected ? '3px solid var(--a)' : '3px solid transparent',
                    background: isSelected ? 'var(--al)' : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, flex: 1 }}>{thread.title}</span>
                    <span style={{ fontSize: 8, color: 'var(--t3)', flexShrink: 0 }}>
                      {formatTime(thread.lastActivityAt)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                    {thread.qaCategory && <Pill variant="coral">{thread.qaCategory}</Pill>}
                    {thread.qaStatus && (
                      <Pill variant={(qaStatusPillVariant[thread.qaStatus] || 'active') as any}>
                        {qaStatusLabel[thread.qaStatus] || thread.qaStatus}
                      </Pill>
                    )}
                  </div>
                </div>
              );
            })}
            {allThreads.length === 0 && (
              <div style={{ padding: 20, textAlign: 'center', fontSize: 10, color: 'var(--t3)' }}>
                No threads available
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Chat ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}>
          {selectedThread ? (
            <>
              {/* Thread header */}
              <div style={{
                padding: '8px 16px', background: 'var(--w)', borderBottom: '1px solid var(--b2)', flexShrink: 0,
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{selectedThread.title}</div>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {selectedThread.qaCategory && <Pill variant="coral">{selectedThread.qaCategory}</Pill>}
                  {selectedThread.qaStatus && (
                    <Pill variant={(qaStatusPillVariant[selectedThread.qaStatus] || 'active') as any}>
                      {qaStatusLabel[selectedThread.qaStatus] || selectedThread.qaStatus}
                    </Pill>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
                {messages.map(msg => {
                  const replyMsg = msg.replyToMessageId ? messagesMap[msg.replyToMessageId] : undefined;
                  return <MessageBubble key={msg.id} message={msg} replyMessage={replyMsg} />;
                })}
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                    No messages yet
                  </div>
                )}
              </div>

              {/* Composer */}
              <div style={{
                padding: '8px 16px', borderTop: '1px solid var(--b2)', background: 'var(--w)', flexShrink: 0,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                  <Button
                    onClick={() => setComposerMode('reply')}
                    variant={composerMode === 'reply' ? 'primary' : 'default'}
                    style={{ fontSize: 9, height: 24, padding: '0 10px' }}
                  >Reply</Button>
                  <Button
                    onClick={() => setComposerMode('note')}
                    variant="default"
                    style={{
                      fontSize: 9, height: 24, padding: '0 10px',
                      ...(composerMode === 'note' ? { background: 'var(--am)', color: 'white', borderColor: 'var(--am)' } : {}),
                    }}
                  >Note</Button>
                  {composerMode === 'note' && (
                    <span style={{ fontSize: 8, color: 'var(--am)', fontWeight: 500 }}>Not visible to prospect</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <textarea
                    value={composerText}
                    onChange={e => setComposerText(e.target.value)}
                    placeholder={composerMode === 'note' ? 'Write note (not visible to prospect)...' : 'Reply to prospect...'}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    style={{
                      flex: 1, minHeight: 36, maxHeight: 80, borderRadius: 6,
                      padding: '6px 10px', fontSize: 11, fontFamily: 'inherit',
                      outline: 'none', resize: 'none' as const,
                      border: composerMode === 'note' ? '1px solid var(--am)' : '1px solid var(--b2)',
                      background: composerMode === 'note' ? 'var(--aml)' : 'var(--w)',
                    }}
                  />
                  <Button
                    variant={composerMode === 'note' ? 'default' : 'primary'}
                    onClick={handleSendMessage}
                    style={{
                      alignSelf: 'flex-end',
                      ...(composerMode === 'note' ? { background: 'var(--am)', color: 'white', borderColor: 'var(--am)' } : {}),
                    }}
                  >
                    Send
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t3)', fontSize: 12 }}>
              Select a thread to view messages
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// ADMIN / MANAGER VIEW
// ══════════════════════════════════════════════════════════════

function AdminDealView({ dealId, isManager }: { dealId: string; isManager: boolean }) {
  const router = useRouter();
  const { currentUser, currentEntity, getUserById, getEntityById, storeVersion, refreshStore } = useAuth();
  const { showToast } = useToast();

  const [leftTab, setLeftTab] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  // ── Data ──

  const space = useMemo(() => getSpace(dealId), [dealId, storeVersion]);
  const participants = useMemo(() => getSpaceParticipants(dealId), [dealId, storeVersion]);

  const allThreads = useMemo(() => {
    if (!currentUser || !currentEntity) return [];
    const threads = getThreads(dealId);
    return threads.filter(t => canAccessThread(t.id, currentUser.id, currentEntity.id));
  }, [dealId, currentUser, currentEntity, storeVersion]);

  const threadsByCategory = useMemo(() => {
    const map: Record<string, Thread[]> = {};
    QA_CATEGORIES.forEach(cat => { map[cat] = []; });
    allThreads.forEach(t => {
      if (t.qaCategory) {
        if (!map[t.qaCategory]) map[t.qaCategory] = [];
        map[t.qaCategory].push(t);
      }
    });
    return map;
  }, [allThreads]);

  const categoryThreads = useMemo(() => {
    if (!selectedCategory) return [];
    return threadsByCategory[selectedCategory] || [];
  }, [selectedCategory, threadsByCategory]);

  const selectedThread = useMemo(() => {
    if (!selectedThreadId) return null;
    return allThreads.find(t => t.id === selectedThreadId) || null;
  }, [selectedThreadId, allThreads]);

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
    if (leftTab === 0 && !selectedCategory && QA_CATEGORIES.length > 0) {
      setSelectedCategory(QA_CATEGORIES[0]);
    }
  }, [leftTab, selectedCategory]);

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

  const handleQaStatusChange = (threadId: string, newStatus: string) => {
    if (isManager) return; // Manager can't change Q&A status
    const thread = allThreads.find(t => t.id === threadId);
    if (thread) {
      (thread as any).qaStatus = newStatus;
      refreshStore();
      showToast(`Status updated to ${qaStatusLabel[newStatus] || newStatus}`);
    }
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
        <BackLink onClick={() => router.push('/deals')}>← Back to Deals</BackLink>
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          Deal space not found
        </div>
      </div>
    );
  }

  const currentStage = space.metadata.stage || '';
  const following = selectedThread ? isFollowing(selectedThread.id, currentUser.id) : false;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{
        padding: '6px 16px', borderBottom: '1px solid var(--b2)', background: 'var(--w)', flexShrink: 0,
      }}>
        <BackLink onClick={() => router.push('/deals')}>← Back to Deals</BackLink>
      </div>

      {/* Two-column layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '280px 1fr', overflow: 'hidden' }}>

        {/* ── Left Panel ── */}
        <div style={{
          borderRight: '1px solid var(--b2)', background: 'var(--w)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          {/* Deal title */}
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--b)' }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{space.title}</div>

            {/* Stage indicator */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, marginBottom: 8 }}>
              {DEAL_STAGES.map((stage, i) => {
                const isCurrent = stage === currentStage;
                const stageIndex = DEAL_STAGES.indexOf(currentStage);
                const isPast = stageIndex >= 0 && i < stageIndex;
                return (
                  <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <span style={{
                      fontSize: 8, fontWeight: isCurrent ? 700 : 500,
                      padding: '2px 6px', borderRadius: 3,
                      background: isCurrent ? 'var(--a)' : isPast ? 'var(--gl)' : 'var(--bg)',
                      color: isCurrent ? 'white' : isPast ? 'var(--g)' : 'var(--t3)',
                    }}>{stage}</span>
                    {i < DEAL_STAGES.length - 1 && (
                      <span style={{ fontSize: 8, color: 'var(--t3)' }}>&rarr;</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Participants */}
            <div style={{ display: 'flex', alignItems: 'center', gap: -4, marginBottom: 6 }}>
              {participants.slice(0, 6).map((p, i) => (
                <Avatar
                  key={p.id}
                  initials={p.initials}
                  colorIndex={p.avatarColor}
                  size={20}
                  style={{ marginLeft: i > 0 ? -4 : 0, border: '1px solid var(--w)' }}
                />
              ))}
              {participants.length > 6 && (
                <span style={{ fontSize: 8, color: 'var(--t2)', marginLeft: 4 }}>
                  +{participants.length - 6}
                </span>
              )}
            </div>
            <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 4 }}>
              {participants.filter(p => p.type === 'entity').map(p => p.name).join(', ')}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--b)', flexShrink: 0 }}>
            {['Q&A', 'Threads', 'Timeline'].map((tab, i) => (
              <div
                key={tab}
                onClick={() => { setLeftTab(i); setSelectedThreadId(null); }}
                style={{
                  flex: 1, padding: '6px 0', textAlign: 'center', fontSize: 10, cursor: 'pointer',
                  borderBottom: `2px solid ${i === leftTab ? 'var(--a)' : 'transparent'}`,
                  color: i === leftTab ? 'var(--a)' : 'var(--t2)',
                  fontWeight: i === leftTab ? 500 : 400,
                }}
              >{tab}</div>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto' }}>

            {/* Q&A Tab */}
            {leftTab === 0 && (
              <div>
                {QA_CATEGORIES.map(cat => {
                  const catThreads = threadsByCategory[cat] || [];
                  const isExpanded = selectedCategory === cat;

                  const statusCounts: Record<string, number> = {};
                  catThreads.forEach(t => {
                    const s = t.qaStatus || 'new';
                    statusCounts[s] = (statusCounts[s] || 0) + 1;
                  });
                  const summaryParts: string[] = [];
                  if (statusCounts['new']) summaryParts.push(`${statusCounts['new']} new`);
                  if (statusCounts['in_review']) summaryParts.push(`${statusCounts['in_review']} in review`);
                  if (statusCounts['answer_proposed']) summaryParts.push(`${statusCounts['answer_proposed']} proposed`);
                  if (statusCounts['approved']) summaryParts.push(`${statusCounts['approved']} approved`);

                  const ownerThread = catThreads.find(t => t.qaOwnerUserId);
                  const owner = ownerThread ? getUserById(ownerThread.qaOwnerUserId!) : null;
                  const hasRestricted = catThreads.some(t => t.visibility === 'restricted');

                  return (
                    <div key={cat}>
                      <div
                        onClick={() => {
                          setSelectedCategory(isExpanded ? null : cat);
                          setSelectedThreadId(null);
                        }}
                        style={{
                          padding: '8px 12px', cursor: 'pointer',
                          background: isExpanded ? 'var(--al)' : 'transparent',
                          borderLeft: isExpanded ? '3px solid var(--a)' : '3px solid transparent',
                          borderBottom: '1px solid var(--b)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                          <span style={{ fontSize: 11, fontWeight: 700 }}>{cat}</span>
                          <span style={{ fontSize: 9, color: 'var(--t2)' }}>({catThreads.length})</span>
                          {hasRestricted && (
                            <Pill variant="danger" style={{ fontSize: 7 }}>Clean team</Pill>
                          )}
                        </div>
                        {owner && (
                          <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 2 }}>
                            SME: {owner.name}
                          </div>
                        )}
                        {summaryParts.length > 0 && (
                          <div style={{ fontSize: 8, color: 'var(--t3)' }}>
                            {summaryParts.join(' \u00b7 ')}
                          </div>
                        )}
                      </div>

                      {isExpanded && catThreads.map(t => {
                        const isSelected = t.id === selectedThreadId;
                        return (
                          <div
                            key={t.id}
                            onClick={() => setSelectedThreadId(t.id)}
                            style={{
                              padding: '6px 12px 6px 24px', cursor: 'pointer',
                              background: isSelected ? 'var(--bg)' : 'transparent',
                              borderBottom: '1px solid var(--b)',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 1 }}>
                              <span style={{ fontSize: 10, fontWeight: 500, flex: 1 }}>{t.title}</span>
                              <Pill variant={(qaStatusPillVariant[t.qaStatus || 'new'] || 'active') as any}>
                                {qaStatusLabel[t.qaStatus || 'new'] || t.qaStatus}
                              </Pill>
                            </div>
                            <div style={{ fontSize: 8, color: 'var(--t3)' }}>
                              {formatTime(t.lastActivityAt)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Threads Tab */}
            {leftTab === 1 && (
              <div>
                {allThreads.map(thread => {
                  const isSelected = thread.id === selectedThreadId;
                  const vis = getVisibilityLabel(thread);
                  const threadFollowing = isFollowing(thread.id, currentUser.id);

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
                        <span style={{ fontSize: 11, fontWeight: 500, flex: 1 }}>{thread.title}</span>
                        {threadFollowing && (
                          <span style={{ fontSize: 10, color: 'var(--am)' }} title="Following">&#9733;</span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Pill variant={thread.type === 'qa' ? 'coral' : 'active'}>
                          {thread.type}
                        </Pill>
                        {thread.qaStatus && (
                          <Pill variant={(qaStatusPillVariant[thread.qaStatus] || 'active') as any}>
                            {qaStatusLabel[thread.qaStatus] || thread.qaStatus}
                          </Pill>
                        )}
                        {vis !== 'Shared' && (
                          <Pill variant={vis === 'Internal' ? 'pending' : 'danger'}>{vis}</Pill>
                        )}
                      </div>
                      <div style={{ fontSize: 8, color: 'var(--t3)', marginTop: 2 }}>
                        {formatTime(thread.lastActivityAt)}
                      </div>
                    </div>
                  );
                })}
                {allThreads.length === 0 && (
                  <div style={{ padding: 20, textAlign: 'center', fontSize: 10, color: 'var(--t3)' }}>
                    No threads in this space
                  </div>
                )}
              </div>
            )}

            {/* Timeline Tab */}
            {leftTab === 2 && (
              <div style={{ padding: '12px' }}>
                {DEAL_STAGES.map((stage, i) => {
                  const stageIndex = DEAL_STAGES.indexOf(currentStage);
                  const isPast = stageIndex >= 0 && i <= stageIndex;
                  const isCurrent = stage === currentStage;
                  return (
                    <div key={stage} style={{ display: 'flex', gap: 10, marginBottom: 0 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 16 }}>
                        <div style={{
                          width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                          background: isCurrent ? 'var(--a)' : isPast ? 'var(--g)' : 'var(--b2)',
                          border: isCurrent ? '2px solid var(--a)' : 'none',
                        }} />
                        {i < DEAL_STAGES.length - 1 && (
                          <div style={{
                            width: 2, flex: 1, minHeight: 20,
                            background: isPast ? 'var(--g)' : 'var(--b2)',
                          }} />
                        )}
                      </div>
                      <div style={{ paddingBottom: 12 }}>
                        <div style={{
                          fontSize: 11, fontWeight: isCurrent ? 700 : 500,
                          color: isCurrent ? 'var(--a)' : isPast ? 'var(--g)' : 'var(--t3)',
                        }}>{stage}</div>
                        {isCurrent && (
                          <div style={{ fontSize: 8, color: 'var(--t2)', marginTop: 1 }}>Current stage</div>
                        )}
                        {isPast && !isCurrent && (
                          <div style={{ fontSize: 8, color: 'var(--g)', marginTop: 1 }}>Completed</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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
                  {selectedThread.qaStatus && (
                    <select
                      value={selectedThread.qaStatus}
                      onChange={e => handleQaStatusChange(selectedThread.id, e.target.value)}
                      disabled={isManager}
                      style={{
                        fontSize: 10, padding: '2px 4px', borderRadius: 4,
                        border: '1px solid var(--b2)', fontFamily: 'inherit',
                        cursor: isManager ? 'not-allowed' : 'pointer',
                        opacity: isManager ? 0.6 : 1,
                      }}
                    >
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="answer_proposed">Answer Proposed</option>
                      <option value="approved">Approved</option>
                      <option value="closed">Closed</option>
                    </select>
                  )}
                  <Button
                    variant={following ? 'primary' : 'default'}
                    onClick={handleFollow}
                    style={{ fontSize: 9, height: 24, padding: '0 8px' }}
                  >
                    {following ? 'Unfollow' : 'Follow'}
                  </Button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {selectedThread.qaCategory && (
                    <Pill variant="coral">{selectedThread.qaCategory}</Pill>
                  )}
                  <Pill variant={selectedThread.type === 'qa' ? 'coral' : 'active'}>
                    {selectedThread.type}
                  </Pill>
                  {selectedThread.qaStatus && (
                    <Pill variant={(qaStatusPillVariant[selectedThread.qaStatus] || 'active') as any}>
                      {qaStatusLabel[selectedThread.qaStatus] || selectedThread.qaStatus}
                    </Pill>
                  )}
                  {(() => {
                    const vis = getVisibilityLabel(selectedThread);
                    return vis !== 'Shared' ? (
                      <Pill variant={vis === 'Internal' ? 'pending' : 'danger'}>{vis}</Pill>
                    ) : null;
                  })()}
                </div>

                {selectedThread.qaOwnerUserId && (() => {
                  const owner = getUserById(selectedThread.qaOwnerUserId);
                  return owner ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      <Avatar initials={owner.initials} colorIndex={owner.avatarColor} size={16} />
                      <span style={{ fontSize: 9, color: 'var(--t2)' }}>Owner: {owner.name}</span>
                    </div>
                  ) : null;
                })()}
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
                    No messages yet
                  </div>
                )}
              </div>

              {/* Composer or read-only */}
              {isManager ? (
                <div style={{
                  padding: '12px 16px', borderTop: '1px solid var(--b2)', background: 'var(--bg)',
                  textAlign: 'center', fontSize: 10, color: 'var(--t3)', flexShrink: 0,
                }}>
                  Read-only mode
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
                      placeholder={isInternalNote ? 'Write an internal note...' : 'Ask a question or reply...'}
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
              Select a Q&A category and thread to view messages
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// MAIN PAGE — Routes to correct view based on role
// ══════════════════════════════════════════════════════════════

export default function DealDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dealId = params.dealId as string;
  const { currentRole } = useAuth();

  // Redirect non-allowed roles
  useEffect(() => {
    if (currentRole && ['prospect', 'investor', 'participant'].includes(currentRole)) {
      router.replace(DEFAULT_PAGE[currentRole] || '/inbox');
    }
  }, [currentRole, router]);

  if (currentRole === 'operator') {
    return <OperatorDealView dealId={dealId} />;
  }

  if (currentRole === 'manager') {
    return <AdminDealView dealId={dealId} isManager={true} />;
  }

  // Admin (default)
  return <AdminDealView dealId={dealId} isManager={false} />;
}
