import { DealSpace, Broadcast, Project, ChatMessage, Contact, TeamMember } from '@/config/types';

export const initialDeals: DealSpace[] = [
  {
    id: 'deal-1',
    prospect: 'Emma Wilson',
    email: 'emma@email.com',
    funds: ['Apex', 'Summit'],
    status: 'Active',
    message: '',
    createdAt: '2d ago',
  },
];

export const broadcasts: Broadcast[] = [
  { id: 'b1', subject: 'Q1 2026 Report', recipients: 487, replies: 47, status: 'Sent', unread: 12, inProgress: 8, resolved: 27 },
  { id: 'b2', subject: 'Annual Meeting', recipients: 500, replies: 12, status: 'Sent', unread: 3, inProgress: 2, resolved: 7 },
];

export const initialProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'Summit 2026',
    companies: ['Acme', 'EventCo', 'SpeakerBureau'],
    channels: ['#general', '#venue', '#speakers', '#catering', '#logistics'],
    groups: [],
    status: 'Active',
    messagesCount: 14,
  },
];

export const contacts: Contact[] = [
  { name: 'Sarah Lee', email: 's.lee@meridian.com', lists: ['Fund III LPs'] },
  { name: 'Michael Wu', email: 'm.wu@vertex.com', lists: ['Fund III LPs'] },
];

export const teamMembers: TeamMember[] = [
  { name: 'Alex Johnson', role: 'Operator', initials: 'AJ', colorIndex: 1, chats: 13, dealChats: 3, broadcastChats: 5, projectChannels: 5, capacity: 85, status: 'Online' },
  { name: 'Maria Lopez', role: 'Operator', initials: 'ML', colorIndex: 2, chats: 13, dealChats: 2, broadcastChats: 5, projectChannels: 3, capacity: 42, status: 'Online' },
  { name: 'Kevin Park', role: 'Operator', initials: 'KP', colorIndex: 4, chats: 12, dealChats: 4, broadcastChats: 3, projectChannels: 3, capacity: 98, status: 'Busy' },
  { name: 'David Park', role: 'Manager', initials: 'DP', colorIndex: 3, chats: undefined },
];

export const dealChatMessages: ChatMessage[] = [
  { id: 'm1', text: 'Can you share the term sheet?', time: '14:55', type: 'incoming' },
  { id: 'm2', text: 'Of course! $5M minimum, 8yr horizon.', time: '14:57', type: 'outgoing' },
  { id: 'm3', text: 'What about ESG compliance?', time: '14:58', type: 'incoming' },
];

export const broadcastChatMessages: ChatMessage[] = [
  { id: 'bm1', text: 'Break down RE allocation changes?', time: '10:34', type: 'incoming' },
  { id: 'bm2', text: 'Increased from 18% to 24% after acquisition.', time: '11:12', type: 'outgoing' },
];

export const projectChatMessages: ChatMessage[] = [
  { id: 'pc1', sender: 'Alex', senderEntity: 'Acme', senderColor: 'var(--a)', text: 'Meeting Thursday.', time: '10:15', type: 'incoming' },
  { id: 'pc2', sender: 'Sarah', senderEntity: 'EventCo', senderColor: 'var(--g)', text: 'Venue shortlist in #venue.', time: '10:22', type: 'incoming' },
];

export const prospectFunds = [
  { name: 'Meridian Partners', desc: 'Fund III · PE · $500M', detail: 'Mid-market healthcare & tech', colorIndex: 3, initials: 'MP' },
  { name: 'Vertex Capital', desc: 'RE Fund II · $300M', detail: 'Industrial & logistics Europe', colorIndex: 1, initials: 'VC' },
  { name: 'Pinnacle Group', desc: 'Growth IV · $400M', detail: 'Fintech & enterprise SaaS', colorIndex: 5, initials: 'PG' },
];

export const prospectChatMessages: ChatMessage[] = [
  { id: 'pc1', sender: 'James Roberts', senderColor: 'var(--p)', text: 'Welcome! Deck and term sheet attached.', time: '10:00', type: 'incoming', attachment: 'Fund_III_Deck.pdf' },
  { id: 'pc2', text: "What's the minimum commitment?", time: '10:34', type: 'outgoing' },
  { id: 'pc3', sender: 'James Roberts', senderColor: 'var(--p)', text: '$5M minimum. Term sheet attached.', time: '11:12', type: 'incoming' },
];

export const investorMessages = [
  { initials: 'AC', colorIndex: 1, name: 'Acme Capital', subject: 'Q1 2026 Report', preview: 'Re: ESG methodology...', time: '2h', unread: true, target: 'active-chat' },
  { initials: 'AC', colorIndex: 1, name: 'Acme Capital', subject: 'Annual Meeting', preview: 'Invited to Jun 15', time: '1d', unread: false, target: 'active-chat' },
  { initials: 'AC', colorIndex: 1, name: 'Acme Capital', subject: 'Q4 2025 Report', preview: 'Chat ended', time: '3mo', unread: false, target: 'resolved' },
];

export const investorChatMessages: ChatMessage[] = [
  { id: 'ic1', text: 'Q1 2026 Report\nNet return 12.4%. NAV $847M.', time: '9:00', type: 'incoming', attachment: 'Q1_Report.pdf' },
  { id: 'ic2', text: 'ESG methodology changed?', time: '10:34', type: 'outgoing' },
  { id: 'ic3', sender: 'Alex Johnson', senderColor: 'var(--a)', text: 'Switched from MSCI to Sustainalytics.', time: '11:12', type: 'incoming' },
];

export const resolvedChatMessages: ChatMessage[] = [
  { id: 'rc1', text: 'NAV $798M. Full report attached.', time: 'Jan 5', type: 'incoming' },
  { id: 'rc2', text: 'RE allocation change?', time: 'Jan 6', type: 'outgoing' },
  { id: 'rc3', sender: 'Maria Lopez', senderColor: 'var(--a)', text: 'Rotated 6% to industrial RE.', time: 'Jan 6', type: 'incoming' },
  { id: 'rc4', text: 'Chat ended · Jan 7', time: '', type: 'system' },
];

export const managerProjectChannels = [
  { name: '#general', members: 'All (14)', messages: 42, lastActivity: '2h ago' },
  { name: '#venue', members: 'EventCo + Acme (6)', messages: 18, lastActivity: '4h ago' },
  { name: '#speakers', members: 'SpeakerBureau + Acme (5)', messages: 12, lastActivity: 'Yesterday' },
  { name: '#catering', members: 'EventCo + Acme (4)', messages: 8, lastActivity: '2d ago' },
];

export const managerChatMessages: ChatMessage[] = [
  { id: 'mc1', sender: 'Alex', senderEntity: 'Acme Capital', senderColor: 'var(--a)', text: 'Meeting confirmed Thursday. Timeline updated.', time: '10:15', type: 'incoming' },
  { id: 'mc2', sender: 'Sarah M.', senderEntity: 'EventCo', senderColor: 'var(--g)', text: 'Venue shortlist in #venue. Decision by Friday.', time: '10:22', type: 'incoming' },
  { id: 'mc3', sender: 'David K.', senderEntity: 'SpeakerBureau', senderColor: 'var(--am)', text: 'Speaker confirmations at 8/12.', time: '11:04', type: 'incoming' },
];

export const operatorDealConversations = [
  { name: 'John Smith · Meridian', preview: 'Fund III pitch', time: '2m', unread: 2 },
  { name: 'John Smith · Pinnacle', preview: 'Growth IV', time: '1h', unread: 0 },
  { name: 'Emma Wilson · Apex', preview: 'Fund II', time: '3h', unread: 0 },
];

export const operatorBroadcastConversations = [
  { name: 'Sarah Lee', preview: 'RE allocation?', time: '3h', status: 'Active' },
  { name: 'Michael Wu', preview: 'ESG method', time: '1d', status: 'Active' },
  { name: 'Robert Park', preview: 'Looks great', time: '2d', status: 'Resolved' },
];

export const operatorProjectGroups = [
  { name: 'Summit 2026', channels: ['#general', '#venue', '#speakers'] },
  { name: 'Fund IV DD', channels: ['#overview', '#term-sheet'] },
];
