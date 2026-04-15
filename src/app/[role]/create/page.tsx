'use client';

import { useRouter } from 'next/navigation';
import { PageTitle, PageSubtitle, StatGrid, Card, Pill } from '@/components/ui/index';

export default function CreatePage() {
  const router = useRouter();

  const items = [
    { pill: 'Scenario A', pillVariant: 'coral' as const, title: 'Deal space', desc: 'Create a private room for a prospect to explore fund opportunities.', href: '/admin/deals/new' },
    { pill: 'Scenario B', pillVariant: 'success' as const, title: 'Broadcast', desc: 'Send a message to a list of contacts and manage replies.', href: '/admin/broadcasts/new' },
    { pill: 'Scenario C', pillVariant: 'active' as const, title: 'Project', desc: 'Set up a multi-company workspace with channels and groups.', href: '/admin/projects/new' },
  ];

  return (
    <div>
      <PageTitle>Create new</PageTitle>
      <PageSubtitle>Choose what you want to create</PageSubtitle>
      <StatGrid columns={3}>
        {items.map(item => (
          <Card key={item.title} onClick={() => router.push(item.href)} style={{ cursor: 'pointer' }}>
            <Pill variant={item.pillVariant} style={{ marginBottom: 6 }}>{item.pill}</Pill>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{item.title}</div>
            <div style={{ fontSize: 10, color: 'var(--t2)', lineHeight: 1.4 }}>{item.desc}</div>
          </Card>
        ))}
      </StatGrid>
    </div>
  );
}
