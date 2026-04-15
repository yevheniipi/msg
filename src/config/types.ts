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
