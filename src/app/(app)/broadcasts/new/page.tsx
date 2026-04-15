'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useOverlay } from '@/context/OverlayContext';
import { createCampaign } from '@/data/broadcasts';
import {
  PageTitle, PageSubtitle, BackLink, Card, Button,
  FormLabel, Input, TextArea, ChipInput,
} from '@/components/ui/index';

export default function NewBroadcastPage() {
  const router = useRouter();
  const { currentUser, currentEntity, allUsers, refreshStore } = useAuth();
  const { showToast } = useToast();
  const { showOverlay } = useOverlay();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audienceChips, setAudienceChips] = useState<string[]>([]);

  const handleAddChip = (value: string) => {
    if (!audienceChips.includes(value)) {
      setAudienceChips([...audienceChips, value]);
    }
  };

  const handleRemoveChip = (index: number) => {
    setAudienceChips(audienceChips.filter((_, i) => i !== index));
  };

  const handleSaveDraft = () => {
    showToast('Draft saved');
    router.push('/broadcasts');
  };

  const handleSend = () => {
    if (!currentUser || !currentEntity) return;
    if (!title.trim() || !body.trim()) {
      showToast('Please fill in title and message body');
      return;
    }

    // Resolve recipients from audience chips — match against all users
    const recipients = allUsers
      .filter(u => u.id !== currentUser.id)
      .filter(u => {
        if (audienceChips.length === 0) return true; // If no audience specified, send to all
        return audienceChips.some(chip =>
          u.name.toLowerCase().includes(chip.toLowerCase()) ||
          u.email.toLowerCase().includes(chip.toLowerCase())
        );
      })
      .map(u => ({ type: 'user' as const, id: u.id }));

    if (recipients.length === 0) {
      showToast('No matching recipients found');
      return;
    }

    showOverlay('Sending broadcast...', `${recipients.length} recipients`, () => {
      const campaign = createCampaign({
        senderEntityId: currentEntity.id,
        title: title.trim(),
        templateBody: body.trim(),
        createdByUserId: currentUser.id,
        recipients,
        audienceLabel: audienceChips.join(', ') || 'All contacts',
      });
      refreshStore();
      showToast('Broadcast sent successfully');
      router.push(`/broadcasts/${campaign.id}`);
    });
  };

  return (
    <div style={{ padding: '12px 16px', height: '100%', overflowY: 'auto' }}>
      <BackLink onClick={() => router.push('/broadcasts')}>← Back to Broadcasts</BackLink>
      <PageTitle>New Broadcast</PageTitle>
      <PageSubtitle style={{ marginBottom: 16 }}>Create and send a broadcast campaign</PageSubtitle>

      <Card style={{ maxWidth: 640 }}>
        {/* Subject */}
        <div style={{ marginBottom: 12 }}>
          <FormLabel>Subject / Title</FormLabel>
          <Input
            placeholder="e.g. Q1 2026 Investor Report"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        {/* Message body */}
        <div style={{ marginBottom: 12 }}>
          <FormLabel>Message Body</FormLabel>
          <TextArea
            placeholder="Write your broadcast message..."
            value={body}
            onChange={e => setBody(e.target.value)}
            style={{ minHeight: 120 }}
          />
        </div>

        {/* Audience */}
        <div style={{ marginBottom: 16 }}>
          <FormLabel hint="Press Enter to add. Leave empty to send to all contacts.">Audience</FormLabel>
          <ChipInput
            chips={audienceChips}
            onAdd={handleAddChip}
            onRemove={handleRemoveChip}
            placeholder="Type a name or group and press Enter..."
          />
        </div>

        {/* Preview */}
        {(title.trim() || body.trim()) && (
          <div style={{ marginBottom: 16 }}>
            <FormLabel>Preview</FormLabel>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--b)', borderRadius: 8,
              padding: 12,
            }}>
              <div style={{
                fontSize: 11, fontWeight: 600, marginBottom: 6,
              }}>
                {title || 'Untitled'}
              </div>
              <div style={{
                fontSize: 11, color: 'var(--t2)', whiteSpace: 'pre-wrap', lineHeight: 1.5,
              }}>
                {body || 'No message content yet...'}
              </div>
              <div style={{
                fontSize: 8, color: 'var(--t3)', marginTop: 8, borderTop: '1px solid var(--b)',
                paddingTop: 6,
              }}>
                From: {currentEntity?.name ?? 'Your Organization'}
              </div>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button onClick={handleSaveDraft}>Save as Draft</Button>
          <Button variant="primary" onClick={handleSend}>Send</Button>
        </div>
      </Card>
    </div>
  );
}
