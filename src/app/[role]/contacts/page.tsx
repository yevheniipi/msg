'use client';

import { PageTitle, PageSubtitle, Table, Td, TdName } from '@/components/ui/index';
import { contacts } from '@/data/mock';

export default function ContactsPage() {
  return (
    <div>
      <PageTitle>Contacts</PageTitle>
      <PageSubtitle>{contacts.length} contacts</PageSubtitle>
      <Table headers={['Name', 'Email', 'Lists']}>
        {contacts.map(c => (
          <tr key={c.email}>
            <TdName>{c.name}</TdName>
            <Td>{c.email}</Td>
            <Td>{c.lists.join(', ')}</Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
