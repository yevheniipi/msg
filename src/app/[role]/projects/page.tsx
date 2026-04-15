'use client';

import { useParams, useRouter } from 'next/navigation';
import { PageTitle, PageSubtitle, Table, Td, TdName, Pill, Button } from '@/components/ui/index';
import { useAppData } from '@/context/AppDataContext';

const managerProjects = [
  { id: 'proj-1', name: 'Summit 2026', companies: 'Acme\u00b7EventCo\u00b7SpeakerBureau', channels: 5, messagesToday: 14 },
  { id: 'proj-2', name: 'Fund IV DD', companies: 'Acme\u00b7Meridian', channels: 4, messagesToday: 8 },
];

export default function ProjectsPage() {
  const router = useRouter();
  const params = useParams();
  const role = params.role as string;
  const { projects } = useAppData();

  if (role === 'manager') {
    return (
      <div>
        <div>
          <PageTitle>Projects</PageTitle>
          <PageSubtitle>View all project activity — click to browse channels and chats</PageSubtitle>
        </div>
        <Table headers={['Project', 'Companies', 'Channels', 'Messages today']}>
          {managerProjects.map(p => (
            <tr key={p.id} onClick={() => router.push(`/manager/projects/${p.id}`)} style={{ cursor: 'pointer' }}>
              <TdName>{p.name}</TdName>
              <Td>{p.companies}</Td>
              <Td>{p.channels}</Td>
              <Td>{p.messagesToday}</Td>
            </tr>
          ))}
        </Table>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <PageTitle>Projects</PageTitle>
          <PageSubtitle>{projects.length} projects</PageSubtitle>
        </div>
        <Button variant="primary" onClick={() => router.push('/admin/projects/new')}>+ New</Button>
      </div>
      <Table headers={['Project', 'Companies', 'Channels', 'Status']}>
        {projects.map(p => (
          <tr key={p.id} onClick={() => router.push(`/admin/projects/${p.id}`)} style={{ cursor: 'pointer' }}>
            <TdName>{p.name}</TdName>
            <Td>{p.companies.length}</Td>
            <Td>{p.channels.length}</Td>
            <Td><Pill variant="active">{p.status}</Pill></Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
