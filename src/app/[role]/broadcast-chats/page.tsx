'use client';

import { Pill, Avatar } from '@/components/ui/index';
import { ChatArea } from '@/components/chat/ChatArea';
import { TwoPaneLayout } from '@/components/layouts/TwoPaneLayout';
import { broadcastChatMessages, operatorBroadcastConversations } from '@/data/mock';

const items = operatorBroadcastConversations.map((c, i) => ({
  id: `bc-conv-${i}`,
  ...c,
}));

export default function BroadcastChatsPage() {
  return (
    <TwoPaneLayout
      listHeader="Broadcast chats"
      items={items}
      renderItem={(item, selected) => {
        const conv = item as typeof items[number];
        const statusVariant = conv.status === 'Active' ? 'active' : 'success';
        return (
          <div>
            <div style={{ fontSize: 10, fontWeight: 500 }}>{conv.name}</div>
            <div style={{ fontSize: 9, color: 'var(--t2)' }}>{conv.preview}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
              <span style={{ fontSize: 8, color: 'var(--t3)' }}>{conv.time}</span>
              <Pill variant={statusVariant}>{conv.status as string}</Pill>
            </div>
          </div>
        );
      }}
      renderContent={() => (
        <ChatArea
          headerLeft={
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Avatar initials="SL" colorIndex={1} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 500 }}>Sarah Lee</div>
                <div style={{ fontSize: 9, color: 'var(--t2)' }}>Q1 Report</div>
              </div>
            </div>
          }
          messages={[
            { id: 'sys-1', text: 'Private', type: 'system', time: '' },
            ...broadcastChatMessages,
          ]}
          placeholder="Reply to Sarah..."
        />
      )}
    />
  );
}
