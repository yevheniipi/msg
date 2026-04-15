import { Role, RoleConfig } from './types';

export const ROLES: Record<Role, RoleConfig> = {
  admin: {
    label: 'Admin',
    bgColor: 'var(--rl)',
    textColor: 'var(--r)',
    initials: 'JD',
    entity: 'Acme Capital',
    description: 'Create deal spaces, broadcasts, projects. Full control.',
    category: 'internal',
  },
  manager: {
    label: 'Manager',
    bgColor: 'var(--pl)',
    textColor: 'var(--p)',
    initials: 'DP',
    entity: 'Acme Capital',
    description: 'Monitor, approve, view all projects and chats.',
    category: 'internal',
  },
  operator: {
    label: 'Operator',
    bgColor: 'var(--aml)',
    textColor: 'var(--am)',
    initials: 'AJ',
    entity: 'Acme Capital',
    description: 'Handle chats, collaborate in channels.',
    category: 'internal',
  },
  prospect: {
    label: 'Prospect',
    bgColor: 'var(--cl)',
    textColor: 'var(--co)',
    initials: 'JS',
    entity: 'John Smith',
    description: 'Reviews fund offers, chats with reps.',
    category: 'external',
    scenarioLabel: 'Scenario A',
  },
  investor: {
    label: 'Investor (LP)',
    bgColor: 'var(--gl)',
    textColor: 'var(--g)',
    initials: 'SL',
    entity: 'Meridian Partners',
    description: 'Receives reports, asks questions.',
    category: 'external',
    scenarioLabel: 'Scenario B',
  },
  participant: {
    label: 'Participant',
    bgColor: 'var(--al)',
    textColor: 'var(--a)',
    initials: 'SM',
    entity: 'EventCo',
    description: 'Collaborates in project channels.',
    category: 'external',
    scenarioLabel: 'Scenario C',
  },
};

export const ROLE_KEYS: Role[] = ['admin', 'manager', 'operator', 'prospect', 'investor', 'participant'];
