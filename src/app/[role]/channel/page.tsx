'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChatMessageBubble, ChatInput } from '@/components/chat/ChatArea';
import { MobileContainer, MobileHeader, MobileBody, MobileFooter } from '@/components/chat/MobileChat';
import { ChatMessage } from '@/config/types';

const channelTabs = ['#general', '#venue', '#catering'];

const initialMessages: ChatMessage[] = [
  { id: 'msg-1', sender: 'Alex', senderEntity: 'Acme Capital', senderColor: 'var(--a)', text: 'Meeting Thursday.', time: '10:15', type: 'incoming' },
  { id: 'msg-2', sender: 'You', senderEntity: 'EventCo', senderColor: 'var(--g)', text: 'Venue shortlist in #venue.', time: '10:22', type: 'outgoing' },
  { id: 'msg-3', sender: 'David K.', senderEntity: 'SpeakerBureau', senderColor: 'var(--am)', text: 'Speakers at 8/12.', time: '11:04', type: 'incoming' },
];

export default function ChannelPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const handleSend = (text: string) => {
    setMessages(prev => [...prev, {
      id: `msg-${Date.now()}`,
      sender: 'You',
      senderEntity: 'EventCo',
      senderColor: 'var(--g)',
      text,
      time: 'Just now',
      type: 'outgoing',
    }]);
  };

  return (
    <MobileContainer>
      <MobileHeader>
        <span
          style={{ cursor: 'pointer' }}
          onClick={() => router.push('/participant/my-projects')}
        >←</span>
        <div>
          <div style={{ fontWeight: 500, fontSize: 11 }}>Summit 2026</div>
          <div style={{ fontSize: 8, color: 'var(--t2)' }}>#general · 14 members</div>
        </div>
      </MobileHeader>
      <MobileBody>
        <div style={{ display: 'flex', gap: 3, marginBottom: 6 }}>
          {channelTabs.map((tab, i) => (
            <span key={tab} style={{
              padding: '2px 6px', borderRadius: 8, fontSize: 8, cursor: 'pointer',
              background: i === 0 ? 'var(--al)' : 'var(--bg)',
              color: i === 0 ? 'var(--a)' : 'var(--t2)',
              fontWeight: i === 0 ? 500 : 400,
            }}>{tab}</span>
          ))}
        </div>
        {messages.map(msg => (
          <ChatMessageBubble key={msg.id} msg={msg} />
        ))}
      </MobileBody>
      <MobileFooter>
        <ChatInput placeholder="Message #general..." onSend={handleSend} />
      </MobileFooter>
    </MobileContainer>
  );
}
