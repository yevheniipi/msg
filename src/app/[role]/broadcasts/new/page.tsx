'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BackLink, PageTitle, PageSubtitle, FormLabel, Input, TextArea, ChipInput, Button } from '@/components/ui/index';
import { useToast } from '@/context/ToastContext';

export default function NewBroadcastPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [recipients, setRecipients] = useState(['Fund III LPs (487)']);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div>
      <BackLink onClick={() => router.push('/admin/broadcasts')}>← Back to broadcasts</BackLink>
      <PageTitle>New broadcast</PageTitle>
      <PageSubtitle>Compose and send a broadcast message</PageSubtitle>

      <div style={{ marginBottom: 10 }}>
        <FormLabel>Recipients</FormLabel>
        <ChipInput
          chips={recipients}
          onAdd={v => setRecipients([...recipients, v])}
          onRemove={i => setRecipients(recipients.filter((_, idx) => idx !== i))}
          placeholder="Add list..."
        />
      </div>
      <div style={{ marginBottom: 10 }}>
        <FormLabel>Subject</FormLabel>
        <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Enter subject..." />
      </div>
      <div style={{ marginBottom: 14 }}>
        <FormLabel>Message</FormLabel>
        <TextArea value={message} onChange={e => setMessage(e.target.value)} placeholder="Write your message..." />
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <Button>Draft</Button>
        <Button variant="danger" onClick={() => showToast('Sent for approval')}>Send for approval</Button>
      </div>
    </div>
  );
}
