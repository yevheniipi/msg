'use client';

import { useRouter } from 'next/navigation';
import { Role } from '@/config/types';
import { store } from '@/data/store';
import { seedStore } from '@/data/seed';
import { ROLE_MAPPING, DEFAULT_PAGE } from '@/context/AuthContext';

const ROLE_CARDS: {
  section: string;
  roles: { role: Role; title: string; desc: string; bgColor: string; textColor: string }[];
}[] = [
  {
    section: 'Individual Users',
    roles: [
      { role: 'prospect', title: 'Prospect', desc: 'Reviews fund offers, chats with reps. Mobile-style interface.', bgColor: 'var(--cl)', textColor: 'var(--co)' },
      { role: 'investor', title: 'Investor (LP)', desc: 'Receives reports, asks questions, chats with operators.', bgColor: 'var(--gl)', textColor: 'var(--g)' },
    ],
  },
  {
    section: 'Entity Members',
    roles: [
      { role: 'participant', title: 'Company Participant', desc: 'Collaborates in project channels with other companies.', bgColor: 'var(--al)', textColor: 'var(--a)' },
    ],
  },
  {
    section: 'Internal (Entity Team)',
    roles: [
      { role: 'admin', title: 'Entity Admin', desc: 'Full control. Broadcasts, deals, projects, queue management, team.', bgColor: 'var(--rl)', textColor: 'var(--r)' },
      { role: 'manager', title: 'Manager', desc: 'Monitor all activity. Read-only chats, approvals, team workload.', bgColor: 'var(--pl)', textColor: 'var(--p)' },
      { role: 'operator', title: 'Operator', desc: 'Handle chats, reply to broadcasts, work in project channels.', bgColor: 'var(--aml)', textColor: 'var(--am)' },
    ],
  },
];

const USER_LABELS: Record<Role, string> = {
  admin: 'Jane Davis · Acme Capital',
  manager: 'David Park · Acme Capital',
  operator: 'Alex Johnson · Acme Capital',
  prospect: 'John Smith',
  investor: 'Sarah Lee · Meridian Partners',
  participant: 'Lisa Chen · EventCo',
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

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'linear-gradient(135deg, #1a3a4a, #2e75b6)',
      padding: '24px 16px',
    }}>
      <div style={{ maxWidth: 680, width: '100%', textAlign: 'center' }}>
        <h1 style={{ color: '#fff', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>BroadcastHub</h1>
        <p style={{ color: 'rgba(255,255,255,.55)', fontSize: 11, marginBottom: 24 }}>
          Select a role to explore the platform
        </p>

        {ROLE_CARDS.map(section => (
          <div key={section.section} style={{ marginBottom: 16 }}>
            <h2 style={{
              color: 'rgba(255,255,255,.35)', fontSize: 9, textTransform: 'uppercase',
              letterSpacing: 1, marginBottom: 6, textAlign: 'left',
            }}>{section.section}</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: section.roles.length === 1 ? '1fr' : section.roles.length === 2 ? '1fr 1fr' : 'repeat(3, 1fr)',
              gap: 10,
            }}>
              {section.roles.map(({ role, title, desc, bgColor, textColor }) => (
                <div
                  key={role}
                  onClick={() => handleSelect(role)}
                  style={{
                    background: '#fff', borderRadius: 10, padding: 14, cursor: 'pointer',
                    textAlign: 'left', transition: 'transform .12s, box-shadow .12s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,.1)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = '';
                    e.currentTarget.style.boxShadow = '';
                  }}
                >
                  <div style={{
                    fontSize: 8, padding: '1px 6px', borderRadius: 6, fontWeight: 600,
                    marginBottom: 4, display: 'inline-block', background: bgColor, color: textColor,
                  }}>{title}</div>
                  <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{title}</h3>
                  <p style={{ fontSize: 9, color: '#6b6b6b', lineHeight: 1.4, marginBottom: 6 }}>{desc}</p>
                  <div style={{ fontSize: 8, color: '#9e9e9e' }}>Enter as: {USER_LABELS[role]}</div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div style={{
          marginTop: 16, padding: '10px 14px', background: 'rgba(255,255,255,.06)',
          borderRadius: 8, border: '1px solid rgba(255,255,255,.1)',
        }}>
          <div style={{ fontSize: 9, color: 'rgba(255,255,255,.3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
            Coming soon
          </div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.2)' }}>
            Introducer · Advisor · Portfolio Company · Service Provider
          </div>
        </div>
      </div>
    </div>
  );
}
