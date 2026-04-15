'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getCampaign, getDeliveries } from '@/data/broadcasts';
import { getQueueItems, assignItem, updateItemStatus, bulkAssign, bulkUpdateStatus } from '@/data/queue';
import { getVisibleMessages, sendMessage } from '@/data/messages';
import { Pill, Button, BackLink, Avatar, StatCard } from '@/components/ui/index';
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

// ── Main Page ──

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.campaignId as string;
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

  // Build a map from threadId -> queueItem
  const queueByThread = useMemo(() => {
    const map = new Map<string, QueueItem>();
    allQueueItems.forEach(qi => map.set(qi.linkedThreadId, qi));
    return map;
  }, [allQueueItems]);

  // Filter deliveries based on active tab
  const filteredDeliveries = useMemo(() => {
    return allDeliveries.filter(d => {
      const qi = queueByThread.get(d.deliveryThreadId);
      switch (activeFilter) {
        case 1: return !d.assigneeUserId; // Unassigned
        case 2: return d.assigneeUserId === currentUser?.id; // Assigned to me
        case 3: return d.queueStatus === 'done' || qi?.status === 'done'; // Done
        default: return true; // All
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
    // Also update delivery records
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
    sendMessage({
      threadId: selectedDelivery.deliveryThreadId,
      authorUserId: currentUser.id,
      sentAsType: 'entity',
      sentAsId: currentEntity.id,
      body: composerText.trim(),
      type: isInternalNote ? 'internal_note' : 'external',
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

  // ── Resolve recipient name ──
  const getRecipientName = (d: BroadcastDelivery) => {
    if (d.recipientType === 'user') {
      return getUserById(d.recipientId)?.name ?? 'Unknown';
    }
    return getEntityById(d.recipientId)?.name ?? 'Unknown';
  };

  const getRecipientEntity = (d: BroadcastDelivery) => {
    if (d.recipientType === 'user') {
      const { store } = require('@/data/store');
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
          {/* Header */}
          <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--b)' }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Replies <span style={{ color: 'var(--t2)', fontWeight: 400 }}>({allDeliveries.length})</span>
            </div>
            {/* Filter tabs */}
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
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={e => { e.stopPropagation(); handleToggleSelect(d.id); }}
                    onClick={e => e.stopPropagation()}
                    style={{ marginTop: 2, flexShrink: 0, cursor: 'pointer' }}
                  />

                  {/* Content */}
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

                    {/* Preview */}
                    <div style={{
                      fontSize: 8, color: 'var(--t3)', overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3,
                    }}>
                      {preview || 'No reply yet'}
                    </div>

                    {/* Status + Assignee */}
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
                    style={{
                      fontSize: 10, padding: '2px 4px', borderRadius: 4,
                      border: '1px solid var(--b2)', fontFamily: 'inherit', cursor: 'pointer',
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
                    style={{
                      fontSize: 10, padding: '2px 4px', borderRadius: 4,
                      border: '1px solid var(--b2)', fontFamily: 'inherit', cursor: 'pointer',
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
                  <MessageBubble key={msg.id} message={msg} />
                ))}
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--t3)', fontSize: 10 }}>
                    No messages yet
                  </div>
                )}
              </div>

              {/* Composer */}
              <div style={{
                padding: '8px 16px', borderTop: '1px solid var(--b2)', background: 'var(--w)',
                flexShrink: 0,
              }}>
                {/* Internal note toggle */}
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
                    placeholder={isInternalNote ? 'Write an internal note...' : 'Reply...'}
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

// ── Message Bubble Component ──

function MessageBubble({ message }: { message: Message }) {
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
        {/* Body */}
        <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
          {message.body}
        </div>
        {/* Time */}
        <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
          {formatTimeFull(message.createdAt)}
        </div>
      </div>
    </div>
  );
}
