'use client';

import React, { useState } from 'react';

export function TwoPaneLayout({
  listHeader,
  items,
  renderItem,
  renderContent,
}: {
  listHeader: string;
  items: { id: string; [key: string]: unknown }[];
  renderItem: (item: { id: string; [key: string]: unknown }, selected: boolean) => React.ReactNode;
  renderContent: (selectedId: string) => React.ReactNode;
}) {
  const [selected, setSelected] = useState(items[0]?.id || '');

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '170px 1fr',
      height: 'calc(100vh - 42px)', margin: '-16px -20px', overflow: 'hidden',
    }}>
      <div style={{
        borderRight: '1px solid var(--b)', background: 'var(--w)', overflowY: 'auto',
      }}>
        <div style={{
          padding: '6px 10px', borderBottom: '1px solid var(--b)',
          fontSize: 11, fontWeight: 500,
        }}>{listHeader}</div>
        {items.map(item => (
          <div
            key={item.id}
            onClick={() => setSelected(item.id)}
            style={{
              padding: '5px 10px', borderBottom: '1px solid var(--b)',
              cursor: 'pointer', transition: 'background .06s',
              background: selected === item.id ? 'var(--al)' : undefined,
            }}
          >
            {renderItem(item, selected === item.id)}
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--bg)', overflow: 'hidden' }}>
        {renderContent(selected)}
      </div>
    </div>
  );
}

export function TwoPaneGrouped({
  groups,
  renderContent,
}: {
  groups: { name: string; items: { id: string; label: string }[] }[];
  renderContent: (selectedId: string) => React.ReactNode;
}) {
  const firstItem = groups[0]?.items[0]?.id || '';
  const [selected, setSelected] = useState(firstItem);

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '170px 1fr',
      height: 'calc(100vh - 42px)', margin: '-16px -20px', overflow: 'hidden',
    }}>
      <div style={{
        borderRight: '1px solid var(--b)', background: 'var(--w)', overflowY: 'auto',
      }}>
        <div style={{
          padding: '6px 10px', borderBottom: '1px solid var(--b)',
          fontSize: 11, fontWeight: 500,
        }}>Channels</div>
        {groups.map(group => (
          <div key={group.name} style={{
            padding: '6px 8px', borderBottom: '1px solid var(--b)',
          }}>
            <div style={{ fontSize: 10, fontWeight: 500, marginBottom: 3 }}>{group.name}</div>
            {group.items.map(item => (
              <div key={item.id} onClick={() => setSelected(item.id)} style={{
                padding: '2px 6px', borderRadius: 4, cursor: 'pointer', fontSize: 10,
                color: selected === item.id ? 'var(--a)' : 'var(--t2)',
                background: selected === item.id ? 'var(--al)' : undefined,
                fontWeight: selected === item.id ? 500 : 400,
              }}>{item.label}</div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--bg)', overflow: 'hidden' }}>
        {renderContent(selected)}
      </div>
    </div>
  );
}
