'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageTitle, PageSubtitle, FormLabel, Input, TextArea, ChipInput, Button, BackLink } from '@/components/ui/index';
import { useOverlay } from '@/context/OverlayContext';
import { useAppData } from '@/context/AppDataContext';
import { DealSpace } from '@/config/types';

export default function NewDealPage() {
  const router = useRouter();
  const { showOverlay } = useOverlay();
  const { addDeal } = useAppData();

  const [prospect, setProspect] = useState('John Smith');
  const [email, setEmail] = useState('john@email.com');
  const [message, setMessage] = useState('Hi John, here are several investment opportunities we think would be a great fit for your portfolio.');
  const [funds, setFunds] = useState(['Meridian Partners', 'Vertex Capital']);

  const handleSubmit = () => {
    const newId = `deal-${Date.now()}`;
    showOverlay('Creating deal space...', `Sending invites to ${funds.length} funds`, () => {
      const deal: DealSpace = {
        id: newId,
        prospect,
        email,
        funds,
        status: 'Active',
        message,
        createdAt: 'Just now',
      };
      addDeal(deal);
      router.push(`/admin/deals/${newId}`);
    });
  };

  return (
    <div>
      <BackLink onClick={() => router.push('/admin/deals')}>← Back to deals</BackLink>
      <PageTitle>Create deal space</PageTitle>
      <PageSubtitle>Set up a new deal room for a prospect</PageSubtitle>

      <div style={{ marginBottom: 10 }}>
        <FormLabel>Prospect name</FormLabel>
        <Input value={prospect} onChange={e => setProspect(e.target.value)} />
      </div>
      <div style={{ marginBottom: 10 }}>
        <FormLabel>Email</FormLabel>
        <Input value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div style={{ marginBottom: 10 }}>
        <FormLabel>Intro message</FormLabel>
        <TextArea value={message} onChange={e => setMessage(e.target.value)} />
      </div>
      <div style={{ marginBottom: 14 }}>
        <FormLabel>Funds to include</FormLabel>
        <ChipInput
          chips={funds}
          onAdd={v => setFunds([...funds, v])}
          onRemove={i => setFunds(funds.filter((_, idx) => idx !== i))}
          placeholder="Add fund..."
          chipClass="fund"
        />
      </div>
      <Button variant="primary" onClick={handleSubmit}>Create deal space</Button>
    </div>
  );
}
