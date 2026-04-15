'use client';

import { useRouter } from 'next/navigation';
import { Avatar } from '@/components/ui/index';
import { MobileContainer, MobileHeader, MobileBody, MobileListItem } from '@/components/chat/MobileChat';
import { investorMessages } from '@/data/mock';

export default function InboxPage() {
  const router = useRouter();

  return (
    <MobileContainer>
      <MobileHeader>
        <span style={{ fontSize: 13, fontWeight: 500 }}>Messages</span>
      </MobileHeader>
      <MobileBody noPadding>
        {investorMessages.map((item, i) => (
          <MobileListItem
            key={i}
            onClick={() =>
              router.push(item.unread ? '/investor/active-chat' : '/investor/resolved')
            }
          >
            <Avatar colorIndex={item.colorIndex} initials={item.initials} size={24} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 11 }}>{item.name}</strong>
                <span style={{ fontSize: 8, color: 'var(--t3)' }}>{item.time}</span>
              </div>
              <div style={{ fontSize: 10, marginTop: 1 }}>{item.subject}</div>
              <div style={{ fontSize: 9, color: 'var(--t2)', marginTop: 1 }}>{item.preview}</div>
            </div>
            {item.unread && (
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: 'var(--a)',
                  flexShrink: 0,
                }}
              />
            )}
          </MobileListItem>
        ))}
      </MobileBody>
    </MobileContainer>
  );
}
