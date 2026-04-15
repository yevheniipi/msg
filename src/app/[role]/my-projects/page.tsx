'use client';

import { useRouter } from 'next/navigation';
import { Avatar } from '@/components/ui/index';
import { MobileContainer, MobileHeader, MobileBody, MobileListItem } from '@/components/chat/MobileChat';

export default function MyProjectsPage() {
  const router = useRouter();

  return (
    <MobileContainer>
      <MobileHeader>
        <span style={{ fontSize: 13, fontWeight: 500 }}>My projects</span>
      </MobileHeader>
      <MobileBody noPadding>
        <MobileListItem onClick={() => router.push('/participant/channel')}>
          <Avatar initials="P" colorIndex={1} size={24} style={{ borderRadius: 6, fontSize: 8 }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 11 }}>Summit 2026</strong>
              <span style={{
                minWidth: 13, height: 13, borderRadius: 7,
                background: 'var(--r)', color: 'white', fontSize: 7,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>3</span>
            </div>
            <div style={{ fontSize: 9, color: 'var(--t2)' }}>#general — Meeting Thursday</div>
          </div>
        </MobileListItem>
        <MobileListItem onClick={() => router.push('/participant/channel')}>
          <Avatar initials="P" colorIndex={1} size={24} style={{ borderRadius: 6, fontSize: 8 }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 11 }}>Fund IV DD</strong>
            </div>
            <div style={{ fontSize: 9, color: 'var(--t2)' }}>#overview — Welcome</div>
          </div>
        </MobileListItem>
      </MobileBody>
    </MobileContainer>
  );
}
