'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getStore } from '@/data/store';
import { getQueueItems, getQueueStats } from '@/data/queue';
import { getMessages, getVisibleMessages, sendMessage } from '@/data/messages';
import { PageTitle, PageSubtitle, Tabs, Pill, Avatar, Card, Button } from '@/components/ui/index';
import type { QueueItem, QueueStatus, BroadcastDelivery, Thread, Message } from '@/config/types';

type TabFilter = 'all' | 'assigned_to_me' | 'unassigned' | 'mentions';
type TypeFilter = 'all' | 'broadcast_reply' | 'deal_review' | 'qa_question';
type StatusFilter = 'all' | QueueStatus;

const typeLabels: Record<TypeFilter, string> = {
  all: 'All',
  broadcast_reply: 'Broadcast',
  deal_review: 'Deal',
  qa_question: 'Q&A',
};

const statusLabels: Record<StatusFilter, string> = {
  all: 'All',
  triage: 'Triage',
  open: 'Open',
  pending: 'Pending',
  done: 'Done',
};

const typeColors: Record<string, string> = {
  broadcast_reply: 'var(--co)',
  deal_review: 'var(--p)',
  qa_question: 'var(--a)',
};

const statusVariants: Record<string, string> = {
  triage: 'danger',
  open: 'active',
  pending: 'pending',
  done: 'archived',
};

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d`;
}

function formatTimeFull(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

// ── Investor Chat View ──

interface InvestorConversation {
  delivery: BroadcastDelivery;
  thread: Thread | undefined;
  senderEntityName: string;
  senderEntityInitials: string;
  senderEntityColor: number;
  campaignTitle: string;
  lastMsg: Message | null;
  hasReply: boolean;
}

function InvestorChatView({ conversation, onBack }: {
  conversation: InvestorConversation;
  onBack: () => void;
}) {
  const { currentUser, currentEntity, getUserById, getEntityById, storeVersion, refreshStore } = useAuth();
  const store = getStore();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [composerText, setComposerText] = useState('');
  const [localStatus, setLocalStatus] = useState<'active' | 'resolved' | null>(null);
  const [systemMessages, setSystemMessages] = useState<Array<{ id: string; body: string; type: 'system' | 'banner'; createdAt: string }>>([]);

  const isDone = localStatus === 'resolved' || (localStatus === null && conversation.delivery.queueStatus === 'done');
  const isActive = !isDone;

  const messages = useMemo(() => {
    if (!conversation.thread || !currentUser || !currentEntity) return [];
    // For investor, show all non-internal messages
    return getMessages(conversation.thread.id).filter((m) => m.type !== 'internal_note');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.thread, currentUser, currentEntity, storeVersion]);

  // Check for operator assignment
  const operatorAssigned = conversation.delivery.assigneeUserId;
  const operatorUser = operatorAssigned ? getUserById(operatorAssigned) : null;

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, systemMessages]);

  const handleSend = () => {
    if (!composerText.trim() || !conversation.thread || !currentUser || !currentEntity || !isActive) return;
    sendMessage({
      threadId: conversation.thread.id,
      authorUserId: currentUser.id,
      sentAsType: 'user',
      sentAsId: currentUser.id,
      body: composerText.trim(),
      type: 'external',
    });
    setComposerText('');
    refreshStore();
  };

  const handleRestart = () => {
    const now = new Date();
    const restartMsgs = [
      { id: `sys-restart-${Date.now()}`, body: '\u21bb You restarted this conversation', type: 'system' as const, createdAt: now.toISOString() },
      { id: `sys-waiting-${Date.now()}`, body: 'Waiting for operator...', type: 'system' as const, createdAt: new Date(now.getTime() + 100).toISOString() },
    ];
    setSystemMessages((prev) => [...prev, ...restartMsgs]);
    setLocalStatus('active');

    setTimeout(() => {
      setSystemMessages((prev) => [
        ...prev,
        {
          id: `sys-joined-${Date.now()}`,
          body: `${operatorUser?.name ?? 'Alex Johnson'} joined the conversation`,
          type: 'banner' as const,
          createdAt: new Date().toISOString(),
        },
      ]);
    }, 1000);
  };

  return (
    <div style={{ maxWidth: 400, margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ flexShrink: 0, borderBottom: '1px solid var(--b2)', paddingBottom: 8 }}>
        <div
          onClick={onBack}
          style={{ fontSize: 10, color: 'var(--t2)', cursor: 'pointer', marginBottom: 4, display: 'inline-flex', alignItems: 'center', gap: 2, fontWeight: 500 }}
        >
          {'\u2190'} Back
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar
            initials={conversation.senderEntityInitials}
            colorIndex={conversation.senderEntityColor}
            size={32}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{conversation.senderEntityName}</div>
            <div style={{ fontSize: 9, color: 'var(--t3)' }}>{conversation.campaignTitle}</div>
          </div>
          <Pill variant={isActive ? 'success' : 'archived'}>
            {isActive ? 'Active' : 'Resolved'}
          </Pill>
        </div>
      </div>

      {/* Messages body */}
      <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '10px 0', minHeight: 0, opacity: isDone ? 0.85 : 1 }}>
        {/* Operator join banner */}
        {operatorUser && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '6px 10px', margin: '4px 0 10px', borderRadius: 6,
            background: 'var(--gl)', fontSize: 9, color: 'var(--g)', fontWeight: 500,
          }}>
            <Avatar initials={operatorUser.initials} colorIndex={operatorUser.avatarColor} size={16} />
            {operatorUser.name} joined the conversation
          </div>
        )}

        {messages.map((msg) => {
          const author = getUserById(msg.authorUserId);
          const sentAsEntity = msg.sentAsType === 'entity' ? getEntityById(msg.sentAsId) : null;
          const isOwn = msg.authorUserId === currentUser?.id;
          const isSystem = msg.type === 'system';

          if (isSystem) {
            return (
              <div key={msg.id} style={{ textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '4px 0', margin: '4px 0' }}>
                {msg.body}
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              style={{
                display: 'flex', flexDirection: isOwn ? 'row-reverse' : 'row',
                gap: 8, marginBottom: 10, alignItems: 'flex-start',
              }}
            >
              <Avatar
                initials={sentAsEntity?.initials ?? author?.initials ?? '?'}
                colorIndex={sentAsEntity?.avatarColor ?? author?.avatarColor ?? 1}
                size={24}
              />
              <div style={{
                maxWidth: '70%', minWidth: 120,
                background: isOwn ? 'var(--al)' : 'var(--w)',
                border: '1px solid var(--b2)',
                borderRadius: 8, padding: '6px 10px',
              }}>
                <div style={{ fontSize: 9, fontWeight: 600, marginBottom: 2 }}>
                  {sentAsEntity?.name ?? author?.name ?? 'Unknown'}
                </div>
                <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                  {msg.body}
                </div>
                <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
                  {formatTimeFull(msg.createdAt)}
                </div>
              </div>
            </div>
          );
        })}

        {/* System messages (restart flow, etc.) */}
        {systemMessages.map((sm) => {
          if (sm.type === 'banner') {
            return (
              <div key={sm.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: '6px 10px', margin: '4px 0', borderRadius: 6,
                background: 'var(--gl)', fontSize: 9, color: 'var(--g)', fontWeight: 500,
              }}>
                <Avatar initials={operatorUser?.initials ?? 'AJ'} colorIndex={operatorUser?.avatarColor ?? 1} size={16} />
                {sm.body}
              </div>
            );
          }
          return (
            <div key={sm.id} style={{ textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '4px 0', margin: '4px 0' }}>
              {sm.body}
            </div>
          );
        })}

        {/* Resolved end message */}
        {isDone && systemMessages.length === 0 && (
          <div style={{ textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '8px 0', margin: '8px 0' }}>
            {'\u2713'} Chat ended {'\u00b7'} {formatDate(conversation.thread?.lastActivityAt ?? '')}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '8px 0', borderTop: '1px solid var(--b2)', flexShrink: 0 }}>
        {isActive ? (
          <div style={{ display: 'flex', gap: 6 }}>
            <textarea
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              placeholder="Reply..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              style={{
                flex: 1, minHeight: 36, maxHeight: 80, border: '1px solid var(--b2)',
                borderRadius: 6, padding: '6px 10px', fontSize: 11, fontFamily: 'inherit',
                outline: 'none', resize: 'none', background: 'var(--w)',
              }}
            />
            <Button variant="primary" onClick={handleSend} style={{ alignSelf: 'flex-end' }}>
              Send
            </Button>
          </div>
        ) : (
          <div style={{
            background: 'var(--bg)', borderRadius: 6, padding: '10px 12px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span style={{ fontSize: 10, color: 'var(--t3)' }}>This chat has been resolved.</span>
            <Button
              variant="primary"
              onClick={handleRestart}
              style={{ fontSize: 9, height: 24, padding: '0 10px' }}
            >
              {'\u21bb'} Restart conversation
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Investor Inbox View ──

function InvestorInboxView() {
  const { currentUser, currentEntity, getEntityById, storeVersion } = useAuth();
  const store = getStore();
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);

  const deliveryConversations: InvestorConversation[] = useMemo(() => {
    if (!currentUser || !currentEntity) return [];

    const deliveries = store.deliveries.filter(
      (d) => d.recipientId === currentUser.id || d.recipientId === currentEntity.id
    );

    return deliveries.map((delivery) => {
      const thread = store.threads.find((t) => t.id === delivery.deliveryThreadId);
      const campaign = store.campaigns.find((c) => c.id === delivery.campaignId);
      const senderEntity = campaign ? getEntityById(campaign.senderEntityId) : null;
      const msgs = thread ? getMessages(thread.id).filter((m) => m.type !== 'internal_note') : [];
      const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
      const hasReply = delivery.lastReplyAt != null;

      // Unread check: any messages after lastReplyAt from someone else
      const hasUnread = lastMsg
        ? lastMsg.authorUserId !== currentUser.id && (!delivery.readAt || new Date(lastMsg.createdAt) > new Date(delivery.readAt))
        : false;

      return {
        delivery,
        thread,
        senderEntityName: senderEntity?.name ?? 'Unknown',
        senderEntityInitials: senderEntity?.initials ?? '??',
        senderEntityColor: senderEntity?.avatarColor ?? 1,
        campaignTitle: campaign?.title ?? 'Broadcast',
        lastMsg,
        hasReply,
        hasUnread,
      };
    }).filter((c) => c.thread != null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, currentEntity, storeVersion]);

  const selectedConv = selectedConvId
    ? deliveryConversations.find((c) => c.delivery.id === selectedConvId) ?? null
    : null;

  // If a conversation is selected, show chat view
  if (selectedConv) {
    return (
      <InvestorChatView
        conversation={selectedConv}
        onBack={() => setSelectedConvId(null)}
      />
    );
  }

  // Conversation list view
  return (
    <div style={{ maxWidth: 400, margin: '0 auto' }}>
      <PageTitle>Inbox</PageTitle>
      <PageSubtitle>{deliveryConversations.length} conversation{deliveryConversations.length !== 1 ? 's' : ''}</PageSubtitle>

      {deliveryConversations.length === 0 && (
        <div style={{ textAlign: 'center', padding: 30, color: 'var(--t3)', fontSize: 11 }}>
          No messages yet
        </div>
      )}

      {deliveryConversations.map((conv) => {
        const { delivery, thread, lastMsg, hasReply } = conv;
        if (!thread) return null;

        const isDone = delivery.queueStatus === 'done';
        const hasUnread = (conv as any).hasUnread;

        return (
          <Card
            key={delivery.id}
            onClick={() => setSelectedConvId(delivery.id)}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Unread dot */}
              <div style={{ width: 8, flexShrink: 0 }}>
                {hasUnread && (
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', background: 'var(--a)',
                  }} />
                )}
              </div>
              <Avatar
                initials={conv.senderEntityInitials}
                colorIndex={conv.senderEntityColor}
                size={32}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 1 }}>
                  {conv.senderEntityName}
                </div>
                <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 2 }}>
                  {conv.campaignTitle}
                </div>
                {lastMsg && (
                  <div style={{
                    fontSize: 9, color: 'var(--t3)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {lastMsg.body.slice(0, 80)}{lastMsg.body.length > 80 ? '...' : ''}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                <Pill variant={isDone ? 'archived' : 'success'}>
                  {isDone ? 'Resolved' : 'Active'}
                </Pill>
                <span style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {formatTime(thread.lastActivityAt)}
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ── Default Queue Inbox View (admin/manager/operator) ──

function QueueInboxView() {
  const router = useRouter();
  const { currentUser, currentEntity, currentRole, getUserById } = useAuth();
  const [activeTab, setActiveTab] = useState(() => {
    // Operator defaults to "Assigned to me"
    return currentRole === 'operator' ? 1 : 0;
  });
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const entityId = currentEntity?.id ?? '';

  const stats = useMemo(() => getQueueStats(entityId), [entityId]);

  const allItems = useMemo(() => getQueueItems(entityId), [entityId]);

  const tabFilters: TabFilter[] = ['all', 'assigned_to_me', 'unassigned', 'mentions'];

  const filteredItems = useMemo(() => {
    let items = allItems;

    // Tab filter
    const tab = tabFilters[activeTab];
    if (tab === 'assigned_to_me') {
      items = items.filter((qi) => qi.assigneeUserId === currentUser?.id);
    } else if (tab === 'unassigned') {
      items = items.filter((qi) => !qi.assigneeUserId);
    }
    // 'mentions' and 'all' show everything (mentions would need mention data)

    // Type filter
    if (typeFilter !== 'all') {
      items = items.filter((qi) => qi.type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      items = items.filter((qi) => qi.status === statusFilter);
    }

    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allItems, activeTab, typeFilter, statusFilter, currentUser?.id]);

  const openCount = stats.triage + stats.open;

  return (
    <div>
      <PageTitle>Inbox</PageTitle>
      <PageSubtitle>
        {openCount} open &middot; {stats.unassigned} unassigned &middot; {stats.pending} pending
      </PageSubtitle>

      <Tabs
        tabs={['All', 'Assigned to me', 'Unassigned', 'Mentions']}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Filter row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Type filter pills */}
        <div style={{ display: 'flex', gap: 4 }}>
          {(Object.keys(typeLabels) as TypeFilter[]).map((key) => (
            <div
              key={key}
              onClick={() => setTypeFilter(key)}
              style={{
                fontSize: 10,
                padding: '3px 10px',
                borderRadius: 10,
                cursor: 'pointer',
                background: typeFilter === key ? 'var(--a)' : 'var(--bg)',
                color: typeFilter === key ? 'white' : 'var(--t2)',
                fontWeight: typeFilter === key ? 500 : 400,
              }}
            >
              {typeLabels[key]}
            </div>
          ))}
        </div>

        {/* Status filter pills */}
        <div style={{ display: 'flex', gap: 4 }}>
          {(Object.keys(statusLabels) as StatusFilter[]).map((key) => (
            <div
              key={key}
              onClick={() => setStatusFilter(key)}
              style={{
                fontSize: 10,
                padding: '3px 10px',
                borderRadius: 10,
                cursor: 'pointer',
                background: statusFilter === key ? 'var(--a)' : 'var(--bg)',
                color: statusFilter === key ? 'white' : 'var(--t2)',
                fontWeight: statusFilter === key ? 500 : 400,
              }}
            >
              {statusLabels[key]}
            </div>
          ))}
        </div>
      </div>

      {/* Queue items list */}
      <div>
        {filteredItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: 30, color: 'var(--t3)', fontSize: 11 }}>
            No items match the current filters
          </div>
        )}
        {filteredItems.map((item) => {
          const assignee = item.assigneeUserId ? getUserById(item.assigneeUserId) : null;
          const isHighPriority = item.priority === 'high' || item.priority === 'urgent';

          return (
            <div
              key={item.id}
              onClick={() => router.push(`/spaces/${item.linkedSpaceId}/threads/${item.linkedThreadId}`)}
              style={{
                background: 'var(--w)',
                border: '1px solid var(--b2)',
                borderRadius: 6,
                padding: '8px 10px',
                marginBottom: 4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {/* Type dot */}
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: typeColors[item.type] || 'var(--t3)',
                  flexShrink: 0,
                }}
              />

              {/* Center content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 1 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 1 }}>
                  {item.counterpartyName}{item.subtitle ? ` \u00b7 ${item.subtitle}` : ''}
                </div>
                {item.lastMessagePreview && (
                  <div
                    style={{
                      fontSize: 9,
                      color: 'var(--t3)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.lastMessagePreview}
                  </div>
                )}
              </div>

              {/* Right side */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                <Pill variant={(statusVariants[item.status] || 'active') as any}>
                  {statusLabels[item.status] || item.status}
                </Pill>
                <div style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {assignee ? assignee.name : 'Unassigned'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 8, color: 'var(--t3)' }}>
                    {formatTime(item.updatedAt)}
                  </span>
                  {isHighPriority && (
                    <div
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: 'var(--r)',
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Inbox Page (routes to correct view by role) ──

export default function InboxPage() {
  const { currentRole } = useAuth();

  if (currentRole === 'investor') {
    return <InvestorInboxView />;
  }

  return <QueueInboxView />;
}
