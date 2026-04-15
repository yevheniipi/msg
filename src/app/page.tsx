'use client';

import { useRouter } from 'next/navigation';
import { Role } from '@/config/types';
import { store } from '@/data/store';
import { seedStore } from '@/data/seed';
import { ROLE_MAPPING, DEFAULT_PAGE } from '@/context/AuthContext';

// ── SVG Icons for role cards ──

function IconBroadcast() {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 010 8.49"/><path d="M7.76 16.24a6 6 0 010-8.49"/><path d="M19.07 4.93a10 10 0 010 14.14"/><path d="M4.93 19.07a10 10 0 010-14.14"/></svg>;
}
function IconShield() {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
}
function IconFolder() {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>;
}
function IconUsers() {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
}
function IconMsg() {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>;
}
function IconChart() {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
}
function IconInbox() {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/></svg>;
}

// ── Data ──

const ROLES: {
  role: Role; title: string; icon: React.FC; desc: string; user: string;
  bgColor: string; textColor: string; category: 'individual' | 'entity' | 'internal';
}[] = [
  { role: 'prospect', title: 'Prospect', icon: IconShield, desc: 'Reviews fund offers, chats privately with fund reps', user: 'John Smith', bgColor: 'var(--cl)', textColor: 'var(--co)', category: 'individual' },
  { role: 'investor', title: 'Investor (LP)', icon: IconMsg, desc: 'Receives broadcast reports, asks questions to operators', user: 'Sarah Lee · Meridian', bgColor: 'var(--gl)', textColor: 'var(--g)', category: 'individual' },
  { role: 'participant', title: 'Company Member', icon: IconFolder, desc: 'Collaborates in project channels across entities', user: 'Lisa Chen · EventCo', bgColor: 'var(--al)', textColor: 'var(--a)', category: 'entity' },
  { role: 'admin', title: 'Entity Admin', icon: IconChart, desc: 'Creates broadcasts, deals, projects. Full control.', user: 'Jane Davis · Acme Capital', bgColor: 'var(--rl)', textColor: 'var(--r)', category: 'internal' },
  { role: 'manager', title: 'Manager', icon: IconUsers, desc: 'Monitors all activity read-only. Approvals, SLA tracking.', user: 'David Park · Acme Capital', bgColor: 'var(--pl)', textColor: 'var(--p)', category: 'internal' },
  { role: 'operator', title: 'Operator', icon: IconInbox, desc: 'Handles investor & prospect chats. Reply queue.', user: 'Alex Johnson · Acme Capital', bgColor: 'var(--aml)', textColor: 'var(--am)', category: 'internal' },
];

interface UseCase {
  scenario: string;
  color: string;
  icon: React.FC;
  title: string;
  desc: string;
  links: { label: string; role: Role; path: string }[];
}

const USE_CASES: UseCase[] = [
  {
    scenario: 'Scenario 1',
    color: 'var(--co)',
    icon: IconBroadcast,
    title: 'Broadcast & Private Replies',
    desc: 'Entity sends one report to hundreds of investors. Each reply is private. Entity team manages reply queue with assignments.',
    links: [
      { label: 'Admin: Create broadcast', role: 'admin', path: '/broadcasts/new' },
      { label: 'Admin: Campaign dashboard + reply queue', role: 'admin', path: '/broadcasts' },
      { label: 'Operator: Chat with investor (notes, info panel)', role: 'operator', path: '/broadcasts' },
      { label: 'Investor: Receive report & reply', role: 'investor', path: '/inbox' },
      { label: 'Manager: Response analytics + SLA', role: 'manager', path: '/broadcasts' },
    ],
  },
  {
    scenario: 'Scenario 2',
    color: 'var(--a)',
    icon: IconFolder,
    title: 'Multi-Entity Projects',
    desc: 'Two+ entities collaborate with workstream threads (venue, catering, speakers). Follow/unfollow, archive when done.',
    links: [
      { label: 'Admin: Create project + invite companies', role: 'admin', path: '/projects' },
      { label: 'Admin: Workstream threads + follow', role: 'admin', path: '/projects' },
      { label: 'Participant: Channel chat (EventCo view)', role: 'participant', path: '/projects' },
      { label: 'Operator: Project channels', role: 'operator', path: '/projects' },
      { label: 'Manager: 3-column read-only browser', role: 'manager', path: '/projects' },
    ],
  },
  {
    scenario: 'Scenario 3',
    color: 'var(--p)',
    icon: IconShield,
    title: 'Introductions & Deal Review',
    desc: 'Introducer connects prospect with multiple funds. Q&A categories, SME routing, clean team visibility, stage tracking.',
    links: [
      { label: 'Admin: Introduction overview', role: 'admin', path: '/introductions' },
      { label: 'Admin: Deal review with Q&A categories', role: 'admin', path: '/deals' },
      { label: 'Prospect: Fund opportunities + materials + chat', role: 'prospect', path: '/opportunities' },
      { label: 'Manager: Deal monitoring (read-only)', role: 'manager', path: '/deals' },
      { label: 'Admin: All spaces browser', role: 'admin', path: '/spaces' },
    ],
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  individual: 'Individual Users',
  entity: 'Entity Members',
  internal: 'Internal (Entity Team)',
};

export default function RoleSelectionPage() {
  const router = useRouter();

  const handleSelect = (role: Role) => {
    if (store.entities.length === 0) seedStore();
    const mapping = ROLE_MAPPING[role];
    store.currentUserId = mapping.userId;
    store.currentEntityId = mapping.entityId;
    store.currentRole = role;
    router.push(DEFAULT_PAGE[role]);
  };

  const handleUseCaseLink = (role: Role, path: string) => {
    if (store.entities.length === 0) seedStore();
    const mapping = ROLE_MAPPING[role];
    store.currentUserId = mapping.userId;
    store.currentEntityId = mapping.entityId;
    store.currentRole = role;
    router.push(path);
  };

  const categories = ['individual', 'entity', 'internal'] as const;

  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(135deg, #1a3a4a 0%, #1a4a6a 40%, #2e75b6 100%)',
      padding: '24px', overflow: 'auto',
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <svg viewBox="0 0 24 24" width={28} height={28} fill="none" stroke="white" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 010 8.49"/><path d="M7.76 16.24a6 6 0 010-8.49"/><path d="M19.07 4.93a10 10 0 010 14.14"/><path d="M4.93 19.07a10 10 0 010-14.14"/></svg>
          <h1 style={{ color: '#fff', fontSize: 26, fontWeight: 700 }}>BroadcastHub</h1>
        </div>
        <p style={{ color: 'rgba(255,255,255,.5)', fontSize: 12 }}>
          Multi-threaded B2B messaging platform · Spaces → Threads → Messages
        </p>
      </div>

      {/* Two-column layout */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20,
        maxWidth: 1000, margin: '0 auto',
      }}>

        {/* ═══ LEFT: Role Cards ═══ */}
        <div>
          <div style={{
            fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,.4)', textTransform: 'uppercase',
            letterSpacing: 1, marginBottom: 10,
          }}>Choose a role to explore</div>

          {categories.map(cat => (
            <div key={cat} style={{ marginBottom: 14 }}>
              <div style={{
                fontSize: 8, fontWeight: 600, color: 'rgba(255,255,255,.3)', textTransform: 'uppercase',
                letterSpacing: .8, marginBottom: 5,
              }}>{CATEGORY_LABELS[cat]}</div>

              {ROLES.filter(r => r.category === cat).map(({ role, title, icon: Icon, desc, user, bgColor, textColor }) => (
                <div
                  key={role}
                  onClick={() => handleSelect(role)}
                  style={{
                    background: '#fff', borderRadius: 8, padding: '10px 12px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6,
                    transition: 'transform .1s, box-shadow .1s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateX(3px)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,.12)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = '';
                    e.currentTarget.style.boxShadow = '';
                  }}
                >
                  {/* Icon circle */}
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: bgColor, color: textColor,
                  }}>
                    <Icon />
                  </div>
                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 1 }}>{title}</div>
                    <div style={{ fontSize: 9, color: '#6b6b6b', lineHeight: 1.3 }}>{desc}</div>
                  </div>
                  {/* User label */}
                  <div style={{
                    fontSize: 8, color: '#9e9e9e', textAlign: 'right', flexShrink: 0, maxWidth: 90,
                  }}>{user}</div>
                  {/* Arrow */}
                  <div style={{ color: '#ccc', fontSize: 14, flexShrink: 0 }}>›</div>
                </div>
              ))}
            </div>
          ))}

          {/* Coming soon */}
          <div style={{
            padding: '8px 12px', background: 'rgba(255,255,255,.05)',
            borderRadius: 6, border: '1px solid rgba(255,255,255,.08)',
            marginTop: 8,
          }}>
            <div style={{ fontSize: 8, color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', letterSpacing: .8, marginBottom: 2 }}>
              Coming soon
            </div>
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,.18)' }}>
              Introducer · Advisor · Portfolio Company · Service Provider
            </div>
          </div>
        </div>

        {/* ═══ RIGHT: Use Case Navigation ═══ */}
        <div>
          <div style={{
            fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,.4)', textTransform: 'uppercase',
            letterSpacing: 1, marginBottom: 10,
          }}>Use cases · Quick navigation</div>

          {USE_CASES.map((uc) => {
            const Icon = uc.icon;
            return (
              <div key={uc.scenario} style={{
                background: 'rgba(255,255,255,.06)', borderRadius: 10, padding: 14,
                border: '1px solid rgba(255,255,255,.1)', marginBottom: 12,
              }}>
                {/* Scenario header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(255,255,255,.1)', color: uc.color,
                  }}>
                    <Icon />
                  </div>
                  <div>
                    <div style={{ fontSize: 8, fontWeight: 600, color: uc.color, textTransform: 'uppercase', letterSpacing: .5 }}>
                      {uc.scenario}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>
                      {uc.title}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 9, color: 'rgba(255,255,255,.45)', lineHeight: 1.4, marginBottom: 10 }}>
                  {uc.desc}
                </div>

                {/* Quick links */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {uc.links.map((link, i) => (
                    <div
                      key={i}
                      onClick={() => handleUseCaseLink(link.role, link.path)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '5px 8px', borderRadius: 5, cursor: 'pointer',
                        background: 'rgba(255,255,255,.04)',
                        transition: 'background .1s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.1)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.04)'; }}
                    >
                      <div style={{
                        fontSize: 7, fontWeight: 600, padding: '1px 4px', borderRadius: 3,
                        background: ROLES.find(r => r.role === link.role)?.bgColor,
                        color: ROLES.find(r => r.role === link.role)?.textColor,
                        flexShrink: 0, textTransform: 'uppercase',
                      }}>
                        {ROLES.find(r => r.role === link.role)?.title?.split(' ')[0]}
                      </div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,.7)', flex: 1 }}>
                        {link.label.split(': ')[1] || link.label}
                      </div>
                      <div style={{ color: 'rgba(255,255,255,.25)', fontSize: 11 }}>→</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Extra info */}
          <div style={{
            padding: '10px 12px', background: 'rgba(255,255,255,.04)',
            borderRadius: 6, border: '1px solid rgba(255,255,255,.06)',
          }}>
            <div style={{ fontSize: 9, fontWeight: 600, color: 'rgba(255,255,255,.3)', marginBottom: 4 }}>
              Architecture
            </div>
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,.2)', lineHeight: 1.5 }}>
              Spaces → Threads → Messages · One-level linear threads · Internal notes · Follow/unfollow · Queue assignment · Visibility restrictions · Clean team support
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
