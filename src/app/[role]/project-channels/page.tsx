'use client';

import { ChatArea } from '@/components/chat/ChatArea';
import { TwoPaneGrouped } from '@/components/layouts/TwoPaneLayout';
import { projectChatMessages, operatorProjectGroups } from '@/data/mock';

const groups = operatorProjectGroups.map((g) => ({
  name: g.name,
  items: g.channels.map((ch) => ({
    id: `${g.name}--${ch}`,
    label: ch,
  })),
}));

export default function ProjectChannelsPage() {
  return (
    <TwoPaneGrouped
      groups={groups}
      renderContent={(selectedId) => {
        const channel = selectedId.split('--')[1] || '#general';
        const projectName = selectedId.split('--')[0] || 'Summit 2026';
        return (
          <ChatArea
            headerLeft={
              <div>
                <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--a)' }}>{channel}</div>
                <div style={{ fontSize: 9, color: 'var(--t2)' }}>{projectName}</div>
              </div>
            }
            messages={projectChatMessages}
            placeholder={`Message ${channel}...`}
          />
        );
      }}
    />
  );
}
