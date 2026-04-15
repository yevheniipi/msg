'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageTitle, PageSubtitle, Button, Table, Td, TdName } from '@/components/ui/index';

const DISTRIBUTION_LISTS = [
  { name: 'Fund III LPs', members: 487, created: 'Jan 2024' },
  { name: 'Fund IV Prospects', members: 124, created: 'Mar 2025' },
  { name: 'Annual Meeting Invitees', members: 512, created: 'Nov 2025' },
];

export default function ContactsPage() {
  const router = useRouter();
  const { currentRole } = useAuth();
  const { showToast } = useToast();

  // Admin only
  if (currentRole !== 'admin') {
    if (typeof window !== 'undefined') router.replace('/inbox');
    return null;
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
        <PageTitle>Contacts</PageTitle>
        <Button variant="primary">+ New List</Button>
      </div>
      <PageSubtitle>Distribution list management</PageSubtitle>

      <Table headers={['Name', 'Members', 'Created', 'Actions']}>
        {DISTRIBUTION_LISTS.map((list, i) => (
          <tr key={i}>
            <TdName>{list.name}</TdName>
            <Td>{list.members}</Td>
            <Td>{list.created}</Td>
            <Td>
              <Button onClick={() => showToast(`Editing ${list.name}`)}>Edit</Button>
            </Td>
          </tr>
        ))}
      </Table>

      <div style={{ marginTop: 12 }}>
        <Button onClick={() => showToast('CSV import coming soon')}>Import CSV</Button>
      </div>
    </div>
  );
}
