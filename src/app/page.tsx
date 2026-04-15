'use client';

import { useRouter } from 'next/navigation';
import { ROLES, ROLE_KEYS } from '@/config/roles';
import { Role } from '@/config/types';
import { getDefaultPath } from '@/config/navigation';
import { store } from '@/data/store';
import { seedStore } from '@/data/seed';

// Map old roles to user+entity in the new messaging system
const ROLE_TO_USER: Record<Role, { userId: string; entityId: string; label: string; desc: string }> = {
  admin:       { userId: 'user-jane',    entityId: 'ent-acme',     label: 'Jane Davis · Acme Capital', desc: 'Full admin access. Broadcasts, deals, projects, queue management.' },
  manager:     { userId: 'user-david',   entityId: 'ent-acme',     label: 'David Park · Acme Capital', desc: 'Read-only monitoring of all spaces, team workload, approvals.' },
  operator:    { userId: 'user-alex',    entityId: 'ent-acme',     label: 'Alex Johnson · Acme Capital', desc: 'Handle inbox queue, reply to broadcast responses, work in project threads.' },
  prospect:    { userId: 'user-john',    entityId: 'ent-acme',     label: 'John Smith · External', desc: 'View received broadcasts, reply privately to fund offers.' },
  investor:    { userId: 'user-sarah',   entityId: 'ent-meridian', label: 'Sarah Lee · Meridian Partners', desc: 'Receive reports, ask questions, participate in deal review Q&A.' },
  participant: { userId: 'user-lisa',    entityId: 'ent-eventco',  label: 'Lisa Chen · EventCo', desc: 'Collaborate in project threads (#venue, #catering, #general).' },
};

export default function RoleSelectionPage() {
  const router = useRouter();
  const internal = ROLE_KEYS.filter(r => ROLES[r].category === 'internal');
  const external = ROLE_KEYS.filter(r => ROLES[r].category === 'external');

  const handleSelectOldDemo = (role: Role) => {
    router.push(getDefaultPath(role));
  };

  const handleSelectPlatform = (role: Role) => {
    // Ensure store is seeded
    if (store.entities.length === 0) {
      seedStore();
    }
    // Set the right user + entity for this role
    const mapping = ROLE_TO_USER[role];
    store.currentUserId = mapping.userId;
    store.currentEntityId = mapping.entityId;
    router.push('/inbox');
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'linear-gradient(135deg, #1a3a4a, #2e75b6)',
      overflowY: 'auto', padding: '20px 0',
    }}>
      <div style={{ maxWidth: 780, padding: 16, textAlign: 'center' }}>
        <h1 style={{ color: '#fff', fontSize: 22, marginBottom: 3 }}>BroadcastHub</h1>
        <p style={{ color: 'rgba(255,255,255,.6)', fontSize: 11, marginBottom: 16 }}>
          Multi-threaded messaging platform. Choose an entry point below.
        </p>

        {/* ============ FULL PLATFORM ============ */}
        <div style={{
          background: 'rgba(255,255,255,.08)', borderRadius: 12, padding: 14,
          marginBottom: 20, border: '1px solid rgba(255,255,255,.15)',
        }}>
          <h2 style={{
            color: '#fff', fontSize: 13, marginBottom: 2, textAlign: 'left',
          }}>Full Messaging Platform</h2>
          <p style={{
            color: 'rgba(255,255,255,.5)', fontSize: 9, marginBottom: 10, textAlign: 'left',
          }}>
            Spaces, Threads, Broadcasts, Deal Review, Projects, Queue Management.
            Click a role to enter as that user.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {ROLE_KEYS.map(role => {
              const config = ROLES[role];
              const mapping = ROLE_TO_USER[role];
              return (
                <div
                  key={role}
                  onClick={() => handleSelectPlatform(role)}
                  style={{
                    background: '#fff', borderRadius: 8, padding: 10, cursor: 'pointer',
                    transition: 'transform .12s, box-shadow .12s', textAlign: 'left',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                    (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,.12)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.transform = '';
                    (e.currentTarget as HTMLDivElement).style.boxShadow = '';
                  }}
                >
                  <div style={{
                    fontSize: 7, padding: '1px 5px', borderRadius: 4, fontWeight: 600,
                    marginBottom: 3, display: 'inline-block',
                    background: config.bgColor, color: config.textColor,
                  }}>{config.label}</div>
                  <div style={{ fontSize: 10, fontWeight: 600, marginBottom: 1 }}>{mapping.label}</div>
                  <div style={{ fontSize: 8, color: '#6b6b6b', lineHeight: 1.3 }}>{mapping.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============ OLD ROLE DEMOS ============ */}
        <div style={{ opacity: 0.7 }}>
          <h2 style={{
            color: 'rgba(255,255,255,.4)', fontSize: 9, textTransform: 'uppercase',
            letterSpacing: 1, margin: '10px 0 6px', textAlign: 'left',
          }}>Role Demos (original prototype)</h2>

          <h2 style={{
            color: 'rgba(255,255,255,.3)', fontSize: 8, textTransform: 'uppercase',
            letterSpacing: 1, margin: '8px 0 4px', textAlign: 'left',
          }}>Internal (entity team)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {internal.map(role => <RoleCard key={role} role={role} onClick={() => handleSelectOldDemo(role)} />)}
          </div>

          <h2 style={{
            color: 'rgba(255,255,255,.3)', fontSize: 8, textTransform: 'uppercase',
            letterSpacing: 1, margin: '8px 0 4px', textAlign: 'left',
          }}>External (invited)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {external.map(role => <RoleCard key={role} role={role} onClick={() => handleSelectOldDemo(role)} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function RoleCard({ role, onClick }: { role: Role; onClick: () => void }) {
  const config = ROLES[role];
  return (
    <div onClick={onClick} style={{
      background: '#fff', borderRadius: 8, padding: 10, cursor: 'pointer',
      transition: 'transform .12s, box-shadow .12s', textAlign: 'left',
    }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,.08)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.transform = '';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '';
      }}
    >
      <div style={{
        fontSize: 7, padding: '1px 5px', borderRadius: 4, fontWeight: 500,
        marginBottom: 3, display: 'inline-block',
        background: config.bgColor, color: config.textColor,
      }}>{config.scenarioLabel || config.label}</div>
      <h3 style={{ fontSize: 10, marginBottom: 1 }}>
        {role === 'prospect' ? 'Prospect' :
         role === 'investor' ? 'Investor (LP)' :
         role === 'participant' ? 'Company Participant' :
         config.label === 'Admin' ? 'Entity Admin' : config.label}
      </h3>
      <p style={{ fontSize: 8, color: '#6b6b6b', lineHeight: 1.3 }}>{config.description}</p>
    </div>
  );
}
