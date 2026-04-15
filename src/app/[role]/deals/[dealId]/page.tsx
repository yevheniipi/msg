'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BackLink, PageTitle, PageSubtitle, Tabs, Card, Avatar, Pill } from '@/components/ui/index';
import { useAppData } from '@/context/AppDataContext';

export default function DealDetailPage() {
  const router = useRouter();
  const params = useParams();
  const dealId = params.dealId as string;
  const { deals } = useAppData();
  const deal = deals.find(d => d.id === dealId);
  const [tab, setTab] = useState(0);

  if (!deal) return <div style={{ padding: 20, fontSize: 12 }}>Deal not found</div>;

  const channelName = (fund: string) => `#${fund.toLowerCase().split(' ')[0]}-chat`;

  return (
    <div>
      <BackLink onClick={() => router.push('/admin/deals')}>← Back to deals</BackLink>
      <PageTitle>Deal: {deal.prospect}</PageTitle>
      <PageSubtitle>{deal.funds.length} funds invited</PageSubtitle>
      <Tabs tabs={['Overview', 'Funds', 'Channels']} activeTab={tab} onTabChange={setTab} />

      {tab === 0 && (
        <>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar initials={deal.prospect.split(' ').map(n => n[0]).join('')} colorIndex={1} size={28} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{deal.prospect}</div>
                <div style={{ fontSize: 9, color: 'var(--t2)' }}>{deal.email}</div>
              </div>
              <Pill variant="pending" style={{ marginLeft: 'auto' }}>Invite sent</Pill>
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', marginBottom: 4 }}>Intro message</div>
            <div style={{ fontSize: 11, lineHeight: 1.5 }}>{deal.message}</div>
          </Card>
          <Card>
            <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', marginBottom: 6 }}>Funds</div>
            {deal.funds.map((fund, i) => (
              <div key={fund} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: i < deal.funds.length - 1 ? 6 : 0 }}>
                <Avatar initials={fund.split(' ').map(n => n[0]).join('')} colorIndex={(i % 5) + 1} size={24} />
                <div style={{ fontSize: 11, fontWeight: 500 }}>{fund}</div>
                <Pill variant="pending" style={{ marginLeft: 'auto' }}>Invite sent</Pill>
              </div>
            ))}
          </Card>
        </>
      )}

      {tab === 1 && (
        <>
          {deal.funds.map((fund, i) => (
            <Card key={fund}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar initials={fund.split(' ').map(n => n[0]).join('')} colorIndex={(i % 5) + 1} size={28} />
                <div style={{ fontSize: 12, fontWeight: 500 }}>{fund}</div>
                <Pill variant="pending" style={{ marginLeft: 'auto' }}>Pending</Pill>
              </div>
            </Card>
          ))}
        </>
      )}

      {tab === 2 && (
        <Card>
          <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', marginBottom: 6 }}>Auto-created channels</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ fontSize: 11, padding: '4px 0', borderBottom: '1px solid var(--b)' }}>#general</div>
            {deal.funds.map(fund => (
              <div key={fund} style={{ fontSize: 11, padding: '4px 0', borderBottom: '1px solid var(--b)' }}>{channelName(fund)}</div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
