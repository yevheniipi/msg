'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getCampaigns, getCampaign } from '@/data/broadcasts';
import { getQueueItems, getQueueStats } from '@/data/queue';
import { PageTitle, StatCard, StatGrid, Card, Table, Td, TdName, Avatar, Pill } from '@/components/ui/index';

export default function DashboardPage() {
  const router = useRouter();
  const { currentRole, currentEntity, currentUser, getMembersOfEntity, getUserById, storeVersion } = useAuth();

  // Redirect non-admin/manager
  if (currentRole !== 'admin' && currentRole !== 'manager') {
    if (typeof window !== 'undefined') router.replace('/inbox');
    return null;
  }

  const entityId = currentEntity?.id ?? '';

  const campaigns = useMemo(() => getCampaigns(entityId), [entityId, storeVersion]);
  const campaignsWithStats = useMemo(
    () => campaigns.map(c => ({ ...c, ...(getCampaign(c.id) || { stats: { sent: 0, delivered: 0, read: 0, replied: 0 } }) })),
    [campaigns, storeVersion],
  );

  const queueItems = useMemo(() => getQueueItems(entityId), [entityId, storeVersion]);
  const queueStats = useMemo(() => getQueueStats(entityId), [entityId, storeVersion]);
  const activeReplies = queueItems.filter(qi => qi.status !== 'done').length;

  // Operators
  const store = useAuth();
  const operators = useMemo(() => {
    if (!currentEntity) return [];
    const members = getMembersOfEntity(currentEntity.id);
    // Get memberships to find operators
    const allItems = getQueueItems(entityId);
    return members.map(u => {
      const assigned = allItems.filter(qi => qi.assigneeUserId === u.id && qi.status !== 'done').length;
      const resolved = allItems.filter(qi => qi.assigneeUserId === u.id && qi.status === 'done').length;
      return { ...u, assigned, resolved };
    });
  }, [currentEntity, entityId, storeVersion, getMembersOfEntity]);

  // SLA data for managers
  const slaPending4h = useMemo(() => {
    const now = Date.now();
    return queueItems.filter(qi => {
      if (qi.status === 'done') return false;
      const created = new Date(qi.createdAt).getTime();
      const hoursElapsed = (now - created) / 3600000;
      return hoursElapsed > 4;
    });
  }, [queueItems]);

  const slaPending24h = useMemo(() => {
    const now = Date.now();
    return queueItems.filter(qi => {
      if (qi.status === 'done') return false;
      const created = new Date(qi.createdAt).getTime();
      const hoursElapsed = (now - created) / 3600000;
      return hoursElapsed > 24;
    });
  }, [queueItems]);

  function formatElapsed(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return '<1h';
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  }

  return (
    <div>
      <PageTitle>Dashboard</PageTitle>

      {/* Stats */}
      <StatGrid columns={4}>
        <StatCard label="Total Broadcasts" value={campaigns.length} />
        <StatCard label="Active Replies" value={activeReplies} />
        <StatCard label="Avg Response Time" value="2.4h" />
        <StatCard label="Unassigned" value={queueStats.unassigned} color="var(--r)" />
      </StatGrid>

      {/* Broadcast Performance */}
      <Card>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Broadcast Performance</div>
        <Table headers={['Campaign', 'Sent', 'Read %', 'Replied %', 'Avg Response']}>
          {campaignsWithStats.map(c => {
            const sent = c.stats.sent || 1;
            const readPct = sent > 0 ? Math.round((c.stats.read / sent) * 100) : 0;
            const repliedPct = sent > 0 ? Math.round((c.stats.replied / sent) * 100) : 0;
            return (
              <tr
                key={c.id}
                onClick={() => router.push(`/broadcasts/${c.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <TdName>{c.title}</TdName>
                <Td>{c.stats.sent}</Td>
                <Td>{readPct}%</Td>
                <Td>{repliedPct}%</Td>
                <Td>2.4h</Td>
              </tr>
            );
          })}
          {campaignsWithStats.length === 0 && (
            <tr><Td style={{ textAlign: 'center', color: 'var(--t3)' }}>No campaigns yet</Td></tr>
          )}
        </Table>
      </Card>

      {/* Team Workload */}
      <Card>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Team Workload</div>
        {operators.map(op => {
          const capacity = op.assigned; // items as capacity proxy
          const maxCapacity = 10;
          const pct = Math.min((capacity / maxCapacity) * 100, 100);
          const barColor = pct < 70 ? 'var(--g)' : pct < 90 ? 'var(--am)' : 'var(--r)';
          return (
            <div key={op.id} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0',
              borderBottom: '1px solid var(--b)',
            }}>
              <Avatar initials={op.initials} colorIndex={op.avatarColor} size={24} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 500 }}>{op.name}</div>
                <div style={{ fontSize: 9, color: 'var(--t2)' }}>{op.assigned} assigned</div>
              </div>
              <div style={{ width: 100, height: 4, background: 'var(--bg)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: 2 }} />
              </div>
            </div>
          );
        })}
        {operators.length === 0 && (
          <div style={{ fontSize: 10, color: 'var(--t3)', textAlign: 'center', padding: 12 }}>No team members found</div>
        )}
      </Card>

      {/* SLA Tracking (Manager only) */}
      {currentRole === 'manager' && (
        <Card>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>SLA Tracking</div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
            <div style={{
              padding: '6px 12px', borderRadius: 6,
              background: 'var(--aml)', color: 'var(--am)', fontSize: 11, fontWeight: 500,
            }}>
              Pending &gt;4h: {slaPending4h.length}
            </div>
            <div style={{
              padding: '6px 12px', borderRadius: 6,
              background: 'var(--rl)', color: 'var(--r)', fontSize: 11, fontWeight: 500,
            }}>
              Pending &gt;24h: {slaPending24h.length}
            </div>
          </div>
          {slaPending4h.length > 0 ? (
            <Table headers={['Recipient', 'Time Elapsed', 'Status']}>
              {slaPending4h.map(qi => {
                const elapsed = formatElapsed(qi.createdAt);
                const hours = (Date.now() - new Date(qi.createdAt).getTime()) / 3600000;
                const variant = hours > 24 ? 'danger' : 'pending';
                return (
                  <tr key={qi.id}>
                    <TdName>{qi.counterpartyName || qi.title}</TdName>
                    <Td><Pill variant={variant}>{elapsed}</Pill></Td>
                    <Td><Pill variant="active">{qi.status}</Pill></Td>
                  </tr>
                );
              })}
            </Table>
          ) : (
            <div style={{ fontSize: 10, color: 'var(--t3)', textAlign: 'center', padding: 8 }}>
              No SLA breaches
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
