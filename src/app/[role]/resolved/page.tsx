'use client';

import { useRouter } from 'next/navigation';
import { Avatar, Button } from '@/components/ui/index';
import { ChatMessageBubble } from '@/components/chat/ChatArea';
import { MobileContainer, MobileHeader, MobileBody, MobileFooter } from '@/components/chat/MobileChat';
import { resolvedChatMessages } from '@/data/mock';
import { useToast } from '@/context/ToastContext';

export default function ResolvedPage() {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <MobileContainer>
      <MobileHeader>
        <span
          onClick={() => router.push('/investor/inbox')}
          style={{ cursor: 'pointer', fontSize: 14 }}
        >
          ←
        </span>
        <Avatar colorIndex={1} initials="AC" size={20} />
        <div>
          <div style={{ fontWeight: 500, fontSize: 11 }}>Acme Capital · Q4 2025</div>
        </div>
      </MobileHeader>
      <MobileBody>
        {resolvedChatMessages.map(msg => (
          <ChatMessageBubble key={msg.id} msg={msg} />
        ))}
      </MobileBody>
      <MobileFooter>
        <div
          style={{
            textAlign: 'center',
            padding: 12,
            background: 'var(--bg)',
            borderRadius: 6,
          }}
        >
          <p style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 4 }}>
            Chat ended. All resolved.
          </p>
          <Button
            variant="primary"
            onClick={() => showToast('Restarted!')}
            style={{ height: 24, fontSize: 9 }}
          >
            ↻ Restart
          </Button>
        </div>
      </MobileFooter>
    </MobileContainer>
  );
}
