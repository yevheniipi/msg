import { Role, NavSection } from './types';

export const NAVIGATION: Record<Role, NavSection[]> = {
  admin: [
    {
      items: [
        { id: 'new-type', icon: '', label: '', path: '/admin/create', badge: undefined },
      ],
    },
    {
      title: 'Spaces',
      items: [
        { id: 'dash', icon: 'chart', label: 'Dashboard', path: '/admin/dashboard' },
        { id: 'deals', icon: 'shield', label: 'Deal spaces', badge: 2, path: '/admin/deals' },
        { id: 'bcast', icon: 'radio', label: 'Broadcasts', badge: 3, path: '/admin/broadcasts' },
        { id: 'proj', icon: 'folder', label: 'Projects', badge: 1, path: '/admin/projects' },
      ],
    },
    {
      title: 'Manage',
      items: [
        { id: 'contacts', icon: 'users', label: 'Contacts', path: '/admin/contacts' },
        { id: 'team', icon: 'users', label: 'Team', path: '/admin/team' },
        { id: 'approvals', icon: 'check', label: 'Approvals', badge: 1, path: '/admin/approvals' },
      ],
    },
  ],
  manager: [
    {
      title: 'Monitor',
      items: [
        { id: 'm-dash', icon: 'chart', label: 'Dashboard', path: '/manager/dashboard' },
        { id: 'm-deals', icon: 'shield', label: 'Deal spaces', badge: 2, path: '/manager/deals' },
        { id: 'm-bcast', icon: 'radio', label: 'Broadcasts', path: '/manager/broadcasts' },
        { id: 'm-proj', icon: 'folder', label: 'Projects', badge: 1, path: '/manager/projects' },
        { id: 'm-team', icon: 'users', label: 'Team', path: '/manager/team' },
        { id: 'm-approvals', icon: 'check', label: 'Approvals', badge: 3, path: '/manager/approvals' },
      ],
    },
  ],
  operator: [
    {
      title: 'My work',
      items: [
        { id: 'o-deals', icon: 'shield', label: 'Deal chats', badge: 2, path: '/operator/deal-chats' },
        { id: 'o-bcast', icon: 'radio', label: 'Broadcast chats', badge: 5, path: '/operator/broadcast-chats' },
        { id: 'o-proj', icon: 'folder', label: 'Project channels', badge: 1, path: '/operator/project-channels' },
      ],
    },
  ],
  prospect: [
    {
      items: [
        { id: 'p-opps', icon: 'shield', label: 'Opportunities', badge: 1, path: '/prospect/opportunities' },
        { id: 'p-chat', icon: 'msg', label: 'Fund chat', path: '/prospect/fund-chat' },
      ],
    },
  ],
  investor: [
    {
      items: [
        { id: 'i-inbox', icon: 'inbox', label: 'Inbox', badge: 2, path: '/investor/inbox' },
        { id: 'i-chat', icon: 'msg', label: 'Active chat', path: '/investor/active-chat' },
        { id: 'i-resolved', icon: 'check', label: 'Resolved', path: '/investor/resolved' },
      ],
    },
  ],
  participant: [
    {
      items: [
        { id: 'c-proj', icon: 'folder', label: 'My projects', badge: 1, path: '/participant/my-projects' },
        { id: 'c-chan', icon: 'msg', label: 'Channel', path: '/participant/channel' },
      ],
    },
  ],
};

export function getDefaultPath(role: Role): string {
  const sections = NAVIGATION[role];
  for (const section of sections) {
    for (const item of section.items) {
      if (item.path && item.label) return item.path;
    }
  }
  return `/${role}/dashboard`;
}
