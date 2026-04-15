'use client';

import { useRouter } from 'next/navigation';
import { Avatar, Card, Button } from '@/components/ui/index';
import { MobileContainer, MobileHeader, MobileBody } from '@/components/chat/MobileChat';
import { prospectFunds } from '@/data/mock';

export default function OpportunitiesPage() {
  const router = useRouter();

  return (
    <MobileContainer>
      <MobileHeader>
        <span style={{ fontSize: 13, fontWeight: 500 }}>My opportunities</span>
      </MobileHeader>
      <MobileBody>
        {prospectFunds.map((fund, i) => (
          <Card key={i}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Avatar initials={fund.initials} colorIndex={fund.colorIndex} size={24} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{fund.name}</div>
                <div style={{ fontSize: 9, color: 'var(--t2)' }}>{fund.desc}</div>
              </div>
            </div>
            <div style={{ fontSize: 10, color: 'var(--t2)', lineHeight: 1.4, marginBottom: 6 }}>
              {fund.detail}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button style={{ height: 22, fontSize: 9 }}>Materials</Button>
              <Button
                variant="primary"
                style={{ height: 22, fontSize: 9 }}
                onClick={() => router.push('/prospect/fund-chat')}
              >
                Chat
              </Button>
            </div>
          </Card>
        ))}
      </MobileBody>
    </MobileContainer>
  );
}
