'use client';

import { useParams } from 'next/navigation';
import { PageTitle, PageSubtitle, StatGrid, StatCard, Card, Avatar } from '@/components/ui/index';
import { teamMembers } from '@/data/mock';

export default function DashboardPage() {
  const params = useParams();
  const role = params.role as string;

  if (role === 'manager') {
    const members = teamMembers.filter(m => m.role === 'Operator');
    return (
      <div>
        <PageTitle>Dashboard</PageTitle>
        <PageSubtitle>Manager overview</PageSubtitle>
        <StatGrid columns={4}>
          <StatCard label="Deal spaces" value={4} />
          <StatCard label="Broadcasts" value={128} />
          <StatCard label="Projects" value={4} />
          <StatCard label="Unread" value={16} color="var(--r)" />
        </StatGrid>
        <Card>
          <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '.2px', marginBottom: 8 }}>
            Team workload
          </div>
          {members.map((m, i) => {
            const barColor = m.capacity! > 90 ? 'var(--r)' : m.capacity! > 70 ? 'var(--a)' : 'var(--g)';
            return (
              <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: i < members.length - 1 ? 10 : 0 }}>
                <Avatar initials={m.initials!} colorIndex={m.colorIndex!} size={28} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontSize: 11, fontWeight: 500 }}>{m.name}</span>
                    <span style={{ fontSize: 10, color: 'var(--t3)' }}>{m.chats} chats</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--b)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${m.capacity}%`, background: barColor, borderRadius: 3, transition: 'width .3s' }} />
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--t3)', marginTop: 2 }}>{m.capacity}% capacity</div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    );
  }

  // Admin dashboard
  return (
    <div>
      <PageTitle>Dashboard</PageTitle>
      <PageSubtitle>Acme Capital overview</PageSubtitle>
      <StatGrid columns={3}>
        <StatCard label="Deal spaces" value={4} />
        <StatCard label="Broadcasts" value={128} />
        <StatCard label="Projects" value={3} />
      </StatGrid>
    </div>
  );
}
