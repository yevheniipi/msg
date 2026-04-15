'use client';

import { useRouter } from 'next/navigation';
import { Avatar } from '@/components/ui/index';
import { ChatMessageBubble, ChatInput } from '@/components/chat/ChatArea';
import { MobileContainer, MobileHeader, MobileBody, MobileFooter } from '@/components/chat/MobileChat';
import { prospectChatMessages } from '@/data/mock';
import { useState } from 'react';
import { ChatMessage } from '@/config/types';

export default function FundChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(prospectChatMessages);

  const handleSend = (text: string) => {
    setMessages(prev => [
      ...prev,
      { id: `msg-${Date.now()}`, text, time: 'Just now', type: 'outgoing' },
    ]);
  };

  return (
    <MobileContainer>
      <MobileHeader>
        <span
          style={{ cursor: 'pointer', fontSize: 16 }}
          onClick={() => router.push('/prospect/opportunities')}
        >
          ←
        </span>
        <Avatar initials="MP" colorIndex={3} size={20} />
        <div>
          <div style={{ fontWeight: 500, fontSize: 11 }}>Meridian Partners</div>
          <div style={{ fontSize: 8, color: 'var(--g)' }}>James is typing...</div>
        </div>
      </MobileHeader>
      <MobileBody>
        <div style={{ textAlign: 'center', fontSize: 8, color: 'var(--t3)', marginBottom: 8 }}>
          Private — only you and Meridian
        </div>
        {messages.map(msg => (
          <ChatMessageBubble key={msg.id} msg={msg} />
        ))}
      </MobileBody>
      <MobileFooter>
        <ChatInput placeholder="Chat with Meridian..." onSend={handleSend} />
      </MobileFooter>
    </MobileContainer>
  );
}
