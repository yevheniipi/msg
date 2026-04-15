'use client';

import React, { useState, KeyboardEvent } from 'react';

// === PILL ===
const pillStyles: Record<string, { background: string; color: string }> = {
  success: { background: 'var(--gl)', color: 'var(--g)' },
  pending: { background: 'var(--aml)', color: 'var(--am)' },
  active: { background: 'var(--al)', color: 'var(--a)' },
  danger: { background: 'var(--rl)', color: 'var(--r)' },
  purple: { background: 'var(--pl)', color: 'var(--p)' },
  coral: { background: 'var(--cl)', color: 'var(--co)' },
  archived: { background: 'var(--bg)', color: 'var(--t3)' },
};

export function Pill({ variant = 'active', children, style }: {
  variant?: keyof typeof pillStyles; children: React.ReactNode; style?: React.CSSProperties;
}) {
  const s = pillStyles[variant] || pillStyles.active;
  return (
    <span style={{
      fontSize: 8, padding: '1px 6px', borderRadius: 3, fontWeight: 500,
      display: 'inline-block', ...s, ...style,
    }}>{children}</span>
  );
}

// === AVATAR ===
const avatarColors: Record<number, { background: string; color: string }> = {
  1: { background: '#e6f1fb', color: '#0c447c' },
  2: { background: '#e1f5ee', color: '#085041' },
  3: { background: '#eeedfe', color: '#3c3489' },
  4: { background: '#faece7', color: '#712b13' },
  5: { background: '#faeeda', color: '#633806' },
  6: { background: '#fbeaf0', color: '#72243e' },
};

export function Avatar({ initials, colorIndex = 1, size = 24, style }: {
  initials: string; colorIndex?: number; size?: number; style?: React.CSSProperties;
}) {
  const c = avatarColors[colorIndex] || avatarColors[1];
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', display: 'flex',
      alignItems: 'center', justifyContent: 'center', fontSize: size * 0.375,
      fontWeight: 600, flexShrink: 0, ...c, ...style,
    }}>{initials}</div>
  );
}

// === STAT CARD ===
export function StatCard({ label, value, color }: {
  label: string; value: string | number; color?: string;
}) {
  return (
    <div style={{
      background: 'var(--w)', border: '1px solid var(--b2)', borderRadius: 6,
      padding: 8, textAlign: 'center',
    }}>
      <div style={{
        fontSize: 8, color: color || 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.2px',
      }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 700, marginTop: 1, color: color || undefined }}>
        {value}
      </div>
    </div>
  );
}

export function StatGrid({ columns = 3, children }: {
  columns?: number; children: React.ReactNode;
}) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`,
      gap: 6, marginBottom: 10,
    }}>{children}</div>
  );
}

// === CARD ===
export function Card({ children, style, onClick }: {
  children: React.ReactNode; style?: React.CSSProperties; onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--w)', border: '1px solid var(--b2)', borderRadius: 10,
        padding: 14, marginBottom: 10, cursor: onClick ? 'pointer' : undefined, ...style,
      }}
    >{children}</div>
  );
}

// === TABLE ===
export function Table({ headers, children }: {
  headers: string[]; children: React.ReactNode;
}) {
  return (
    <div style={{
      background: 'var(--w)', border: '1px solid var(--b2)', borderRadius: 6,
      overflow: 'hidden', marginBottom: 8,
    }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={{
                textAlign: 'left', fontSize: 8, color: 'var(--t3)', fontWeight: 600,
                padding: '6px 10px', borderBottom: '1px solid var(--b2)',
                textTransform: 'uppercase', letterSpacing: '.2px',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, style, onClick }: {
  children: React.ReactNode; style?: React.CSSProperties; onClick?: () => void;
}) {
  return (
    <td style={{
      padding: '6px 10px', borderBottom: '1px solid var(--b)', fontSize: 11,
      verticalAlign: 'middle', ...style,
    }} onClick={onClick}>{children}</td>
  );
}

export function TdName({ children }: { children: React.ReactNode }) {
  return <Td style={{ fontWeight: 500 }}>{children}</Td>;
}

// === BUTTON ===
export function Button({ variant = 'default', children, onClick, style }: {
  variant?: 'default' | 'primary' | 'green' | 'danger';
  children: React.ReactNode; onClick?: () => void; style?: React.CSSProperties;
}) {
  const base: React.CSSProperties = {
    height: 28, padding: '0 10px', borderRadius: 6, fontSize: 10, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit', border: '1px solid var(--b2)',
    background: 'var(--w)', color: 'var(--t2)', transition: 'all .08s',
  };
  const variants: Record<string, React.CSSProperties> = {
    primary: { background: 'var(--a)', color: 'white', borderColor: 'var(--a)' },
    green: { background: 'var(--g)', color: 'white', borderColor: 'var(--g)' },
    danger: { background: 'var(--r)', color: 'white', borderColor: 'var(--r)' },
  };
  return (
    <button onClick={onClick} style={{ ...base, ...(variants[variant] || {}), ...style }}>
      {children}
    </button>
  );
}

// === TABS ===
export function Tabs({ tabs, activeTab, onTabChange }: {
  tabs: string[]; activeTab: number; onTabChange: (i: number) => void;
}) {
  return (
    <div style={{
      display: 'flex', gap: 0, borderBottom: '1px solid var(--b)', marginBottom: 10,
    }}>
      {tabs.map((t, i) => (
        <div key={t} onClick={() => onTabChange(i)} style={{
          padding: '6px 12px', fontSize: 11, cursor: 'pointer',
          borderBottom: `2px solid ${i === activeTab ? 'var(--a)' : 'transparent'}`,
          color: i === activeTab ? 'var(--a)' : 'var(--t2)',
          fontWeight: i === activeTab ? 500 : 400,
        }}>{t}</div>
      ))}
    </div>
  );
}

// === FORM FIELD ===
export function FormLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <>
      <div style={{
        fontSize: 9, fontWeight: 600, color: 'var(--t2)',
        textTransform: 'uppercase', letterSpacing: '.2px', marginBottom: 3,
      }}>{children}</div>
      {hint && <div style={{ fontSize: 8, color: 'var(--t3)', marginBottom: 8 }}>{hint}</div>}
    </>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{
        width: '100%', height: 32, border: '1px solid var(--b2)', borderRadius: 6,
        padding: '0 10px', fontSize: 12, fontFamily: 'inherit', outline: 'none',
        ...props.style,
      }}
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      style={{
        width: '100%', minHeight: 60, border: '1px solid var(--b2)', borderRadius: 6,
        padding: '8px 10px', fontSize: 12, fontFamily: 'inherit', outline: 'none',
        resize: 'vertical', ...props.style,
      }}
    />
  );
}

// === CHIP INPUT ===
export function ChipInput({ chips, onAdd, onRemove, placeholder, chipClass = 'default' }: {
  chips: string[];
  onAdd: (value: string) => void;
  onRemove: (index: number) => void;
  placeholder: string;
  chipClass?: 'default' | 'fund' | 'chan' | 'co';
}) {
  const chipColors: Record<string, { background: string }> = {
    default: { background: 'var(--tl)' },
    fund: { background: 'var(--p)' },
    chan: { background: 'var(--a)' },
    co: { background: 'var(--co)' },
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
      e.preventDefault();
      onAdd(e.currentTarget.value.trim());
      e.currentTarget.value = '';
    }
  };

  return (
    <div style={{
      border: '1px solid var(--b2)', borderRadius: 6, padding: '4px 6px', minHeight: 32,
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3, background: 'var(--w)',
    }}>
      {chips.map((chip, i) => (
        <span key={i} style={{
          display: 'inline-flex', alignItems: 'center', gap: 3,
          ...chipColors[chipClass], color: 'white', fontSize: 10,
          padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap',
        }}>
          {chip}
          <span onClick={() => onRemove(i)} style={{ opacity: 0.5, cursor: 'pointer', fontSize: 11 }}>×</span>
        </span>
      ))}
      <input
        placeholder={placeholder}
        onKeyDown={handleKeyDown}
        style={{
          border: 'none', outline: 'none', fontSize: 11, flex: 1,
          minWidth: 80, fontFamily: 'inherit', background: 'transparent',
        }}
      />
    </div>
  );
}

// === BACK LINK ===
export function BackLink({ onClick, children = '← Back' }: {
  onClick: () => void; children?: React.ReactNode;
}) {
  return (
    <div onClick={onClick} style={{
      fontSize: 10, color: 'var(--t2)', cursor: 'pointer', marginBottom: 4,
      display: 'inline-flex', alignItems: 'center', gap: 2, fontWeight: 500,
    }}>{children}</div>
  );
}

// === PAGE HEADER ===
export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 2 }}>{children}</h1>;
}

export function PageSubtitle({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <p style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 12, ...style }}>{children}</p>;
}
