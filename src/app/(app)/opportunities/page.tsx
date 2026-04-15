'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Avatar, Card, Button, PageTitle, PageSubtitle } from '@/components/ui/index';

const FUNDS = [
  { id: 'f1', name: 'Meridian Partners', fund: 'Fund III \u00b7 PE \u00b7 $500M', detail: 'Mid-market healthcare & tech', initials: 'MP', color: 3 },
  { id: 'f2', name: 'Vertex Capital', fund: 'RE Fund II \u00b7 $300M', detail: 'Industrial & logistics Europe', initials: 'VC', color: 2 },
  { id: 'f3', name: 'Pinnacle Group', fund: 'Growth IV \u00b7 $400M', detail: 'Fintech & enterprise SaaS', initials: 'PG', color: 5 },
];

export default function OpportunitiesPage() {
  const router = useRouter();
  const { currentUser } = useAuth();

  return (
    <div style={{ maxWidth: 400, margin: '0 auto' }}>
      <PageTitle>Opportunities</PageTitle>
      <PageSubtitle>Fund opportunities available to you</PageSubtitle>

      {FUNDS.map((fund) => (
        <Card key={fund.id}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Avatar initials={fund.initials} colorIndex={fund.color} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{fund.name}</div>
              <div style={{ fontSize: 9, color: 'var(--t2)' }}>{fund.fund}</div>
            </div>
          </div>
          <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 10 }}>
            {fund.detail}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <Button variant="default">Materials</Button>
            <Button variant="primary" onClick={() => router.push('/spaces')}>Chat</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
