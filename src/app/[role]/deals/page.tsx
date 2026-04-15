'use client';

import { useParams, useRouter } from 'next/navigation';
import { PageTitle, PageSubtitle, Table, Td, TdName, Pill, Button } from '@/components/ui/index';
import { useAppData } from '@/context/AppDataContext';

const managerDeals = [
  { id: 'md-1', prospect: 'John Smith', funds: ['Meridian', 'Vertex'], chats: '3 active', status: 'Active' },
  { id: 'md-2', prospect: 'Emma Wilson', funds: ['Apex', 'Summit'], chats: '2 active', status: 'Active' },
];

export default function DealsPage() {
  const router = useRouter();
  const params = useParams();
  const role = params.role as string;
  const { deals } = useAppData();

  if (role === 'manager') {
    return (
      <div>
        <div>
          <PageTitle>Deal spaces</PageTitle>
          <PageSubtitle>Monitor — read-only access to all chats</PageSubtitle>
        </div>
        <Table headers={['Prospect', 'Funds', 'Chats', 'Status']}>
          {managerDeals.map(deal => (
            <tr key={deal.id}>
              <TdName>{deal.prospect}</TdName>
              <Td>{deal.funds.join(', ')}</Td>
              <Td>{deal.chats}</Td>
              <Td><Pill variant="active">{deal.status}</Pill></Td>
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
          <PageTitle>Deal spaces</PageTitle>
          <PageSubtitle>{deals.length} active</PageSubtitle>
        </div>
        <Button variant="primary" onClick={() => router.push('/admin/deals/new')}>+ New</Button>
      </div>
      <Table headers={['Prospect', 'Funds', 'Status']}>
        {deals.map(deal => (
          <tr key={deal.id} onClick={() => router.push(`/admin/deals/${deal.id}`)} style={{ cursor: 'pointer' }}>
            <TdName>{deal.prospect}</TdName>
            <Td>{deal.funds.join(', ')}</Td>
            <Td><Pill variant="active">{deal.status}</Pill></Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
