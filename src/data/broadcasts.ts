// ============================================================
// Broadcast operations — campaigns, deliveries, creation
// ============================================================

import { store, genId } from './store';
import type {
  BroadcastCampaign,
  BroadcastDelivery,
  QueueStatus,
} from '@/config/types';

export function getCampaigns(entityId: string): BroadcastCampaign[] {
  return store.campaigns.filter((c) => c.senderEntityId === entityId);
}

export function getCampaign(id: string): (BroadcastCampaign & { stats: { sent: number; delivered: number; read: number; replied: number } }) | undefined {
  const campaign = store.campaigns.find((c) => c.id === id);
  if (!campaign) return undefined;

  // Get stats from the linked space metadata or compute from deliveries
  const space = store.spaces.find((s) => s.id === campaign.spaceId);
  const stats = space?.metadata?.stats ?? {
    sent: 0,
    delivered: 0,
    read: 0,
    replied: 0,
  };

  return { ...campaign, stats };
}

interface CreateCampaignInput {
  senderEntityId: string;
  title: string;
  templateBody: string;
  createdByUserId: string;
  recipients: { type: 'user' | 'entity'; id: string }[];
  audienceLabel?: string;
}

export function createCampaign(data: CreateCampaignInput): BroadcastCampaign {
  const now = new Date().toISOString();
  const spaceId = genId('space');
  const campaignId = genId('campaign');

  // Create the broadcast_campaign space
  store.spaces.push({
    id: spaceId,
    type: 'broadcast_campaign',
    title: data.title,
    status: 'active',
    createdAt: now,
    metadata: {
      templateBody: data.templateBody,
      audienceLabel: data.audienceLabel ?? '',
      sentAt: now,
      stats: {
        sent: data.recipients.length,
        delivered: 0,
        read: 0,
        replied: 0,
      },
    },
    participantIds: [
      { type: 'entity', id: data.senderEntityId, role: 'owner', joinedAt: now },
    ],
  });

  // Create campaign record
  const campaign: BroadcastCampaign = {
    id: campaignId,
    senderEntityId: data.senderEntityId,
    title: data.title,
    templateBody: data.templateBody,
    createdByUserId: data.createdByUserId,
    status: 'sent',
    createdAt: now,
    sentAt: now,
    spaceId,
  };
  store.campaigns.push(campaign);

  // Create delivery threads + delivery records + queue items per recipient
  for (const recipient of data.recipients) {
    const threadId = genId('thread');
    const deliveryId = genId('del');

    // Resolve recipient name
    let recipientName = 'Unknown';
    if (recipient.type === 'user') {
      const user = store.users.find((u) => u.id === recipient.id);
      recipientName = user?.name ?? 'Unknown';
    } else {
      const entity = store.entities.find((e) => e.id === recipient.id);
      recipientName = entity?.name ?? 'Unknown';
    }

    // Delivery thread
    store.threads.push({
      id: threadId,
      spaceId,
      title: `Delivery: ${recipientName}`,
      type: 'delivery',
      visibility: 'restricted',
      allowedEntityIds: [data.senderEntityId],
      status: 'active',
      createdAt: now,
      lastActivityAt: now,
      followerUserIds: [data.createdByUserId],
      recipientType: recipient.type,
      recipientId: recipient.id,
      campaignId,
    });

    // Broadcast message in thread
    store.messages.push({
      id: genId('msg'),
      threadId,
      authorUserId: data.createdByUserId,
      sentAsType: 'entity',
      sentAsId: data.senderEntityId,
      body: data.templateBody,
      type: 'external',
      createdAt: now,
    });

    // Delivery record
    store.deliveries.push({
      id: deliveryId,
      campaignId,
      recipientType: recipient.type,
      recipientId: recipient.id,
      deliveryThreadId: threadId,
      deliveredAt: now,
      queueStatus: 'triage',
      priority: 'normal',
      tags: [],
    });

    // Queue item
    store.queueItems.push({
      id: genId('qi'),
      type: 'broadcast_reply',
      linkedThreadId: threadId,
      linkedSpaceId: spaceId,
      entityId: data.senderEntityId,
      status: 'triage',
      priority: 'normal',
      tags: [],
      createdAt: now,
      updatedAt: now,
      title: `${recipientName} — ${data.title}`,
      counterpartyName: recipientName,
    });
  }

  return campaign;
}

interface DeliveryFilters {
  queueStatus?: QueueStatus;
  assigneeUserId?: string;
}

export function getDeliveries(campaignId: string, filters?: DeliveryFilters): BroadcastDelivery[] {
  let result = store.deliveries.filter((d) => d.campaignId === campaignId);

  if (filters?.queueStatus) {
    result = result.filter((d) => d.queueStatus === filters.queueStatus);
  }
  if (filters?.assigneeUserId) {
    result = result.filter((d) => d.assigneeUserId === filters.assigneeUserId);
  }

  return result;
}

export function getDelivery(id: string): BroadcastDelivery | undefined {
  return store.deliveries.find((d) => d.id === id);
}
