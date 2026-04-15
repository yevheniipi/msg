'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { BackLink, Button, Pill } from '@/components/ui/index';
import { ChatArea } from '@/components/chat/ChatArea';
import { useAppData } from '@/context/AppDataContext';
import { projectChatMessages, managerChatMessages } from '@/data/mock';

export default function ProjectChatPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params.projectId as string;
  const role = params.role as string;
  const channel = searchParams.get('channel') || '#general';
  const { projects } = useAppData();
  const project = projects.find(p => p.id === projectId);

  if (!project) return <div style={{ padding: 20, fontSize: 12 }}>Project not found</div>;

  if (role === 'manager') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '4px 0' }}>
          <BackLink onClick={() => router.push(`/manager/projects/${projectId}`)}>← Back to {project.name}</BackLink>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <ChatArea
            headerLeft={
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{channel}</div>
                <Pill variant="active">{project.name}</Pill>
                <Pill variant="pending">Read-only</Pill>
              </div>
            }
            messages={managerChatMessages}
            readOnly={true}
          />
        </div>
      </div>
    );
  }

  const isReadOnly = channel === '#announcements';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '4px 0' }}>
        <BackLink onClick={() => router.push(`/admin/projects/${projectId}`)}>← Back to {project.name}</BackLink>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ChatArea
          headerLeft={
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{channel}</div>
              <Pill variant="active">{project.name}</Pill>
            </div>
          }
          headerRight={<Button>+ Invite to channel</Button>}
          messages={projectChatMessages}
          placeholder={isReadOnly ? undefined : `Message ${channel}...`}
          readOnly={isReadOnly}
        />
      </div>
    </div>
  );
}
