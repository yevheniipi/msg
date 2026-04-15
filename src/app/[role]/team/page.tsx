'use client';

import { useParams } from 'next/navigation';
import { PageTitle, PageSubtitle, Table, Td, TdName, Avatar, Card } from '@/components/ui/index';
import { teamMembers } from '@/data/mock';

export default function TeamPage() {
  const params = useParams();
  const role = params.role as string;

  if (role === 'manager') {
    const operators = teamMembers.filter(m => m.role === 'Operator');
    return (
      <div>
        <PageTitle>Team</PageTitle>
        <PageSubtitle>{operators.length} operators</PageSubtitle>
        <Table headers={['Name', 'Role', 'Deal chats', 'Broadcast chats', 'Project channels', 'Capacity', 'Status']}>
          {operators.map(m => {
            const barColor = m.capacity! > 90 ? 'var(--r)' : m.capacity! > 70 ? 'var(--a)' : 'var(--g)';
            return (
              <tr key={m.name}>
                <Td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Avatar initials={m.initials!} colorIndex={m.colorIndex!} size={22} />
                    <span style={{ fontWeight: 500 }}>{m.name}</span>
                  </div>
                </Td>
                <Td>{m.role}</Td>
                <Td>{m.dealChats}</Td>
                <Td>{m.broadcastChats}</Td>
                <Td>{m.projectChannels}</Td>
                <Td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 50, height: 5, background: 'var(--b)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${m.capacity}%`, background: barColor, borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 10, color: 'var(--t3)' }}>{m.capacity}%</span>
                  </div>
                </Td>
                <Td>{m.status}</Td>
              </tr>
            );
          })}
        </Table>
      </div>
    );
  }

  return (
    <div>
      <PageTitle>Team</PageTitle>
      <PageSubtitle>{teamMembers.length} members</PageSubtitle>
      <Table headers={['Name', 'Role', 'Chats']}>
        {teamMembers.map(m => (
          <tr key={m.name}>
            <TdName>{m.name}</TdName>
            <Td>{m.role}</Td>
            <Td>{m.role === 'Manager' ? '—' : m.chats}</Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
