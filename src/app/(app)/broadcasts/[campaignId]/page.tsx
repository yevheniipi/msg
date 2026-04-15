'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, DEFAULT_PAGE } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getCampaign, getDeliveries } from '@/data/broadcasts';
import { getQueueItems, assignItem, updateItemStatus, bulkAssign, bulkUpdateStatus } from '@/data/queue';
import { getVisibleMessages, sendMessage, getMessages } from '@/data/messages';
import { getThreads } from '@/data/threads';
import { Pill, Button, BackLink, Avatar, StatCard } from '@/components/ui/index';
import { store } from '@/data/store';
import type { BroadcastDelivery, QueueItem, Message, QueueStatus } from '@/config/types';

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

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const statusPillVariant: Record<string, 'active' | 'success' | 'pending' | 'danger' | 'archived'> = {
  draft: 'pending',
  sent: 'active',
  completed: 'success',
};

const queueStatusPillVariant: Record<string, 'danger' | 'active' | 'pending' | 'success'> = {
  triage: 'danger',
  open: 'active',
  pending: 'pending',
  done: 'success',
};

const filterTabs = ['All', 'Unassigned', 'Assigned to me', 'Done'] as const;

// ══════════════════════════════════════════════════════════════
// OPERATOR BROADCAST VIEW — 3-panel chat interface
// ══════════════════════════════════════════════════════════════

function OperatorBroadcastView({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const { currentUser, currentEntity, getUserById, getEntityById, getMembersOfEntity, storeVersion, refreshStore } = useAuth();
  const { showToast } = useToast();

  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState('');
  const [composerMode, setComposerMode] = useState<'reply' | 'note'>('reply');
  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ── Data ──

  const campaign = useMemo(() => getCampaign(campaignId), [campaignId, storeVersion]);

  const allDeliveries = useMemo(() => {
    if (!campaign) return [];
    return getDeliveries(campaign.id);
  }, [campaign, storeVersion]);

  // Filter to deliveries assigned to this operator (or all if none assigned)
  const myDeliveries = useMemo(() => {
    if (!currentUser) return allDeliveries;
    const assigned = allDeliveries.filter(d => d.assigneeUserId === currentUser.id);
    return assigned.length > 0 ? assigned : allDeliveries;
  }, [allDeliveries, currentUser, storeVersion]);

  const allQueueItems = useMemo(() => {
    if (!currentEntity) return [];
    return getQueueItems(currentEntity.id, { type: 'broadcast_reply' }).filter(
      qi => qi.linkedSpaceId === campaign?.spaceId
    );
  }, [currentEntity, campaign, storeVersion]);

  const queueByThread = useMemo(() => {
    const map = new Map<string, QueueItem>();
    allQueueItems.forEach(qi => map.set(qi.linkedThreadId, qi));
    return map;
  }, [allQueueItems]);

  const selectedDelivery = useMemo(() => {
    if (!selectedDeliveryId) return myDeliveries[0] ?? null;
    return myDeliveries.find(d => d.id === selectedDeliveryId) ?? myDeliveries[0] ?? null;
  }, [selectedDeliveryId, myDeliveries]);

  const messages = useMemo(() => {
    if (!selectedDelivery || !currentUser || !currentEntity) return [];
    return getVisibleMessages(selectedDelivery.deliveryThreadId, currentUser.id, currentEntity.id);
  }, [selectedDelivery, currentUser, currentEntity, storeVersion]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // ── Helpers ──

  const getRecipientName = (d: BroadcastDelivery) => {
    if (d.recipientType === 'user') return getUserById(d.recipientId)?.name ?? 'Unknown';
    return getEntityById(d.recipientId)?.name ?? 'Unknown';
  };

  const getRecipientInfo = (d: BroadcastDelivery) => {
    if (d.recipientType === 'user') {
      const user = getUserById(d.recipientId);
      const mem = store.memberships.find((m: any) => m.userId === d.recipientId);
      const ent = mem ? getEntityById(mem.entityId) : null;
      return {
        name: user?.name ?? 'Unknown',
        initials: user?.initials ?? '??',
        avatarColor: user?.avatarColor ?? 1,
        email: user?.email ?? '',
        entity: ent?.name ?? '',
        role: mem?.role ?? '',
      };
    }
    const ent = getEntityById(d.recipientId);
    return {
      name: ent?.name ?? 'Unknown',
      initials: ent?.initials ?? '??',
      avatarColor: ent?.avatarColor ?? 1,
      email: '',
      entity: ent?.name ?? '',
      role: '',
    };
  };

  const getLastMessage = (d: BroadcastDelivery): string => {
    const qi = queueByThread.get(d.deliveryThreadId);
    return qi?.lastMessagePreview ?? '';
  };

  const getDeliveryStatus = (d: BroadcastDelivery): 'active' | 'resolved' => {
    const qi = queueByThread.get(d.deliveryThreadId);
    return (qi?.status === 'done' || d.queueStatus === 'done') ? 'resolved' : 'active';
  };

  // ── Handlers ──

  const handleSendMessage = () => {
    if (!composerText.trim() || !selectedDelivery || !currentUser || !currentEntity) return;
    sendMessage({
      threadId: selectedDelivery.deliveryThreadId,
      authorUserId: currentUser.id,
      sentAsType: 'entity',
      sentAsId: currentEntity.id,
      body: composerText.trim(),
      type: composerMode === 'note' ? 'internal_note' : 'external',
    });
    setComposerText('');
    refreshStore();
  };

  // Count internal notes
  const internalNoteCount = useMemo(() => {
    return messages.filter(m => m.type === 'internal_note').length;
  }, [messages]);

  // Find other resolved threads for same recipient
  const previousChats = useMemo(() => {
    if (!selectedDelivery || !campaign) return [];
    return allDeliveries.filter(d =>
      d.id !== selectedDelivery.id &&
      d.recipientId === selectedDelivery.recipientId &&
      (d.queueStatus === 'done' || queueByThread.get(d.deliveryThreadId)?.status === 'done')
    );
  }, [selectedDelivery, allDeliveries, campaign, queueByThread]);

  const assigneeName = useMemo(() => {
    if (!selectedDelivery?.assigneeUserId) return 'Unassigned';
    return getUserById(selectedDelivery.assigneeUserId)?.name ?? 'Unknown';
  }, [selectedDelivery, storeVersion]);

  // ── Guard ──

  if (!campaign) {
    return (
      <div style={{ padding: '12px 16px' }}>
        <BackLink onClick={() => router.push('/broadcasts')}>← Back to Broadcasts</BackLink>
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          Campaign not found
        </div>
      </div>
    );
  }

  const recipientInfo = selectedDelivery ? getRecipientInfo(selectedDelivery) : null;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* ── 3-Panel Layout ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── Left Panel: Chat List (200px) ── */}
        <div style={{
          width: 200, minWidth: 200, borderRight: '1px solid var(--b2)', background: 'var(--w)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--b)', flexShrink: 0 }}>
            <BackLink onClick={() => router.push('/broadcasts')}>← Back</BackLink>
            <div style={{ fontSize: 11, fontWeight: 600 }}>
              {campaign.title}
            </div>
            <div style={{ fontSize: 8, color: 'var(--t3)' }}>
              {myDeliveries.length} conversation{myDeliveries.length !== 1 ? 's' : ''}
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {myDeliveries.map(d => {
              const isSelected = d.id === (selectedDelivery?.id);
              const status = getDeliveryStatus(d);
              const preview = getLastMessage(d);

              return (
                <div
                  key={d.id}
                  onClick={() => { setSelectedDeliveryId(d.id); setComposerText(''); setComposerMode('reply'); }}
                  style={{
                    padding: '8px 10px',
                    borderBottom: '1px solid var(--b)',
                    cursor: 'pointer',
                    borderLeft: isSelected ? '3px solid var(--a)' : '3px solid transparent',
                    background: isSelected ? 'var(--al)' : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                    <span style={{ fontSize: 10, fontWeight: 700 }}>{getRecipientName(d)}</span>
                    <span style={{ fontSize: 8, color: 'var(--t3)', flexShrink: 0 }}>
                      {d.lastReplyAt ? formatTime(d.lastReplyAt) : formatTime(d.deliveredAt ?? '')}
                    </span>
                  </div>
                  <div style={{
                    fontSize: 8, color: 'var(--t3)', overflow: 'hidden',
                    textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3,
                  }}>
                    {preview || 'No reply yet'}
                  </div>
                  <Pill variant={status === 'resolved' ? 'success' : 'active'}>
                    {status}
                  </Pill>
                </div>
              );
            })}
            {myDeliveries.length === 0 && (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                No conversations assigned
              </div>
            )}
          </div>
        </div>

        {/* ── Center Panel: Chat Messages (flex: 1) ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}>
          {selectedDelivery ? (
            <>
              {/* Chat header */}
              <div style={{
                padding: '8px 16px', background: 'var(--w)', borderBottom: '1px solid var(--b2)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
              }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{getRecipientName(selectedDelivery)}</span>
                  <Pill variant="archived" style={{ marginLeft: 6 }}>Private</Pill>
                </div>
                <div
                  onClick={() => setShowInfoPanel(!showInfoPanel)}
                  style={{ cursor: 'pointer', fontSize: 16, padding: '2px 6px', borderRadius: 4, border: '1px solid var(--b2)' }}
                  title="Toggle info panel"
                >
                  ℹ️
                </div>
              </div>

              {/* Messages area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
                {/* Broadcast context card */}
                <div style={{
                  background: 'var(--al)', border: '1px solid var(--b2)', borderRadius: 10, padding: 14,
                  marginBottom: 14,
                }}>
                  <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--a)', textTransform: 'uppercase' as const, marginBottom: 2 }}>
                    📡 Broadcast: {campaign.title}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 6 }}>
                    Sent {campaign.sentAt ? formatDate(campaign.sentAt) : 'N/A'} to {campaign.stats.sent} recipients
                  </div>
                  <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' as const, marginBottom: 6 }}>
                    {campaign.templateBody}
                  </div>
                  {/* Show attachments from first message if any */}
                  {messages[0]?.attachments && messages[0].attachments.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' as const }}>
                      {messages[0].attachments.map(att => (
                        <span key={att.id} style={{
                          display: 'inline-flex', alignItems: 'center', gap: 3,
                          fontSize: 9, padding: '3px 8px', borderRadius: 4,
                          background: 'var(--w)', border: '1px solid var(--b2)',
                        }}>
                          📄 {att.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Regular messages */}
                {messages.map(msg => {
                  if (msg.type === 'internal_note') {
                    return (
                      <OperatorInternalNote key={msg.id} message={msg} />
                    );
                  }
                  return <OperatorMessageBubble key={msg.id} message={msg} />;
                })}
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                    No messages yet
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer footer */}
              <div style={{
                padding: '8px 16px', borderTop: '1px solid var(--b2)', background: 'var(--w)', flexShrink: 0,
              }}>
                {/* Reply / Note toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                  <Button
                    onClick={() => setComposerMode('reply')}
                    variant={composerMode === 'reply' ? 'primary' : 'default'}
                    style={{ fontSize: 9, height: 24, padding: '0 10px' }}
                  >
                    Reply
                  </Button>
                  <Button
                    onClick={() => setComposerMode('note')}
                    variant="default"
                    style={{
                      fontSize: 9, height: 24, padding: '0 10px',
                      ...(composerMode === 'note' ? { background: 'var(--am)', color: 'white', borderColor: 'var(--am)' } : {}),
                    }}
                  >
                    Note
                  </Button>
                  {composerMode === 'note' && (
                    <span style={{ fontSize: 8, color: 'var(--am)', fontWeight: 500 }}>
                      Not visible to investor
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <textarea
                    value={composerText}
                    onChange={e => setComposerText(e.target.value)}
                    placeholder={composerMode === 'note' ? 'Write note (not visible to investor)...' : 'Reply to investor...'}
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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--t3)', fontSize: 11 }}>
              Select a conversation to view messages
            </div>
          )}
        </div>

        {/* ── Right Panel: Info Panel (280px, collapsible) ── */}
        {showInfoPanel && selectedDelivery && recipientInfo && (
          <div style={{
            width: 280, minWidth: 280, borderLeft: '1px solid var(--b2)', background: 'var(--w)',
            overflowY: 'auto', padding: '14px 12px',
          }}>
            {/* Recipient identity */}
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <Avatar
                initials={recipientInfo.initials}
                colorIndex={recipientInfo.avatarColor}
                size={48}
                style={{ margin: '0 auto 8px' }}
              />
              <div style={{ fontSize: 13, fontWeight: 700 }}>{recipientInfo.name}</div>
              {(recipientInfo.entity || recipientInfo.role) && (
                <div style={{ fontSize: 10, color: 'var(--t2)' }}>
                  {recipientInfo.entity}{recipientInfo.role ? ` · ${recipientInfo.role}` : ''}
                </div>
              )}
              {recipientInfo.email && (
                <div style={{ fontSize: 9, color: 'var(--t3)', marginTop: 2 }}>{recipientInfo.email}</div>
              )}
            </div>

            {/* This Conversation */}
            <div style={{ marginBottom: 16 }}>
              <div style={{
                fontSize: 8, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase' as const,
                letterSpacing: '.3px', marginBottom: 6,
              }}>This Conversation</div>
              <div style={{ fontSize: 10, marginBottom: 4 }}>
                <span style={{ color: 'var(--t2)' }}>Broadcast: </span>
                <span style={{ fontWeight: 500 }}>{campaign.title}</span>
              </div>
              <div style={{ fontSize: 10, marginBottom: 4 }}>
                <span style={{ color: 'var(--t2)' }}>Started: </span>
                <span>{selectedDelivery.deliveredAt ? formatDate(selectedDelivery.deliveredAt) : 'N/A'}</span>
              </div>
              <div style={{ fontSize: 10, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ color: 'var(--t2)' }}>Status: </span>
                <Pill variant={getDeliveryStatus(selectedDelivery) === 'resolved' ? 'success' : 'active'}>
                  {getDeliveryStatus(selectedDelivery)}
                </Pill>
              </div>
              <div style={{ fontSize: 10 }}>
                <span style={{ color: 'var(--t2)' }}>Operator: </span>
                <span>{assigneeName}</span>
              </div>
            </div>

            {/* Previous Chats */}
            <div style={{ marginBottom: 16 }}>
              <div style={{
                fontSize: 8, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase' as const,
                letterSpacing: '.3px', marginBottom: 6,
              }}>Previous Chats</div>
              {previousChats.length > 0 ? previousChats.map(d => (
                <div key={d.id} style={{
                  padding: '4px 0', fontSize: 10, borderBottom: '1px solid var(--b)',
                }}>
                  <span style={{ color: 'var(--t2)' }}>Resolved thread</span>
                  <span style={{ fontSize: 8, color: 'var(--t3)', marginLeft: 4 }}>
                    {d.deliveredAt ? formatTime(d.deliveredAt) : ''}
                  </span>
                </div>
              )) : (
                <div style={{ fontSize: 9, color: 'var(--t3)' }}>No previous chats</div>
              )}
            </div>

            {/* Internal Notes */}
            <div>
              <div style={{
                fontSize: 8, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase' as const,
                letterSpacing: '.3px', marginBottom: 6,
              }}>Internal Notes</div>
              <div style={{ fontSize: 10, color: 'var(--t2)' }}>
                {internalNoteCount} note{internalNoteCount !== 1 ? 's' : ''} in this thread
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Operator message bubble ──

function OperatorMessageBubble({ message }: { message: Message }) {
  const { getUserById, getEntityById, currentUser } = useAuth();

  const author = getUserById(message.authorUserId);
  const sentAsEntity = message.sentAsType === 'entity' ? getEntityById(message.sentAsId) : null;
  const isOwn = message.authorUserId === currentUser?.id;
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
        background: isOwn ? 'var(--al)' : 'var(--w)',
        border: '1px solid var(--b2)',
        borderRadius: 8, padding: '6px 10px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
          <span style={{ fontSize: 9, fontWeight: 600 }}>
            {sentAsEntity ? sentAsEntity.name : author?.name ?? 'Unknown'}
          </span>
          {sentAsEntity && author && (
            <span style={{ fontSize: 8, color: 'var(--t3)' }}>({author.name})</span>
          )}
        </div>
        <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
          {message.body}
        </div>
        <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
          {formatTimeFull(message.createdAt)}
        </div>
      </div>
    </div>
  );
}

// ── Operator internal note ──

function OperatorInternalNote({ message }: { message: Message }) {
  const { getUserById } = useAuth();
  const author = getUserById(message.authorUserId);

  return (
    <div style={{
      background: 'var(--aml)', border: '1px solid var(--am)', borderRadius: 8,
      padding: '8px 10px', marginBottom: 10, maxWidth: '80%',
    }}>
      <div style={{ fontSize: 8, color: 'var(--am)', fontWeight: 600, marginBottom: 3 }}>
        🔒 Internal Note — not visible to investor
      </div>
      <div style={{ fontSize: 11, color: 'var(--t2)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
        {message.body}
      </div>
      <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 4 }}>
        {author?.name ?? 'Unknown'} · {formatTimeFull(message.createdAt)}
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════════════════════
// ADMIN / MANAGER VIEW — existing admin view with manager tweaks
// ══════════════════════════════════════════════════════════════

function AdminCampaignView({ campaignId, isManager }: { campaignId: string; isManager: boolean }) {
  const router = useRouter();
  const { currentUser, currentEntity, getUserById, getEntityById, getMembersOfEntity, storeVersion, refreshStore } = useAuth();
  const { showToast } = useToast();

  const [activeFilter, setActiveFilter] = useState(0);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [composerText, setComposerText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [showAssignDropdown, setShowAssignDropdown] = useState(false);
  const [showBulkAssignDropdown, setShowBulkAssignDropdown] = useState(false);

  // ── Data ──

  const campaign = useMemo(() => getCampaign(campaignId), [campaignId, storeVersion]);

  const allDeliveries = useMemo(() => {
    if (!campaign) return [];
    return getDeliveries(campaign.id);
  }, [campaign, storeVersion]);

  const allQueueItems = useMemo(() => {
    if (!currentEntity) return [];
    return getQueueItems(currentEntity.id, { type: 'broadcast_reply' }).filter(
      qi => qi.linkedSpaceId === campaign?.spaceId
    );
  }, [currentEntity, campaign, storeVersion]);

  const queueByThread = useMemo(() => {
    const map = new Map<string, QueueItem>();
    allQueueItems.forEach(qi => map.set(qi.linkedThreadId, qi));
    return map;
  }, [allQueueItems]);

  const filteredDeliveries = useMemo(() => {
    return allDeliveries.filter(d => {
      const qi = queueByThread.get(d.deliveryThreadId);
      switch (activeFilter) {
        case 1: return !d.assigneeUserId;
        case 2: return d.assigneeUserId === currentUser?.id;
        case 3: return d.queueStatus === 'done' || qi?.status === 'done';
        default: return true;
      }
    });
  }, [allDeliveries, activeFilter, currentUser, queueByThread, storeVersion]);

  const selectedDelivery = useMemo(() => {
    if (!selectedDeliveryId) return filteredDeliveries[0] ?? null;
    return allDeliveries.find(d => d.id === selectedDeliveryId) ?? null;
  }, [selectedDeliveryId, filteredDeliveries, allDeliveries]);

  const selectedQueueItem = useMemo(() => {
    if (!selectedDelivery) return null;
    return queueByThread.get(selectedDelivery.deliveryThreadId) ?? null;
  }, [selectedDelivery, queueByThread]);

  const messages = useMemo(() => {
    if (!selectedDelivery || !currentUser || !currentEntity) return [];
    return getVisibleMessages(selectedDelivery.deliveryThreadId, currentUser.id, currentEntity.id);
  }, [selectedDelivery, currentUser, currentEntity, storeVersion]);

  const teamMembers = useMemo(() => {
    if (!currentEntity) return [];
    return getMembersOfEntity(currentEntity.id);
  }, [currentEntity, storeVersion]);

  // ── Handlers ──

  const handleSelectDelivery = (id: string) => {
    setSelectedDeliveryId(id);
    setComposerText('');
    setIsInternalNote(false);
  };

  const handleToggleSelect = (deliveryId: string) => {
    const next = new Set(selectedIds);
    if (next.has(deliveryId)) next.delete(deliveryId);
    else next.add(deliveryId);
    setSelectedIds(next);
  };

  const handleBulkAssign = (userId: string) => {
    const qiIds = Array.from(selectedIds)
      .map(dId => {
        const del = allDeliveries.find(d => d.id === dId);
        if (!del) return null;
        return queueByThread.get(del.deliveryThreadId)?.id;
      })
      .filter(Boolean) as string[];
    bulkAssign(qiIds, userId);
    allDeliveries.forEach(d => {
      if (selectedIds.has(d.id)) d.assigneeUserId = userId;
    });
    setSelectedIds(new Set());
    setShowBulkAssignDropdown(false);
    refreshStore();
    showToast(`Assigned ${qiIds.length} items`);
  };

  const handleBulkDone = () => {
    const qiIds = Array.from(selectedIds)
      .map(dId => {
        const del = allDeliveries.find(d => d.id === dId);
        if (!del) return null;
        return queueByThread.get(del.deliveryThreadId)?.id;
      })
      .filter(Boolean) as string[];
    bulkUpdateStatus(qiIds, 'done');
    allDeliveries.forEach(d => {
      if (selectedIds.has(d.id)) d.queueStatus = 'done';
    });
    setSelectedIds(new Set());
    refreshStore();
    showToast(`Marked ${qiIds.length} items done`);
  };

  const handleAssign = (userId: string) => {
    if (!selectedQueueItem) return;
    assignItem(selectedQueueItem.id, userId);
    if (selectedDelivery) selectedDelivery.assigneeUserId = userId;
    setShowAssignDropdown(false);
    refreshStore();
    showToast('Assigned');
  };

  const handleStatusChange = (status: QueueStatus) => {
    if (!selectedQueueItem) return;
    updateItemStatus(selectedQueueItem.id, status);
    if (selectedDelivery) selectedDelivery.queueStatus = status;
    refreshStore();
  };

  const handlePriorityChange = (priority: BroadcastDelivery['priority']) => {
    if (!selectedDelivery) return;
    selectedDelivery.priority = priority;
    if (selectedQueueItem) selectedQueueItem.priority = priority;
    refreshStore();
  };

  const handleSendMessage = () => {
    if (!composerText.trim() || !selectedDelivery || !currentUser || !currentEntity) return;
    // Admin can only add internal notes; operator replies handled in OperatorBroadcastView
    sendMessage({
      threadId: selectedDelivery.deliveryThreadId,
      authorUserId: currentUser.id,
      sentAsType: 'entity',
      sentAsId: currentEntity.id,
      body: composerText.trim(),
      type: isManager ? 'internal_note' : (isInternalNote ? 'internal_note' : 'internal_note'),
    });
    setComposerText('');
    refreshStore();
  };

  // ── Guard ──

  if (!campaign) {
    return (
      <div style={{ padding: '12px 16px' }}>
        <BackLink onClick={() => router.push('/broadcasts')}>← Back to Broadcasts</BackLink>
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--t3)', fontSize: 11 }}>
          Campaign not found
        </div>
      </div>
    );
  }

  const stats = campaign.stats;

  const getRecipientName = (d: BroadcastDelivery) => {
    if (d.recipientType === 'user') return getUserById(d.recipientId)?.name ?? 'Unknown';
    return getEntityById(d.recipientId)?.name ?? 'Unknown';
  };

  const getRecipientEntity = (d: BroadcastDelivery) => {
    if (d.recipientType === 'user') {
      const mem = store.memberships.find((m: any) => m.userId === d.recipientId);
      if (mem) {
        const ent = getEntityById(mem.entityId);
        return ent?.name;
      }
    }
    return undefined;
  };

  const getAssigneeName = (userId?: string) => {
    if (!userId) return 'Unassigned';
    return getUserById(userId)?.name ?? 'Unknown';
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* ── Top Bar ── */}
      <div style={{
        padding: '8px 16px', borderBottom: '1px solid var(--b2)', background: 'var(--w)',
        flexShrink: 0,
      }}>
        <BackLink onClick={() => router.push('/broadcasts')}>← Back to Broadcasts</BackLink>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{campaign.title}</div>
          <Pill variant={statusPillVariant[campaign.status] || 'active'}>{campaign.status}</Pill>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          <StatCard label="Sent" value={stats.sent} />
          <StatCard label="Delivered" value={stats.delivered} />
          <StatCard label="Read" value={stats.read} />
          <StatCard label="Replied" value={stats.replied} />
        </div>
      </div>

      {/* ── Two-Column Layout ── */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '320px 1fr', overflow: 'hidden' }}>

        {/* ── Left Panel: Reply Queue ── */}
        <div style={{
          borderRight: '1px solid var(--b2)', background: 'var(--w)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--b)' }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Replies <span style={{ color: 'var(--t2)', fontWeight: 400 }}>({allDeliveries.length})</span>
            </div>
            <div style={{ display: 'flex', gap: 0 }}>
              {filterTabs.map((tab, i) => (
                <div
                  key={tab}
                  onClick={() => setActiveFilter(i)}
                  style={{
                    padding: '4px 8px', fontSize: 9, cursor: 'pointer',
                    borderBottom: `2px solid ${i === activeFilter ? 'var(--a)' : 'transparent'}`,
                    color: i === activeFilter ? 'var(--a)' : 'var(--t2)',
                    fontWeight: i === activeFilter ? 500 : 400,
                  }}
                >{tab}</div>
              ))}
            </div>
          </div>

          {/* Bulk actions */}
          {selectedIds.size > 0 && (
            <div style={{
              padding: '6px 12px', background: 'var(--al)', borderBottom: '1px solid var(--b)',
              display: 'flex', alignItems: 'center', gap: 6, fontSize: 9,
            }}>
              <span style={{ fontWeight: 500 }}>{selectedIds.size} selected</span>
              <div style={{ position: 'relative' }}>
                <Button style={{ fontSize: 8, height: 22, padding: '0 6px' }} onClick={() => setShowBulkAssignDropdown(!showBulkAssignDropdown)}>
                  Assign to...
                </Button>
                {showBulkAssignDropdown && (
                  <div style={{
                    position: 'absolute', top: 24, left: 0, background: 'var(--w)',
                    border: '1px solid var(--b2)', borderRadius: 6, padding: 4,
                    zIndex: 10, minWidth: 140, boxShadow: '0 4px 12px rgba(0,0,0,.1)',
                  }}>
                    {teamMembers.map(m => (
                      <div key={m.id} onClick={() => handleBulkAssign(m.id)} style={{
                        padding: '4px 8px', fontSize: 10, cursor: 'pointer', borderRadius: 4,
                      }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >{m.name}</div>
                    ))}
                  </div>
                )}
              </div>
              <Button style={{ fontSize: 8, height: 22, padding: '0 6px' }} variant="green" onClick={handleBulkDone}>
                Mark done
              </Button>
            </div>
          )}

          {/* Delivery list */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filteredDeliveries.map(d => {
              const qi = queueByThread.get(d.deliveryThreadId);
              const isSelected = d.id === (selectedDelivery?.id);
              const isChecked = selectedIds.has(d.id);
              const recipientName = getRecipientName(d);
              const entityName = getRecipientEntity(d);
              const assigneeName = getAssigneeName(d.assigneeUserId);
              const preview = qi?.lastMessagePreview ?? '';

              return (
                <div
                  key={d.id}
                  style={{
                    padding: '8px 12px',
                    borderBottom: '1px solid var(--b)',
                    cursor: 'pointer',
                    borderLeft: isSelected ? '3px solid var(--a)' : '3px solid transparent',
                    background: isSelected ? 'var(--al)' : 'transparent',
                    display: 'flex',
                    gap: 8,
                    alignItems: 'flex-start',
                  }}
                  onClick={() => handleSelectDelivery(d.id)}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={e => { e.stopPropagation(); handleToggleSelect(d.id); }}
                    onClick={e => e.stopPropagation()}
                    style={{ marginTop: 2, flexShrink: 0, cursor: 'pointer' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                      <div>
                        <span style={{ fontSize: 10, fontWeight: 500 }}>{recipientName}</span>
                        {entityName && (
                          <span style={{ fontSize: 9, color: 'var(--t2)', marginLeft: 4 }}>{entityName}</span>
                        )}
                      </div>
                      <span style={{ fontSize: 8, color: 'var(--t3)', flexShrink: 0 }}>
                        {d.lastReplyAt ? formatTime(d.lastReplyAt) : formatTime(d.deliveredAt ?? '')}
                      </span>
                    </div>
                    <div style={{
                      fontSize: 8, color: 'var(--t3)', overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3,
                    }}>
                      {preview || 'No reply yet'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Pill variant={queueStatusPillVariant[qi?.status ?? d.queueStatus] || 'active'}>
                        {qi?.status ?? d.queueStatus}
                      </Pill>
                      <span style={{ fontSize: 8, color: 'var(--t2)' }}>{assigneeName}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredDeliveries.length === 0 && (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                No items in this filter
              </div>
            )}
          </div>
        </div>

        {/* ── Right Panel: Delivery Thread ── */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}>
          {selectedDelivery ? (
            <>
              {/* Assignment bar */}
              <div style={{
                padding: '8px 16px', background: 'var(--w)', borderBottom: '1px solid var(--b2)',
                display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, flexWrap: 'wrap',
              }}>
                {/* Assignee */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, position: 'relative' }}>
                  <span style={{ fontSize: 9, color: 'var(--t2)' }}>Assigned to:</span>
                  <div
                    onClick={() => setShowAssignDropdown(!showAssignDropdown)}
                    style={{
                      fontSize: 10, fontWeight: 500, cursor: 'pointer', padding: '2px 6px',
                      borderRadius: 4, border: '1px solid var(--b2)', background: 'var(--w)',
                    }}
                  >
                    {getAssigneeName(selectedDelivery.assigneeUserId)} ▾
                  </div>
                  {showAssignDropdown && (
                    <div style={{
                      position: 'absolute', top: 24, left: 0, background: 'var(--w)',
                      border: '1px solid var(--b2)', borderRadius: 6, padding: 4,
                      zIndex: 10, minWidth: 140, boxShadow: '0 4px 12px rgba(0,0,0,.1)',
                    }}>
                      {teamMembers.map(m => (
                        <div key={m.id} onClick={() => handleAssign(m.id)} style={{
                          padding: '4px 8px', fontSize: 10, cursor: 'pointer', borderRadius: 4,
                        }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >{m.name}</div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 9, color: 'var(--t2)' }}>Status:</span>
                  <select
                    value={selectedQueueItem?.status ?? selectedDelivery.queueStatus}
                    onChange={e => handleStatusChange(e.target.value as QueueStatus)}
                    disabled={isManager}
                    style={{
                      fontSize: 10, padding: '2px 4px', borderRadius: 4,
                      border: '1px solid var(--b2)', fontFamily: 'inherit',
                      cursor: isManager ? 'not-allowed' : 'pointer',
                      opacity: isManager ? 0.6 : 1,
                    }}
                  >
                    <option value="triage">Triage</option>
                    <option value="open">Open</option>
                    <option value="pending">Pending</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                {/* Priority */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 9, color: 'var(--t2)' }}>Priority:</span>
                  <select
                    value={selectedDelivery.priority}
                    onChange={e => handlePriorityChange(e.target.value as BroadcastDelivery['priority'])}
                    disabled={isManager}
                    style={{
                      fontSize: 10, padding: '2px 4px', borderRadius: 4,
                      border: '1px solid var(--b2)', fontFamily: 'inherit',
                      cursor: isManager ? 'not-allowed' : 'pointer',
                      opacity: isManager ? 0.6 : 1,
                    }}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Thread header */}
              <div style={{
                padding: '8px 16px', borderBottom: '1px solid var(--b)', flexShrink: 0,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{getRecipientName(selectedDelivery)}</span>
                  <Pill variant="archived">Private</Pill>
                </div>
                <div style={{ fontSize: 9, color: 'var(--t2)' }}>Private conversation</div>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
                {messages.map(msg => (
                  <AdminMessageBubble key={msg.id} message={msg} />
                ))}
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                    No messages yet
                  </div>
                )}
              </div>

              {/* Footer: admin=internal notes only, manager=read-only */}
              {isManager ? (
                <div style={{
                  padding: '10px 16px', borderTop: '1px solid var(--b2)', background: 'var(--bg)',
                  textAlign: 'center', fontSize: 10, color: 'var(--t3)', flexShrink: 0,
                }}>
                  Read-only mode — managers can view and reassign
                </div>
              ) : (
                <div style={{
                  padding: '8px 16px', borderTop: '1px solid var(--b2)', background: 'var(--w)',
                  flexShrink: 0,
                }}>
                  <div style={{ fontSize: 8, color: 'var(--t3)', marginBottom: 4 }}>
                    Operators reply to investors. Admins can add internal notes.
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <textarea
                      value={composerText}
                      onChange={e => setComposerText(e.target.value)}
                      placeholder="Write an internal note (visible to team only)..."
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      style={{
                        flex: 1, minHeight: 32, maxHeight: 60, border: '1px solid var(--am)',
                        borderRadius: 6, padding: '6px 10px', fontSize: 11, fontFamily: 'inherit',
                        outline: 'none', resize: 'none', background: 'var(--aml)',
                      }}
                    />
                    <Button variant="default" onClick={handleSendMessage} style={{ alignSelf: 'flex-end' }}>
                      Add Note
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--t3)', fontSize: 11 }}>
              Select a delivery to view the conversation
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Admin Message Bubble Component ──

function AdminMessageBubble({ message }: { message: Message }) {
  const { getUserById, getEntityById, currentUser } = useAuth();

  const author = getUserById(message.authorUserId);
  const sentAsEntity = message.sentAsType === 'entity' ? getEntityById(message.sentAsId) : null;
  const isOwn = message.authorUserId === currentUser?.id;
  const isInternal = message.type === 'internal_note';
  const isSystem = message.type === 'system';

  if (isSystem) {
    return (
      <div style={{
        textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '4px 0', margin: '4px 0',
      }}>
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
        <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
          {message.body}
        </div>
        <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
          {formatTimeFull(message.createdAt)}
        </div>
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════════════════════
// MAIN PAGE — Routes to correct view based on role
// ══════════════════════════════════════════════════════════════

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.campaignId as string;
  const { currentRole } = useAuth();

  // Redirect non-allowed roles
  useEffect(() => {
    if (currentRole && !['admin', 'manager', 'operator'].includes(currentRole)) {
      router.replace(DEFAULT_PAGE[currentRole] || '/inbox');
    }
  }, [currentRole, router]);

  if (currentRole === 'operator') {
    return <OperatorBroadcastView campaignId={campaignId} />;
  }

  if (currentRole === 'manager') {
    return <AdminCampaignView campaignId={campaignId} isManager={true} />;
  }

  // Admin (default)
  return <AdminCampaignView campaignId={campaignId} isManager={false} />;
}
