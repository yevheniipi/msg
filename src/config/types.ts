// ============================================================
// CORE DOMAIN TYPES — Spaces → Threads → Messages architecture
// ============================================================

// --- Legacy types (kept for backward compat with existing pages) ---
export type Role = 'admin' | 'manager' | 'operator' | 'prospect' | 'investor' | 'participant';

export interface RoleConfig {
  label: string;
  bgColor: string;
  textColor: string;
  initials: string;
  entity: string;
  description: string;
  category: 'internal' | 'external';
  scenarioLabel?: string;
}

export interface NavItem {
  id: string;
  icon: string;
  label: string;
  badge?: number;
  path: string;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

// Legacy types still used by old pages
export interface DealSpace {
  id: string;
  prospect: string;
  email: string;
  funds: string[];
  status: string;
  message: string;
  createdAt: string;
}

export interface Broadcast {
  id: string;
  subject: string;
  recipients: number;
  replies: number;
  status: string;
  unread?: number;
  inProgress?: number;
  resolved?: number;
}

export interface Project {
  id: string;
  name: string;
  companies: string[];
  channels: string[];
  groups: string[];
  status: string;
  messagesCount?: number;
}

export interface ChatMessage {
  id: string;
  sender?: string;
  senderEntity?: string;
  senderColor?: string;
  text: string;
  time: string;
  type: 'incoming' | 'outgoing' | 'system';
  attachment?: string;
}

export interface Contact {
  name: string;
  email: string;
  lists: string[];
}

export interface TeamMember {
  name: string;
  role: string;
  initials: string;
  colorIndex: number;
  chats?: number;
  dealChats?: number;
  broadcastChats?: number;
  projectChannels?: number;
  capacity?: number;
  status?: string;
}

// ============================================================
// NEW CORE TYPES — Full specification implementation
// ============================================================

// --- Entities & Users ---

export interface Entity {
  id: string;
  name: string;
  type: 'fund' | 'company' | 'advisor' | 'introducer' | 'other';
  avatarColor: number; // 1-6
  initials: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: number;
  initials: string;
}

export interface Membership {
  userId: string;
  entityId: string;
  role: 'admin' | 'manager' | 'operator' | 'member';
  groups: string[];
}

// --- Spaces ---

export type SpaceType =
  | 'direct'
  | 'entity_direct'
  | 'broadcast_campaign'
  | 'project'
  | 'deal_review'
  | 'introduction';

export type SpaceStatus = 'active' | 'archived';

export interface Space {
  id: string;
  type: SpaceType;
  title: string;
  status: SpaceStatus;
  createdAt: string;
  archivedAt?: string;
  metadata: SpaceMetadata;
  participantIds: SpaceParticipant[];
}

export interface SpaceMetadata {
  counterpartyEntityId?: string;
  dealId?: string;
  introductionId?: string;
  introductionSpaceId?: string;
  stage?: string;
  tags?: string[];
  // Broadcast-specific
  templateBody?: string;
  audienceLabel?: string;
  sentAt?: string;
  stats?: {
    sent: number;
    delivered: number;
    read: number;
    replied: number;
  };
}

export interface SpaceParticipant {
  type: 'user' | 'entity';
  id: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: string;
}

// --- Threads ---

export type ThreadType =
  | 'general'
  | 'workstream'
  | 'qa'
  | 'decision_log'
  | 'announcements'
  | 'delivery';

export type ThreadVisibility = 'all_participants' | 'restricted';

export type ThreadStatus = 'active' | 'archived';

export interface Thread {
  id: string;
  spaceId: string;
  title: string;
  type: ThreadType;
  visibility: ThreadVisibility;
  allowedEntityIds?: string[];
  allowedGroups?: string[];
  status: ThreadStatus;
  createdAt: string;
  lastActivityAt: string;
  followerUserIds: string[];
  // Q&A specific
  qaCategory?: string;
  qaOwnerUserId?: string;
  qaStatus?: 'new' | 'in_review' | 'answer_proposed' | 'approved' | 'closed';
  // Delivery thread specific
  recipientType?: 'user' | 'entity';
  recipientId?: string;
  campaignId?: string;
}

// --- Messages ---

export type MessageType = 'external' | 'internal_note' | 'system';

export interface Message {
  id: string;
  threadId: string;
  authorUserId: string;
  sentAsType: 'user' | 'entity';
  sentAsId: string;
  body: string;
  type: MessageType;
  replyToMessageId?: string;
  createdAt: string;
  editedAt?: string;
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  type: 'file' | 'link' | 'image';
  name: string;
  url: string;
}

// --- Broadcast ---

export interface BroadcastCampaign {
  id: string;
  senderEntityId: string;
  title: string;
  templateBody: string;
  createdByUserId: string;
  status: 'draft' | 'sent' | 'completed';
  createdAt: string;
  sentAt?: string;
  spaceId: string; // links to the broadcast_campaign space
}

export interface BroadcastDelivery {
  id: string;
  campaignId: string;
  recipientType: 'user' | 'entity';
  recipientId: string;
  deliveryThreadId: string;
  deliveredAt?: string;
  readAt?: string;
  lastReplyAt?: string;
  queueStatus: QueueStatus;
  assigneeUserId?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  tags: string[];
}

// --- Queue / Assignment ---

export type QueueStatus = 'triage' | 'open' | 'pending' | 'done';

export interface QueueItem {
  id: string;
  type: 'broadcast_reply' | 'qa_question' | 'deal_review';
  linkedThreadId: string;
  linkedSpaceId: string;
  entityId: string; // which entity's queue
  assigneeUserId?: string;
  status: QueueStatus;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  tags: string[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  // Display helpers
  title: string;
  subtitle?: string;
  lastMessagePreview?: string;
  counterpartyName?: string;
}

// --- Navigation (new three-panel system) ---

export type LensType = 'inbox' | 'spaces' | 'broadcasts' | 'deals' | 'projects' | 'followed' | 'search';

export interface InboxFilter {
  lens: LensType;
  assignedTo?: 'me' | 'unassigned' | 'all';
  spaceType?: SpaceType;
  counterpartyEntityId?: string;
  stage?: string;
  status?: QueueStatus;
  tags?: string[];
}
