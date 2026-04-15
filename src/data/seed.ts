// ============================================================
// Seed data — populates the store with all three scenarios
// ============================================================

import { store } from './store';
import type {
  Entity,
  User,
  Membership,
  Space,
  Thread,
  Message,
  BroadcastCampaign,
  BroadcastDelivery,
  QueueItem,
  SpaceParticipant,
} from '@/config/types';

// --------------- Time helpers ---------------

const NOW = new Date();

function hoursAgo(h: number): string {
  return new Date(NOW.getTime() - h * 3600_000).toISOString();
}

function daysAgo(d: number): string {
  return new Date(NOW.getTime() - d * 86400_000).toISOString();
}

function minutesAgo(m: number): string {
  return new Date(NOW.getTime() - m * 60_000).toISOString();
}

// --------------- seedStore ---------------

export function seedStore(): void {
  // ============================
  // ENTITIES
  // ============================
  const entities: Entity[] = [
    { id: 'ent-acme', name: 'Acme Capital', type: 'fund', avatarColor: 1, initials: 'AC' },
    { id: 'ent-meridian', name: 'Meridian Partners', type: 'fund', avatarColor: 3, initials: 'MP' },
    { id: 'ent-vertex', name: 'Vertex Capital', type: 'fund', avatarColor: 2, initials: 'VC' },
    { id: 'ent-eventco', name: 'EventCo', type: 'company', avatarColor: 4, initials: 'EC' },
    { id: 'ent-speaker', name: 'SpeakerBureau', type: 'company', avatarColor: 5, initials: 'SB' },
  ];

  // ============================
  // USERS
  // ============================
  const users: User[] = [
    { id: 'user-jane', name: 'Jane Davis', email: 'jane@acmecapital.com', avatarColor: 1, initials: 'JD' },
    { id: 'user-alex', name: 'Alex Johnson', email: 'alex@acmecapital.com', avatarColor: 1, initials: 'AJ' },
    { id: 'user-maria', name: 'Maria Lopez', email: 'maria@acmecapital.com', avatarColor: 2, initials: 'ML' },
    { id: 'user-david', name: 'David Park', email: 'david@acmecapital.com', avatarColor: 3, initials: 'DP' },
    { id: 'user-james', name: 'James Roberts', email: 'james@meridianpartners.com', avatarColor: 3, initials: 'JR' },
    { id: 'user-sarah', name: 'Sarah Lee', email: 'sarah@meridianpartners.com', avatarColor: 3, initials: 'SL' },
    { id: 'user-michael', name: 'Michael Wu', email: 'michael@vertexcap.com', avatarColor: 2, initials: 'MW' },
    { id: 'user-john', name: 'John Smith', email: 'john@external.com', avatarColor: 4, initials: 'JS' },
    { id: 'user-lisa', name: 'Lisa Chen', email: 'lisa@eventco.com', avatarColor: 4, initials: 'LC' },
    { id: 'user-dkim', name: 'David Kim', email: 'dkim@speakerbureau.com', avatarColor: 5, initials: 'DK' },
  ];

  // ============================
  // MEMBERSHIPS
  // ============================
  const memberships: Membership[] = [
    { userId: 'user-jane', entityId: 'ent-acme', role: 'admin', groups: ['leadership'] },
    { userId: 'user-alex', entityId: 'ent-acme', role: 'operator', groups: ['ir-team'] },
    { userId: 'user-maria', entityId: 'ent-acme', role: 'operator', groups: ['ir-team'] },
    { userId: 'user-david', entityId: 'ent-acme', role: 'manager', groups: ['leadership', 'deals'] },
    { userId: 'user-james', entityId: 'ent-meridian', role: 'member', groups: ['partners'] },
    { userId: 'user-sarah', entityId: 'ent-meridian', role: 'member', groups: ['partners'] },
    { userId: 'user-michael', entityId: 'ent-vertex', role: 'member', groups: ['team'] },
    { userId: 'user-john', entityId: 'ent-acme', role: 'member', groups: [] }, // external prospect linked loosely
    { userId: 'user-lisa', entityId: 'ent-eventco', role: 'admin', groups: ['events'] },
    { userId: 'user-dkim', entityId: 'ent-speaker', role: 'member', groups: ['speakers'] },
  ];

  // ============================
  // SPACES, THREADS, MESSAGES
  // ============================
  const spaces: Space[] = [];
  const threads: Thread[] = [];
  const messages: Message[] = [];
  const campaigns: BroadcastCampaign[] = [];
  const deliveries: BroadcastDelivery[] = [];
  const queueItems: QueueItem[] = [];

  // Helper to make participants
  function ep(id: string, role: 'owner' | 'admin' | 'member' | 'viewer' = 'member', type: 'user' | 'entity' = 'entity', joinedAt = daysAgo(30)): SpaceParticipant {
    return { type, id, role, joinedAt };
  }

  // --------------------------------------------------------
  // SCENARIO 1: BROADCAST CAMPAIGN
  // --------------------------------------------------------
  const broadcastSpaceId = 'space-broadcast-q1';
  const broadcastCampaignId = 'campaign-q1';

  spaces.push({
    id: broadcastSpaceId,
    type: 'broadcast_campaign',
    title: 'Q1 2026 Investor Report',
    status: 'active',
    createdAt: daysAgo(3),
    metadata: {
      templateBody: 'Dear Investor,\n\nPlease find attached our Q1 2026 investor report. We are pleased to report strong performance across all strategies.\n\nBest regards,\nAcme Capital IR Team',
      audienceLabel: 'All LPs + Prospects',
      sentAt: daysAgo(2),
      stats: { sent: 487, delivered: 480, read: 312, replied: 47 },
    },
    participantIds: [
      ep('ent-acme', 'owner'),
    ],
  });

  campaigns.push({
    id: broadcastCampaignId,
    senderEntityId: 'ent-acme',
    title: 'Q1 2026 Investor Report',
    templateBody: 'Dear Investor,\n\nPlease find attached our Q1 2026 investor report. We are pleased to report strong performance across all strategies.\n\nBest regards,\nAcme Capital IR Team',
    createdByUserId: 'user-jane',
    status: 'sent',
    createdAt: daysAgo(3),
    sentAt: daysAgo(2),
    spaceId: broadcastSpaceId,
  });

  // Delivery threads for 5 recipients
  const deliveryRecipients = [
    { userId: 'user-sarah', name: 'Sarah Lee', entityId: 'ent-meridian', threadId: 'thread-del-sarah' },
    { userId: 'user-michael', name: 'Michael Wu', entityId: 'ent-vertex', threadId: 'thread-del-michael' },
    { userId: 'user-john', name: 'John Smith', entityId: undefined, threadId: 'thread-del-john' },
    { userId: 'user-james', name: 'James Roberts', entityId: 'ent-meridian', threadId: 'thread-del-james' },
    { userId: 'user-lisa', name: 'Lisa Chen', entityId: 'ent-eventco', threadId: 'thread-del-lisa' },
  ];

  deliveryRecipients.forEach((r, idx) => {
    threads.push({
      id: r.threadId,
      spaceId: broadcastSpaceId,
      title: `Delivery: ${r.name}`,
      type: 'delivery',
      visibility: 'restricted',
      allowedEntityIds: ['ent-acme'],
      status: 'active',
      createdAt: daysAgo(2),
      lastActivityAt: hoursAgo(idx * 3 + 1),
      followerUserIds: ['user-alex'],
      recipientType: 'user',
      recipientId: r.userId,
      campaignId: broadcastCampaignId,
    });

    // Broadcast message in each delivery thread
    messages.push({
      id: `msg-del-${r.userId}-broadcast`,
      threadId: r.threadId,
      authorUserId: 'user-jane',
      sentAsType: 'entity',
      sentAsId: 'ent-acme',
      body: 'Dear Investor,\n\nPlease find attached our Q1 2026 investor report. We are pleased to report strong performance across all strategies.\n\nBest regards,\nAcme Capital IR Team',
      type: 'external',
      createdAt: daysAgo(2),
    });

    const delId = `del-${r.userId}`;
    deliveries.push({
      id: delId,
      campaignId: broadcastCampaignId,
      recipientType: 'user',
      recipientId: r.userId,
      deliveryThreadId: r.threadId,
      deliveredAt: daysAgo(2),
      readAt: idx < 3 ? daysAgo(1) : undefined,
      lastReplyAt: idx < 3 ? hoursAgo(idx * 3 + 1) : undefined,
      queueStatus: idx < 3 ? 'open' : 'triage',
      assigneeUserId: idx === 0 ? 'user-alex' : idx === 1 ? 'user-alex' : undefined,
      priority: idx === 0 ? 'high' : 'normal',
      tags: idx === 0 ? ['follow-up'] : [],
    });
  });

  // Replies from 3 recipients (Sarah, Michael, John)
  messages.push({
    id: 'msg-reply-sarah-1',
    threadId: 'thread-del-sarah',
    authorUserId: 'user-sarah',
    sentAsType: 'user',
    sentAsId: 'user-sarah',
    body: 'Thanks for the report. Could you share more detail on the Asia strategy performance? Our IC has some questions.',
    type: 'external',
    createdAt: hoursAgo(8),
  });
  messages.push({
    id: 'msg-reply-sarah-internal',
    threadId: 'thread-del-sarah',
    authorUserId: 'user-alex',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'I\'ll pull the Asia deck for this. @Maria can you help with the fund-level breakdown?',
    type: 'internal_note',
    createdAt: hoursAgo(6),
  });
  messages.push({
    id: 'msg-reply-sarah-2',
    threadId: 'thread-del-sarah',
    authorUserId: 'user-alex',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Hi Sarah, absolutely. I\'ve attached the detailed Asia strategy breakdown. Happy to set up a call with our PM if the IC wants to dig deeper.',
    type: 'external',
    createdAt: hoursAgo(4),
  });

  messages.push({
    id: 'msg-reply-michael-1',
    threadId: 'thread-del-michael',
    authorUserId: 'user-michael',
    sentAsType: 'user',
    sentAsId: 'user-michael',
    body: 'Great report. We\'d like to schedule a portfolio review meeting. What\'s your availability next week?',
    type: 'external',
    createdAt: hoursAgo(5),
  });

  messages.push({
    id: 'msg-reply-john-1',
    threadId: 'thread-del-john',
    authorUserId: 'user-john',
    sentAsType: 'user',
    sentAsId: 'user-john',
    body: 'Thanks for including me. I\'m interested in learning more about the minimum commitment for Fund IV. Is there a data room I can access?',
    type: 'external',
    createdAt: hoursAgo(2),
  });

  // Queue items for broadcast replies
  queueItems.push({
    id: 'qi-sarah',
    type: 'broadcast_reply',
    linkedThreadId: 'thread-del-sarah',
    linkedSpaceId: broadcastSpaceId,
    entityId: 'ent-acme',
    assigneeUserId: 'user-alex',
    status: 'open',
    priority: 'high',
    tags: ['follow-up'],
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(4),
    title: 'Sarah Lee — Q1 Report',
    subtitle: 'Meridian Partners',
    lastMessagePreview: 'I\'ve attached the detailed Asia strategy breakdown...',
    counterpartyName: 'Sarah Lee',
  });
  queueItems.push({
    id: 'qi-michael',
    type: 'broadcast_reply',
    linkedThreadId: 'thread-del-michael',
    linkedSpaceId: broadcastSpaceId,
    entityId: 'ent-acme',
    assigneeUserId: 'user-alex',
    status: 'open',
    priority: 'normal',
    tags: [],
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(5),
    title: 'Michael Wu — Q1 Report',
    subtitle: 'Vertex Capital',
    lastMessagePreview: 'We\'d like to schedule a portfolio review meeting...',
    counterpartyName: 'Michael Wu',
  });
  queueItems.push({
    id: 'qi-john',
    type: 'broadcast_reply',
    linkedThreadId: 'thread-del-john',
    linkedSpaceId: broadcastSpaceId,
    entityId: 'ent-acme',
    status: 'triage',
    priority: 'normal',
    tags: [],
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(2),
    title: 'John Smith — Q1 Report',
    subtitle: 'External',
    lastMessagePreview: 'I\'m interested in learning more about the minimum commitment...',
    counterpartyName: 'John Smith',
  });

  // --------------------------------------------------------
  // SCENARIO 2: PROJECT — Summit 2026
  // --------------------------------------------------------
  const projectSpaceId = 'space-summit';

  spaces.push({
    id: projectSpaceId,
    type: 'project',
    title: 'Summit 2026',
    status: 'active',
    createdAt: daysAgo(14),
    metadata: {
      tags: ['events', 'annual'],
      stage: 'planning',
    },
    participantIds: [
      ep('ent-acme', 'owner'),
      ep('ent-eventco', 'member'),
      ep('ent-speaker', 'member'),
    ],
  });

  // #general thread
  threads.push({
    id: 'thread-summit-general',
    spaceId: projectSpaceId,
    title: '#general',
    type: 'general',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(14),
    lastActivityAt: hoursAgo(1),
    followerUserIds: ['user-jane', 'user-alex', 'user-lisa', 'user-dkim'],
  });
  messages.push({
    id: 'msg-summit-gen-1',
    threadId: 'thread-summit-general',
    authorUserId: 'user-alex',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Meeting confirmed for Thursday 10am. We\'ll review venue options and speaker lineup.',
    type: 'external',
    createdAt: hoursAgo(3),
  });
  messages.push({
    id: 'msg-summit-gen-2',
    threadId: 'thread-summit-general',
    authorUserId: 'user-lisa',
    sentAsType: 'entity',
    sentAsId: 'ent-eventco',
    body: 'Venue shortlist is ready — I\'ve posted the options in #venue with pricing and capacity details.',
    type: 'external',
    createdAt: hoursAgo(2),
  });
  messages.push({
    id: 'msg-summit-gen-3',
    threadId: 'thread-summit-general',
    authorUserId: 'user-dkim',
    sentAsType: 'entity',
    sentAsId: 'ent-speaker',
    body: 'Speaker confirmations are at 8/12. Still waiting on the keynote and two panel moderators.',
    type: 'external',
    createdAt: hoursAgo(1),
  });

  // #venue thread
  threads.push({
    id: 'thread-summit-venue',
    spaceId: projectSpaceId,
    title: '#venue',
    type: 'workstream',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(12),
    lastActivityAt: hoursAgo(2),
    followerUserIds: ['user-jane', 'user-alex', 'user-lisa'],
  });
  messages.push({
    id: 'msg-venue-1',
    threadId: 'thread-summit-venue',
    authorUserId: 'user-lisa',
    sentAsType: 'entity',
    sentAsId: 'ent-eventco',
    body: 'Here are the 3 venue options for Summit 2026:\n\n1. Grand Hyatt Ballroom — capacity 500, $45k/day\n2. Convention Center Hall A — capacity 800, $38k/day\n3. Pier 27 — capacity 400, $52k/day (waterfront views)',
    type: 'external',
    createdAt: daysAgo(2),
  });
  messages.push({
    id: 'msg-venue-2',
    threadId: 'thread-summit-venue',
    authorUserId: 'user-jane',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Pier 27 looks perfect for the vibe we want, but capacity might be tight. Can we get a flexible layout option?',
    type: 'external',
    createdAt: daysAgo(1),
  });
  messages.push({
    id: 'msg-venue-3',
    threadId: 'thread-summit-venue',
    authorUserId: 'user-lisa',
    sentAsType: 'entity',
    sentAsId: 'ent-eventco',
    body: 'Yes — they offer a standing/cocktail format that goes up to 600. I\'ll request a custom quote for the hybrid setup.',
    type: 'external',
    createdAt: hoursAgo(6),
  });
  messages.push({
    id: 'msg-venue-4',
    threadId: 'thread-summit-venue',
    authorUserId: 'user-alex',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Could we also check AV capabilities? We need screens for the main stage plus breakout rooms.',
    type: 'external',
    createdAt: hoursAgo(2),
  });

  // #speakers thread
  threads.push({
    id: 'thread-summit-speakers',
    spaceId: projectSpaceId,
    title: '#speakers',
    type: 'workstream',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(10),
    lastActivityAt: hoursAgo(1),
    followerUserIds: ['user-jane', 'user-dkim'],
  });
  messages.push({
    id: 'msg-speakers-1',
    threadId: 'thread-summit-speakers',
    authorUserId: 'user-dkim',
    sentAsType: 'entity',
    sentAsId: 'ent-speaker',
    body: 'Updated speaker tracker:\n\n✅ Confirmed (8): Morgan, Patel, Tanaka, Williams, Chen, Garcia, Ahmed, Okafor\n⏳ Pending (4): Keynote TBD, Panel Mod 1, Panel Mod 2, Workshop Lead',
    type: 'external',
    createdAt: hoursAgo(1),
  });

  // #catering thread — restricted to EventCo + Acme only
  threads.push({
    id: 'thread-summit-catering',
    spaceId: projectSpaceId,
    title: '#catering',
    type: 'workstream',
    visibility: 'restricted',
    allowedEntityIds: ['ent-acme', 'ent-eventco'],
    status: 'active',
    createdAt: daysAgo(8),
    lastActivityAt: hoursAgo(5),
    followerUserIds: ['user-lisa'],
  });
  messages.push({
    id: 'msg-catering-1',
    threadId: 'thread-summit-catering',
    authorUserId: 'user-lisa',
    sentAsType: 'entity',
    sentAsId: 'ent-eventco',
    body: 'Catering proposals received from 3 vendors. Budget range $18k-$28k for 400 pax. I\'ll share comparison sheet by EOD.',
    type: 'external',
    createdAt: hoursAgo(5),
  });

  // #logistics thread
  threads.push({
    id: 'thread-summit-logistics',
    spaceId: projectSpaceId,
    title: '#logistics',
    type: 'workstream',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(7),
    lastActivityAt: daysAgo(1),
    followerUserIds: ['user-alex', 'user-lisa'],
  });
  messages.push({
    id: 'msg-logistics-1',
    threadId: 'thread-summit-logistics',
    authorUserId: 'user-alex',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Registration page is live. We\'re targeting 350 confirmed attendees. Transport shuttle options being reviewed.',
    type: 'external',
    createdAt: daysAgo(1),
  });

  // --------------------------------------------------------
  // SCENARIO 3: DEAL REVIEW — Meridian Fund III
  // --------------------------------------------------------
  const dealSpaceId = 'space-deal-meridian';

  spaces.push({
    id: dealSpaceId,
    type: 'deal_review',
    title: 'Meridian Fund III Review',
    status: 'active',
    createdAt: daysAgo(21),
    metadata: {
      counterpartyEntityId: 'ent-meridian',
      dealId: 'deal-meridian-iii',
      stage: 'due_diligence',
      tags: ['fund-review', 'priority'],
    },
    participantIds: [
      ep('ent-acme', 'owner'),
      ep('ent-meridian', 'member'),
    ],
  });

  // Legal Q&A thread — restricted (clean team: only Jane + David from Acme, James from Meridian)
  threads.push({
    id: 'thread-deal-legal',
    spaceId: dealSpaceId,
    title: 'Legal',
    type: 'qa',
    visibility: 'restricted',
    allowedEntityIds: ['ent-acme', 'ent-meridian'],
    allowedGroups: ['clean-team'],
    status: 'active',
    createdAt: daysAgo(20),
    lastActivityAt: hoursAgo(3),
    followerUserIds: ['user-jane', 'user-david', 'user-james'],
    qaCategory: 'Legal',
    qaOwnerUserId: 'user-james',
    qaStatus: 'in_review',
  });
  messages.push({
    id: 'msg-legal-1',
    threadId: 'thread-deal-legal',
    authorUserId: 'user-jane',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Can you provide the current fund structure documentation and any side letter summaries?',
    type: 'external',
    createdAt: daysAgo(18),
  });
  messages.push({
    id: 'msg-legal-2',
    threadId: 'thread-deal-legal',
    authorUserId: 'user-james',
    sentAsType: 'entity',
    sentAsId: 'ent-meridian',
    body: 'Attached the LPA and side letter summary. The structure is a standard Cayman fund-of-one with a Delaware feeder.',
    type: 'external',
    createdAt: daysAgo(16),
  });
  messages.push({
    id: 'msg-legal-3',
    threadId: 'thread-deal-legal',
    authorUserId: 'user-david',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Internal note: side letter terms look standard but we should flag the MFN clause for review.',
    type: 'internal_note',
    createdAt: daysAgo(15),
  });
  messages.push({
    id: 'msg-legal-4',
    threadId: 'thread-deal-legal',
    authorUserId: 'user-jane',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Follow-up: Are there any pending regulatory filings or compliance issues we should be aware of?',
    type: 'external',
    createdAt: hoursAgo(3),
  });

  // Financial Q&A thread
  threads.push({
    id: 'thread-deal-financial',
    spaceId: dealSpaceId,
    title: 'Financial',
    type: 'qa',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(20),
    lastActivityAt: hoursAgo(1),
    followerUserIds: ['user-jane', 'user-david', 'user-james', 'user-sarah'],
    qaCategory: 'Financial',
    qaOwnerUserId: 'user-sarah',
    qaStatus: 'in_review',
  });
  messages.push({
    id: 'msg-fin-1',
    threadId: 'thread-deal-financial',
    authorUserId: 'user-david',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Please share the audited financials for the last 3 years and the current NAV breakdown by strategy.',
    type: 'external',
    createdAt: daysAgo(19),
  });
  messages.push({
    id: 'msg-fin-2',
    threadId: 'thread-deal-financial',
    authorUserId: 'user-sarah',
    sentAsType: 'entity',
    sentAsId: 'ent-meridian',
    body: 'Attached audited financials FY2023-2025. Current NAV is $2.1B. Breakdown: 40% credit, 35% equity, 25% real assets.',
    type: 'external',
    createdAt: daysAgo(17),
  });
  messages.push({
    id: 'msg-fin-3',
    threadId: 'thread-deal-financial',
    authorUserId: 'user-david',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'What\'s the current leverage ratio and how does it compare to the fund\'s limit?',
    type: 'external',
    createdAt: hoursAgo(1),
  });

  // Commercial Q&A thread
  threads.push({
    id: 'thread-deal-commercial',
    spaceId: dealSpaceId,
    title: 'Commercial',
    type: 'qa',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(18),
    lastActivityAt: daysAgo(2),
    followerUserIds: ['user-jane', 'user-james'],
    qaCategory: 'Commercial',
    qaOwnerUserId: 'user-james',
    qaStatus: 'answer_proposed',
  });
  messages.push({
    id: 'msg-comm-1',
    threadId: 'thread-deal-commercial',
    authorUserId: 'user-jane',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'What is the target fund size and what is the current fundraising progress?',
    type: 'external',
    createdAt: daysAgo(16),
  });
  messages.push({
    id: 'msg-comm-2',
    threadId: 'thread-deal-commercial',
    authorUserId: 'user-james',
    sentAsType: 'entity',
    sentAsId: 'ent-meridian',
    body: 'Target size is $3B with a hard cap of $3.5B. Current commitments stand at $2.4B from 28 LPs. First close was $1.8B.',
    type: 'external',
    createdAt: daysAgo(2),
  });

  // ESG Q&A thread
  threads.push({
    id: 'thread-deal-esg',
    spaceId: dealSpaceId,
    title: 'ESG',
    type: 'qa',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(15),
    lastActivityAt: daysAgo(5),
    followerUserIds: ['user-david', 'user-sarah'],
    qaCategory: 'ESG',
    qaOwnerUserId: 'user-sarah',
    qaStatus: 'new',
  });
  messages.push({
    id: 'msg-esg-1',
    threadId: 'thread-deal-esg',
    authorUserId: 'user-david',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Please provide your ESG policy, DEI metrics, and any SFDR classification details.',
    type: 'external',
    createdAt: daysAgo(5),
  });

  // Queue items for deal Q&A
  queueItems.push({
    id: 'qi-deal-legal',
    type: 'qa_question',
    linkedThreadId: 'thread-deal-legal',
    linkedSpaceId: dealSpaceId,
    entityId: 'ent-acme',
    assigneeUserId: 'user-david',
    status: 'open',
    priority: 'high',
    tags: ['legal', 'clean-team'],
    createdAt: hoursAgo(3),
    updatedAt: hoursAgo(3),
    title: 'Legal — Regulatory filings',
    subtitle: 'Meridian Fund III Review',
    lastMessagePreview: 'Are there any pending regulatory filings...',
    counterpartyName: 'Meridian Partners',
  });
  queueItems.push({
    id: 'qi-deal-financial',
    type: 'qa_question',
    linkedThreadId: 'thread-deal-financial',
    linkedSpaceId: dealSpaceId,
    entityId: 'ent-acme',
    assigneeUserId: 'user-david',
    status: 'open',
    priority: 'normal',
    tags: ['financial'],
    createdAt: hoursAgo(1),
    updatedAt: hoursAgo(1),
    title: 'Financial — Leverage ratio',
    subtitle: 'Meridian Fund III Review',
    lastMessagePreview: 'What\'s the current leverage ratio...',
    counterpartyName: 'Meridian Partners',
  });
  queueItems.push({
    id: 'qi-deal-esg',
    type: 'qa_question',
    linkedThreadId: 'thread-deal-esg',
    linkedSpaceId: dealSpaceId,
    entityId: 'ent-acme',
    status: 'triage',
    priority: 'normal',
    tags: ['esg'],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
    title: 'ESG — Policy & metrics',
    subtitle: 'Meridian Fund III Review',
    lastMessagePreview: 'Please provide your ESG policy...',
    counterpartyName: 'Meridian Partners',
  });

  // --------------------------------------------------------
  // ENTITY_DIRECT: Acme <-> Meridian general chat
  // --------------------------------------------------------
  spaces.push({
    id: 'space-ent-acme-meridian',
    type: 'entity_direct',
    title: 'Acme Capital ↔ Meridian Partners',
    status: 'active',
    createdAt: daysAgo(60),
    metadata: {
      counterpartyEntityId: 'ent-meridian',
    },
    participantIds: [
      ep('ent-acme', 'member'),
      ep('ent-meridian', 'member'),
    ],
  });

  threads.push({
    id: 'thread-ent-dm-general',
    spaceId: 'space-ent-acme-meridian',
    title: 'General',
    type: 'general',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(60),
    lastActivityAt: daysAgo(3),
    followerUserIds: ['user-jane', 'user-james'],
  });
  messages.push({
    id: 'msg-ent-dm-1',
    threadId: 'thread-ent-dm-general',
    authorUserId: 'user-jane',
    sentAsType: 'entity',
    sentAsId: 'ent-acme',
    body: 'Hi James, just wanted to check in ahead of the Fund III review. Looking forward to working together on this.',
    type: 'external',
    createdAt: daysAgo(5),
  });
  messages.push({
    id: 'msg-ent-dm-2',
    threadId: 'thread-ent-dm-general',
    authorUserId: 'user-james',
    sentAsType: 'entity',
    sentAsId: 'ent-meridian',
    body: 'Thanks Jane! We\'re preparing the data room now. Should have everything ready by end of week.',
    type: 'external',
    createdAt: daysAgo(3),
  });

  // --------------------------------------------------------
  // DIRECT: Jane Davis <-> John Smith
  // --------------------------------------------------------
  spaces.push({
    id: 'space-dm-jane-john',
    type: 'direct',
    title: 'Jane Davis & John Smith',
    status: 'active',
    createdAt: daysAgo(10),
    metadata: {},
    participantIds: [
      ep('user-jane', 'member', 'user'),
      ep('user-john', 'member', 'user'),
    ],
  });

  threads.push({
    id: 'thread-dm-jane-john',
    spaceId: 'space-dm-jane-john',
    title: 'Messages',
    type: 'general',
    visibility: 'all_participants',
    status: 'active',
    createdAt: daysAgo(10),
    lastActivityAt: minutesAgo(45),
    followerUserIds: ['user-jane', 'user-john'],
  });
  messages.push({
    id: 'msg-dm-jj-1',
    threadId: 'thread-dm-jane-john',
    authorUserId: 'user-john',
    sentAsType: 'user',
    sentAsId: 'user-john',
    body: 'Hi Jane, thanks for sending over the Q1 report. I had a few questions about Fund IV that I\'d love to discuss privately.',
    type: 'external',
    createdAt: hoursAgo(2),
  });
  messages.push({
    id: 'msg-dm-jj-2',
    threadId: 'thread-dm-jane-john',
    authorUserId: 'user-jane',
    sentAsType: 'user',
    sentAsId: 'user-jane',
    body: 'Of course, John. Happy to chat. Want to hop on a call Thursday afternoon?',
    type: 'external',
    createdAt: minutesAgo(45),
  });

  // ============================
  // POPULATE STORE
  // ============================
  store.entities = entities;
  store.users = users;
  store.memberships = memberships;
  store.spaces = spaces;
  store.threads = threads;
  store.messages = messages;
  store.campaigns = campaigns;
  store.deliveries = deliveries;
  store.queueItems = queueItems;
  store.currentUserId = 'user-jane';
  store.currentEntityId = 'ent-acme';
}
