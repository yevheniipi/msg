'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar } from '@/components/ui/index';
import { ChatMessageBubble, ChatInput } from '@/components/chat/ChatArea';
import { MobileContainer, MobileHeader, MobileBody, MobileFooter } from '@/components/chat/MobileChat';
import { investorChatMessages } from '@/data/mock';
import { ChatMessage } from '@/config/types';

export default function ActiveChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(investorChatMessages);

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
          onClick={() => router.push('/investor/inbox')}
          style={{ cursor: 'pointer', fontSize: 14 }}
        >
          ←
        </span>
        <Avatar colorIndex={1} initials="AC" size={20} />
        <div>
          <div style={{ fontWeight: 500, fontSize: 11 }}>Acme Capital</div>
          <div style={{ fontSize: 8, color: 'var(--g)' }}>Alex typing...</div>
        </div>
      </MobileHeader>
      <MobileBody>
        <div style={{ textAlign: 'center', fontSize: 8, color: 'var(--t3)', margin: '6px 0' }}>
          Private
        </div>
        {messages.map((msg, i) => {
          if (i === 0) {
            const enhanced: ChatMessage = {
              ...msg,
              text: `Q1 2026 Report\n${msg.text.replace('Q1 2026 Report\n', '')}`,
            };
            return (
              <div key={msg.id}>
                <ChatMessageBubble msg={enhanced} />
              </div>
            );
          }
          return <ChatMessageBubble key={msg.id} msg={msg} />;
        })}
      </MobileBody>
      <MobileFooter>
        <ChatInput placeholder="Reply..." onSend={handleSend} />
      </MobileFooter>
    </MobileContainer>
  );
}
