'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BackLink, PageTitle, PageSubtitle, Tabs, Card, Avatar, Pill, Button, Table, Td, TdName } from '@/components/ui/index';
import { useAppData } from '@/context/AppDataContext';
import { managerProjectChannels } from '@/data/mock';

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.projectId as string;
  const role = params.role as string;
  const { projects } = useAppData();
  const project = projects.find(p => p.id === projectId);
  const [tab, setTab] = useState(0);

  if (!project) return <div style={{ padding: 20, fontSize: 12 }}>Project not found</div>;

  if (role === 'manager') {
    return (
      <div>
        <BackLink onClick={() => router.push('/manager/projects')}>← Back to projects</BackLink>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <PageTitle>{project.name}</PageTitle>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 11, color: 'var(--t2)' }}>{project.companies.join(', ')}</span>
          <Pill variant="pending">Read-only</Pill>
        </div>
        <Table headers={['Name', 'Members', 'Messages', 'Last activity']}>
          {managerProjectChannels.map(ch => (
            <tr
              key={ch.name}
              onClick={() => router.push(`/manager/projects/${projectId}/chat?channel=${encodeURIComponent(ch.name)}`)}
              style={{ cursor: 'pointer' }}
            >
              <TdName>{ch.name}</TdName>
              <Td>{ch.members}</Td>
              <Td>{ch.messages}</Td>
              <Td>{ch.lastActivity}</Td>
            </tr>
          ))}
        </Table>
      </div>
    );
  }

  return (
    <div>
      <BackLink onClick={() => router.push('/admin/projects')}>← Back to projects</BackLink>
      <PageTitle>{project.name}</PageTitle>
      <PageSubtitle>{project.companies.join(', ')}</PageSubtitle>
      <Tabs tabs={['Channels', 'Members', 'Groups']} activeTab={tab} onTabChange={setTab} />

      {tab === 0 && (
        <>
          {project.channels.map(ch => (
            <Card
              key={ch}
              onClick={() => router.push(`/admin/projects/${projectId}/chat?channel=${encodeURIComponent(ch)}`)}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div style={{ fontSize: 12, fontWeight: 500 }}>{ch}</div>
              <Pill variant={ch === '#announcements' ? 'pending' : 'active'}>
                {ch === '#announcements' ? 'Read-only' : 'Discussion'}
              </Pill>
            </Card>
          ))}
          <Button variant="primary" style={{ marginTop: 4 }}>+ Add channel</Button>
        </>
      )}

      {tab === 1 && (
        <Card>
          <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', marginBottom: 6 }}>Companies</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Avatar initials="AC" colorIndex={1} size={24} />
            <div>
              <div style={{ fontSize: 11, fontWeight: 500 }}>Acme Capital (you)</div>
              <div style={{ fontSize: 9, color: 'var(--t3)' }}>Admin</div>
            </div>
          </div>
          {project.companies.map((co, i) => (
            <div key={co} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: i < project.companies.length - 1 ? 6 : 0 }}>
              <Avatar initials={co.split(' ').map(n => n[0]).join('')} colorIndex={(i % 5) + 2} size={24} />
              <div style={{ fontSize: 11, fontWeight: 500 }}>{co}</div>
              <Pill variant="pending" style={{ marginLeft: 'auto' }}>Invite sent</Pill>
            </div>
          ))}
        </Card>
      )}

      {tab === 2 && (
        <>
          {project.groups.map(g => (
            <Card key={g} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Pill variant="purple">{g}</Pill>
              </div>
              <Button>+ Members</Button>
            </Card>
          ))}
          <Button variant="primary" style={{ marginTop: 4 }}>+ Create group</Button>
        </>
      )}
    </div>
  );
}
