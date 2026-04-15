'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getFollowedThreads, unfollowThread } from '@/data/threads';
import { getSpace } from '@/data/spaces';
import { PageTitle, PageSubtitle } from '@/components/ui/index';
import type { Thread } from '@/config/types';

const threadTypeIcons: Record<string, string> = {
  general: '💬',
  workstream: '⚙️',
  qa: '❓',
  decision_log: '📋',
  announcements: '📢',
  delivery: '📨',
};

function formatLastActivity(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export default function FollowedPage() {
  const router = useRouter();
  const { currentUser, refreshStore, storeVersion } = useAuth();
  const [hoveredUnfollow, setHoveredUnfollow] = useState<string | null>(null);

  const userId = currentUser?.id ?? '';

  const threads = useMemo(() => {
    return getFollowedThreads(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, storeVersion]);

  const spaceMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const t of threads) {
      if (!map[t.spaceId]) {
        const space = getSpace(t.spaceId);
        map[t.spaceId] = space?.title ?? 'Unknown Space';
      }
    }
    return map;
  }, [threads]);

  const handleUnfollow = useCallback(
    (e: React.MouseEvent, threadId: string) => {
      e.stopPropagation();
      unfollowThread(threadId, userId);
      refreshStore();
    },
    [userId, refreshStore],
  );

  return (
    <div style={{ padding: 0 }}>
      <PageTitle>Followed Threads</PageTitle>
      <PageSubtitle>Threads you're tracking</PageSubtitle>

      {threads.length === 0 && (
        <div style={{ textAlign: 'center', padding: 30, color: 'var(--t3)', fontSize: 11 }}>
          You are not following any threads yet
        </div>
      )}

      <div>
        {threads.map((thread) => {
          const spaceName = spaceMap[thread.spaceId] || 'Unknown Space';
          const isHovered = hoveredUnfollow === thread.id;

          return (
            <div
              key={thread.id}
              onClick={() => router.push(`/spaces/${thread.spaceId}/threads/${thread.id}`)}
              style={{
                background: 'var(--w)',
                border: '1px solid var(--b2)',
                borderRadius: 8,
                padding: 10,
                marginBottom: 6,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              {/* Thread type icon */}
              <div style={{ fontSize: 14, flexShrink: 0 }}>
                {threadTypeIcons[thread.type] || '💬'}
              </div>

              {/* Center content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 1 }}>
                  {thread.title}
                </div>
                <div style={{ fontSize: 9, color: 'var(--t2)', marginBottom: 1 }}>
                  {spaceName}
                </div>
                <div style={{ fontSize: 8, color: 'var(--t3)' }}>
                  {formatLastActivity(thread.lastActivityAt)}
                </div>
              </div>

              {/* Right side */}
              <div
                onClick={(e) => handleUnfollow(e, thread.id)}
                onMouseEnter={() => setHoveredUnfollow(thread.id)}
                onMouseLeave={() => setHoveredUnfollow(null)}
                style={{
                  fontSize: 9,
                  padding: '3px 8px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: isHovered ? 'var(--rl)' : 'var(--gl)',
                  color: isHovered ? 'var(--r)' : 'var(--g)',
                  fontWeight: 500,
                  flexShrink: 0,
                  transition: 'all .1s',
                }}
              >
                {isHovered ? 'Unfollow' : '✓ Following'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
