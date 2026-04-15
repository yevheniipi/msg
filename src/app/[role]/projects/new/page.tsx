'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageTitle, PageSubtitle, FormLabel, Input, ChipInput, Button, BackLink } from '@/components/ui/index';
import { useOverlay } from '@/context/OverlayContext';
import { useAppData } from '@/context/AppDataContext';
import { Project } from '@/config/types';

export default function NewProjectPage() {
  const router = useRouter();
  const { showOverlay } = useOverlay();
  const { addProject } = useAppData();

  const [name, setName] = useState('Fund IV Due Diligence');
  const [companies, setCompanies] = useState(['Meridian Partners']);
  const [channels, setChannels] = useState(['#announcements', '#general', '#term-sheet', '#financial-dd']);
  const [groups, setGroups] = useState(['Legal team', 'Analysts']);

  const handleSubmit = () => {
    const newId = `proj-${Date.now()}`;
    showOverlay('Creating project...', `Inviting ${companies.length} companies`, () => {
      const project: Project = {
        id: newId,
        name,
        companies,
        channels,
        groups,
        status: 'Active',
      };
      addProject(project);
      router.push(`/admin/projects/${newId}`);
    });
  };

  return (
    <div>
      <BackLink onClick={() => router.push('/admin/projects')}>← Back to projects</BackLink>
      <PageTitle>Create project</PageTitle>
      <PageSubtitle>Set up a multi-company workspace</PageSubtitle>

      <div style={{ marginBottom: 10 }}>
        <FormLabel>Project name</FormLabel>
        <Input value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div style={{ marginBottom: 10 }}>
        <FormLabel>Companies</FormLabel>
        <ChipInput
          chips={companies}
          onAdd={v => setCompanies([...companies, v])}
          onRemove={i => setCompanies(companies.filter((_, idx) => idx !== i))}
          placeholder="Add company..."
          chipClass="co"
        />
        <div style={{ fontSize: 8, color: 'var(--t3)', marginTop: 3 }}>Each company&apos;s admin will receive an invite and can add their team</div>
      </div>
      <div style={{ marginBottom: 10 }}>
        <FormLabel>Channels</FormLabel>
        <ChipInput
          chips={channels}
          onAdd={v => setChannels([...channels, v])}
          onRemove={i => setChannels(channels.filter((_, idx) => idx !== i))}
          placeholder="Add channel..."
          chipClass="chan"
        />
        <div style={{ fontSize: 8, color: 'var(--t3)', marginTop: 3 }}>#announcements = read-only (you post). Others = discussion.</div>
      </div>
      <div style={{ marginBottom: 14 }}>
        <FormLabel>Groups</FormLabel>
        <ChipInput
          chips={groups}
          onAdd={v => setGroups([...groups, v])}
          onRemove={i => setGroups(groups.filter((_, idx) => idx !== i))}
          placeholder="Add group..."
        />
      </div>
      <Button variant="primary" onClick={handleSubmit}>Create project</Button>
    </div>
  );
}
