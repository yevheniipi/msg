'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getStore } from '@/data/store';
import { getMessages, sendMessage } from '@/data/messages';
import { Avatar, BackLink, Button } from '@/components/ui/index';

interface ChatMsg {
  id: string;
  body: string;
  isOwn: boolean;
  authorName: string;
  authorInitials: string;
  authorColor: number;
  createdAt: string;
  isSystem?: boolean;
  attachment?: string;
}

function formatTimeFull(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export default function FundChatPage() {
  const router = useRouter();
  const params = useParams();
  const fundId = params.fundId as string;
  const { currentUser, currentEntity, getEntityById, getUserById, storeVersion, refreshStore } = useAuth();
  const store = getStore();
  const bodyRef = useRef<HTMLDivElement>(null);

  const fundEntity = getEntityById(fundId);
  const fundName = fundEntity?.name ?? fundId;

  // Find the fund rep for typing indicator
  const fundRep = useMemo(() => {
    if (!fundEntity) return null;
    const membership = store.memberships.find((m) => m.entityId === fundId);
    return membership ? getUserById(membership.userId) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fundId, storeVersion]);

  // Find delivery threads between prospect and this fund entity
  const deliveryThread = useMemo(() => {
    if (!currentUser) return null;
    // Look for delivery threads where the recipient is the current user
    // and the campaign sender is this fund entity
    for (const delivery of store.deliveries) {
      if (delivery.recipientId === currentUser.id) {
        const campaign = store.campaigns.find((c) => c.id === delivery.campaignId);
        if (campaign && campaign.senderEntityId === fundId) {
          return store.threads.find((t) => t.id === delivery.deliveryThreadId) ?? null;
        }
      }
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, fundId, storeVersion]);

  // Build messages list
  const chatMessages: ChatMsg[] = useMemo(() => {
    if (!currentUser) return [];

    if (deliveryThread) {
      const msgs = getMessages(deliveryThread.id);
      return msgs
        .filter((m) => m.type !== 'internal_note')
        .map((m) => {
          const author = getUserById(m.authorUserId);
          const sentAsEntity = m.sentAsType === 'entity' ? getEntityById(m.sentAsId) : null;
          return {
            id: m.id,
            body: m.body,
            isOwn: m.authorUserId === currentUser.id,
            authorName: sentAsEntity?.name ?? author?.name ?? 'Unknown',
            authorInitials: sentAsEntity?.initials ?? author?.initials ?? '?',
            authorColor: sentAsEntity?.avatarColor ?? author?.avatarColor ?? 1,
            createdAt: m.createdAt,
            isSystem: m.type === 'system',
          };
        });
    }

    // Static welcome messages
    const now = new Date();
    return [
      {
        id: 'static-1',
        body: `Welcome! Here are our materials for Fund III.`,
        isOwn: false,
        authorName: fundName,
        authorInitials: fundEntity?.initials ?? '??',
        authorColor: fundEntity?.avatarColor ?? 1,
        createdAt: new Date(now.getTime() - 3600000).toISOString(),
        attachment: 'Fund III Investment Memo.pdf',
      },
      {
        id: 'static-2',
        body: 'Let me know if you have any questions.',
        isOwn: false,
        authorName: fundName,
        authorInitials: fundEntity?.initials ?? '??',
        authorColor: fundEntity?.avatarColor ?? 1,
        createdAt: new Date(now.getTime() - 3500000).toISOString(),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, deliveryThread, fundId, storeVersion]);

  const [localMessages, setLocalMessages] = useState<ChatMsg[]>([]);
  const [composerText, setComposerText] = useState('');

  const allMessages = [...chatMessages, ...localMessages];

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [allMessages.length]);

  const handleSend = () => {
    if (!composerText.trim() || !currentUser || !currentEntity) return;

    if (deliveryThread) {
      sendMessage({
        threadId: deliveryThread.id,
        authorUserId: currentUser.id,
        sentAsType: 'user',
        sentAsId: currentUser.id,
        body: composerText.trim(),
        type: 'external',
      });
      refreshStore();
    } else {
      // Append to local state for static mode
      const now = new Date().toISOString();
      setLocalMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          body: composerText.trim(),
          isOwn: true,
          authorName: currentUser.name,
          authorInitials: currentUser.initials,
          authorColor: currentUser.avatarColor,
          createdAt: now,
        },
      ]);
    }
    setComposerText('');
  };

  return (
    <div style={{ maxWidth: 400, margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ flexShrink: 0 }}>
        <BackLink onClick={() => router.push('/opportunities')}>{'\u2190'} Back</BackLink>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <Avatar
            initials={fundEntity?.initials ?? '??'}
            colorIndex={fundEntity?.avatarColor ?? 1}
            size={32}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{fundName}</div>
            <div style={{ fontSize: 9, color: 'var(--g)', fontStyle: 'italic' }}>
              {fundRep?.name ?? 'Team'} is typing...
            </div>
          </div>
        </div>
      </div>

      {/* System privacy banner */}
      <div style={{
        textAlign: 'center', fontSize: 9, color: 'var(--t3)', padding: '6px 0',
        borderBottom: '1px solid var(--b)',
      }}>
        Private — only you and {fundName}
      </div>

      {/* Messages body */}
      <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '10px 0', minHeight: 0 }}>
        {allMessages.map((msg) => {
          if (msg.isSystem) {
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
                display: 'flex', flexDirection: msg.isOwn ? 'row-reverse' : 'row',
                gap: 8, marginBottom: 10, alignItems: 'flex-start',
              }}
            >
              <Avatar
                initials={msg.authorInitials}
                colorIndex={msg.authorColor}
                size={24}
              />
              <div style={{
                maxWidth: '70%', minWidth: 120,
                background: msg.isOwn ? 'var(--al)' : 'var(--w)',
                border: '1px solid var(--b2)',
                borderRadius: 8, padding: '6px 10px',
              }}>
                <div style={{ fontSize: 9, fontWeight: 600, marginBottom: 2 }}>
                  {msg.authorName}
                </div>
                <div style={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                  {msg.body}
                </div>
                {msg.attachment && (
                  <div style={{
                    marginTop: 4, padding: '4px 8px', background: 'var(--bg)', borderRadius: 4,
                    fontSize: 9, color: 'var(--a)', fontWeight: 500,
                  }}>
                    PDF &middot; {msg.attachment}
                  </div>
                )}
                <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 3, textAlign: 'right' }}>
                  {formatTimeFull(msg.createdAt)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer input */}
      <div style={{ padding: '8px 0', borderTop: '1px solid var(--b2)', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <textarea
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            placeholder={`Chat with ${fundName}...`}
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
      </div>
    </div>
  );
}
