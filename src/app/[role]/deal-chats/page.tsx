'use client';

import { Pill, Avatar } from '@/components/ui/index';
import { ChatArea } from '@/components/chat/ChatArea';
import { TwoPaneLayout } from '@/components/layouts/TwoPaneLayout';
import { dealChatMessages, operatorDealConversations } from '@/data/mock';

const items = operatorDealConversations.map((c, i) => ({
  id: `deal-conv-${i}`,
  ...c,
}));

export default function DealChatsPage() {
  return (
    <TwoPaneLayout
      listHeader="Deal chats"
      items={items}
      renderItem={(item, selected) => {
        const conv = item as typeof items[number];
        return (
          <div>
            <div style={{ fontSize: 10, fontWeight: 500 }}>{conv.name}</div>
            <div style={{ fontSize: 9, color: 'var(--t2)' }}>{conv.preview}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
              <span style={{ fontSize: 8, color: 'var(--t3)' }}>{conv.time}</span>
              {(conv.unread as number) > 0 && <Pill variant="danger">{conv.unread as number}</Pill>}
            </div>
          </div>
        );
      }}
      renderContent={() => (
        <ChatArea
          headerLeft={
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Avatar initials="JS" colorIndex={4} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 500 }}>John Smith</div>
                <div style={{ fontSize: 9, color: 'var(--t2)' }}>Meridian Fund III</div>
              </div>
            </div>
          }
          messages={[
            { id: 'sys-1', text: 'Private chat', type: 'system', time: '' },
            ...dealChatMessages,
          ]}
          placeholder="Reply to John..."
        />
      )}
    />
  );
}
