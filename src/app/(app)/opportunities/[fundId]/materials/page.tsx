'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Avatar, BackLink, Card } from '@/components/ui/index';

const DOCUMENTS = [
  { name: 'Fund III Investment Memo.pdf', size: '2.4 MB' },
  { name: 'Q1 2026 Performance Report.pdf', size: '1.8 MB' },
  { name: 'ESG Policy Overview.pdf', size: '890 KB' },
];

const LINKS = [
  { name: 'Fund III Overview Website' },
  { name: 'Investor Portal Login' },
];

export default function MaterialsPage() {
  const router = useRouter();
  const params = useParams();
  const fundId = params.fundId as string;
  const { getEntityById } = useAuth();

  const fundEntity = getEntityById(fundId);

  return (
    <div style={{ maxWidth: 400, margin: '0 auto' }}>
      <BackLink onClick={() => router.push('/opportunities')}>{'\u2190'} Back</BackLink>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <Avatar
          initials={fundEntity?.initials ?? '??'}
          colorIndex={fundEntity?.avatarColor ?? 1}
          size={36}
        />
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{fundEntity?.name ?? fundId}</div>
          <div style={{ fontSize: 10, color: 'var(--t2)' }}>Materials</div>
        </div>
      </div>

      {/* Documents */}
      <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '.3px', marginBottom: 6 }}>
        Documents
      </div>
      {DOCUMENTS.map((doc) => (
        <Card key={doc.name} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 6, background: 'var(--rl)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, color: 'var(--r)', fontWeight: 600, flexShrink: 0,
            }}>
              PDF
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 500 }}>{doc.name}</div>
              <div style={{ fontSize: 9, color: 'var(--t3)' }}>{doc.size}</div>
            </div>
          </div>
        </Card>
      ))}

      {/* Links */}
      <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '.3px', marginBottom: 6, marginTop: 12 }}>
        Links
      </div>
      {LINKS.map((link) => (
        <Card key={link.name} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 6, background: 'var(--al)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, color: 'var(--a)', flexShrink: 0,
            }}>
              &#8599;
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 500 }}>{link.name}</div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
