'use client';

import { useParams, useRouter } from 'next/navigation';
import { PageTitle, PageSubtitle, Table, Td, TdName, Pill, Button } from '@/components/ui/index';
import { broadcasts } from '@/data/mock';

export default function BroadcastsPage() {
  const router = useRouter();
  const params = useParams();
  const role = params.role as string;

  if (role === 'manager') {
    return (
      <div>
        <div>
          <PageTitle>Broadcasts</PageTitle>
          <PageSubtitle>Monitor reply activity</PageSubtitle>
        </div>
        <Table headers={['Subject', 'Replies', 'Unread', 'In progress', 'Resolved']}>
          {broadcasts.map(b => (
            <tr key={b.id}>
              <TdName>{b.subject}</TdName>
              <Td>{b.replies}</Td>
              <Td><span style={{ color: 'var(--r)', fontWeight: 500 }}>{b.unread}</span></Td>
              <Td><span style={{ color: 'var(--am)', fontWeight: 500 }}>{b.inProgress}</span></Td>
              <Td><span style={{ color: 'var(--g)', fontWeight: 500 }}>{b.resolved}</span></Td>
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
          <PageTitle>Broadcasts</PageTitle>
          <PageSubtitle>{broadcasts.length} broadcasts</PageSubtitle>
        </div>
        <Button variant="primary" onClick={() => router.push('/admin/broadcasts/new')}>+ New</Button>
      </div>
      <Table headers={['Subject', 'Recipients', 'Replies', 'Status']}>
        {broadcasts.map(b => (
          <tr key={b.id}>
            <TdName>{b.subject}</TdName>
            <Td>{b.recipients}</Td>
            <Td>{b.replies}</Td>
            <Td><Pill variant="success">{b.status}</Pill></Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
