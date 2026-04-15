'use client';

import { useRouter } from 'next/navigation';
import { ROLES, ROLE_KEYS } from '@/config/roles';
import { Role } from '@/config/types';
import { getDefaultPath } from '@/config/navigation';

export default function RoleSelectionPage() {
  const router = useRouter();
  const internal = ROLE_KEYS.filter(r => ROLES[r].category === 'internal');
  const external = ROLE_KEYS.filter(r => ROLES[r].category === 'external');

  const handleSelect = (role: Role) => {
    router.push(getDefaultPath(role));
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', background: 'linear-gradient(135deg, #1a3a4a, #2e75b6)',
    }}>
      <div style={{ maxWidth: 780, padding: 16, textAlign: 'center' }}>
        <h1 style={{ color: '#fff', fontSize: 22, marginBottom: 3 }}>BroadcastHub</h1>
        <p style={{ color: 'rgba(255,255,255,.6)', fontSize: 11, marginBottom: 12 }}>
          Select role. All scenarios integrated.
        </p>

        <h2 style={{
          color: 'rgba(255,255,255,.4)', fontSize: 9, textTransform: 'uppercase',
          letterSpacing: 1, margin: '10px 0 6px', textAlign: 'left',
        }}>Internal (entity team)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {internal.map(role => <RoleCard key={role} role={role} onClick={() => handleSelect(role)} />)}
        </div>

        <h2 style={{
          color: 'rgba(255,255,255,.4)', fontSize: 9, textTransform: 'uppercase',
          letterSpacing: 1, margin: '10px 0 6px', textAlign: 'left',
        }}>External (invited)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {external.map(role => <RoleCard key={role} role={role} onClick={() => handleSelect(role)} />)}
        </div>
      </div>
    </div>
  );
}

function RoleCard({ role, onClick }: { role: Role; onClick: () => void }) {
  const config = ROLES[role];
  return (
    <div onClick={onClick} style={{
      background: '#fff', borderRadius: 10, padding: 14, cursor: 'pointer',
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
        fontSize: 8, padding: '1px 6px', borderRadius: 6, fontWeight: 500,
        marginBottom: 4, display: 'inline-block',
        background: config.bgColor, color: config.textColor,
      }}>{config.scenarioLabel || config.label}</div>
      <h3 style={{ fontSize: 12, marginBottom: 2 }}>
        {role === 'prospect' ? 'Prospect' :
         role === 'investor' ? 'Investor (LP)' :
         role === 'participant' ? 'Company Participant' :
         config.label === 'Admin' ? 'Entity Admin' : config.label}
      </h3>
      <p style={{ fontSize: 9, color: 'var(--t2)', lineHeight: 1.3 }}>{config.description}</p>
    </div>
  );
}
