'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTitle, PageSubtitle, Table, Td, TdName, Pill, Button } from '@/components/ui/index';

const PENDING_ITEMS = [
  { id: '1', name: 'Q2 2026 Report', type: 'Broadcast', creator: 'Jane Davis', created: '2 hours ago' },
  { id: '2', name: 'Fund IV DD Project', type: 'Project', creator: 'Alex Johnson', created: '1 day ago' },
  { id: '3', name: 'Deal: New Prospect', type: 'Deal Space', creator: 'Jane Davis', created: '3 days ago' },
];

const TYPE_PILL_VARIANT: Record<string, string> = {
  Broadcast: 'coral',
  Project: 'purple',
  'Deal Space': 'active',
};

export default function ApprovalsPage() {
  const router = useRouter();
  const { currentRole } = useAuth();
  const { showToast } = useToast();
  const [approved, setApproved] = useState<Record<string, boolean>>({});

  // Manager and admin only
  if (currentRole !== 'admin' && currentRole !== 'manager') {
    if (typeof window !== 'undefined') router.replace('/inbox');
    return null;
  }

  return (
    <div>
      <PageTitle>Approvals</PageTitle>
      <PageSubtitle>Pending items requiring approval</PageSubtitle>

      <Table headers={['Item', 'Type', 'Creator', 'Created', 'Actions']}>
        {PENDING_ITEMS.map(item => (
          <tr key={item.id} style={{ opacity: approved[item.id] ? 0.3 : 1, transition: 'opacity .3s' }}>
            <TdName>{item.name}</TdName>
            <Td>
              <Pill variant={(TYPE_PILL_VARIANT[item.type] || 'active') as any}>{item.type}</Pill>
            </Td>
            <Td>{item.creator}</Td>
            <Td>{item.created}</Td>
            <Td>
              <div style={{ display: 'flex', gap: 4 }}>
                <Button
                  variant="green"
                  onClick={() => {
                    setApproved(prev => ({ ...prev, [item.id]: true }));
                    showToast('Approved!');
                  }}
                >
                  Approve
                </Button>
                <Button
                  onClick={() => showToast('Rejected')}
                >
                  Reject
                </Button>
              </div>
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
