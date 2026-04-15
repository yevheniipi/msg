'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getQueueItems } from '@/data/queue';
import { PageTitle, PageSubtitle, Card, Table, Td, TdName, Avatar, Pill, Button } from '@/components/ui/index';

const ASSIGNMENT_MODES = [
  { id: 'round-robin', label: 'Round Robin', desc: 'Distribute new items evenly across operators in order.' },
  { id: 'balanced', label: 'Balanced', desc: 'Assign to the operator with the fewest active items.' },
  { id: 'manual', label: 'Manual', desc: 'Admins and managers assign items manually.' },
];

export default function TeamPage() {
  const router = useRouter();
  const { currentRole, currentEntity, getMembersOfEntity, storeVersion } = useAuth();
  const { showToast } = useToast();
  const [assignmentMode, setAssignmentMode] = useState('round-robin');

  // Admin and Manager only
  if (currentRole !== 'admin' && currentRole !== 'manager') {
    if (typeof window !== 'undefined') router.replace('/inbox');
    return null;
  }

  const entityId = currentEntity?.id ?? '';

  const operators = useMemo(() => {
    if (!currentEntity) return [];
    const members = getMembersOfEntity(currentEntity.id);
    const allItems = getQueueItems(entityId);
    return members.map((u, idx) => {
      const assigned = allItems.filter(qi => qi.assigneeUserId === u.id && qi.status !== 'done').length;
      const resolved = allItems.filter(qi => qi.assigneeUserId === u.id && qi.status === 'done').length;
      // Static vacation status for demo: make last operator on vacation
      const isVacation = idx === members.length - 1 && members.length > 2;
      return { ...u, assigned, resolved, isVacation };
    });
  }, [currentEntity, entityId, storeVersion, getMembersOfEntity]);

  return (
    <div>
      <PageTitle>Team</PageTitle>
      <PageSubtitle>Operator management &amp; workload</PageSubtitle>

      <Table headers={['Name', 'Role', 'Assigned', 'Resolved', 'Avg Response', 'Status', ...(currentRole === 'manager' ? [''] : [])]}>
        {operators.map(op => (
          <tr key={op.id}>
            <Td>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Avatar initials={op.initials} colorIndex={op.avatarColor} size={22} />
                <span style={{ fontWeight: 500 }}>{op.name}</span>
              </div>
            </Td>
            <Td>Operator</Td>
            <Td>{op.assigned}</Td>
            <Td>{op.resolved}</Td>
            <Td>2.1h</Td>
            <Td>
              {op.isVacation
                ? <Pill variant="archived">Vacation</Pill>
                : <Pill variant="success">Active</Pill>
              }
            </Td>
            {currentRole === 'manager' && (
              <Td>
                <Button onClick={() => showToast('Reassigned')}>Reassign</Button>
              </Td>
            )}
          </tr>
        ))}
        {operators.length === 0 && (
          <tr><Td style={{ textAlign: 'center', color: 'var(--t3)' }}>No operators found</Td></tr>
        )}
      </Table>

      {/* Auto-assignment config */}
      <Card style={{ marginTop: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Assignment Mode</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ASSIGNMENT_MODES.map(mode => (
            <div
              key={mode.id}
              onClick={() => setAssignmentMode(mode.id)}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 10px',
                borderRadius: 6, cursor: 'pointer',
                background: assignmentMode === mode.id ? 'var(--al)' : 'transparent',
                border: `1px solid ${assignmentMode === mode.id ? 'var(--a)' : 'var(--b2)'}`,
              }}
            >
              <div style={{
                width: 14, height: 14, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                border: `2px solid ${assignmentMode === mode.id ? 'var(--a)' : 'var(--b2)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {assignmentMode === mode.id && (
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--a)' }} />
                )}
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 500 }}>{mode.label}</div>
                <div style={{ fontSize: 9, color: 'var(--t2)', marginTop: 1 }}>{mode.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
