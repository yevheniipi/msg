'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { PageTitle, PageSubtitle, Table, Td, TdName, Pill, Button } from '@/components/ui/index';
import { useToast } from '@/context/ToastContext';

export default function ApprovalsPage() {
  const { showToast } = useToast();
  const params = useParams();
  const role = params.role as string;
  const [visible, setVisible] = useState(true);

  if (role === 'manager') {
    return (
      <div>
        <PageTitle>Approvals</PageTitle>
        <PageSubtitle>Review and approve pending items from your team</PageSubtitle>
        <Table headers={['Item', 'Type', 'Submitted by', 'Action']}>
          {visible && (
            <tr style={{ transition: 'opacity .3s' }}>
              <TdName>Q2 Report</TdName>
              <Td><Pill variant="coral">Broadcast</Pill></Td>
              <Td>Alex Johnson</Td>
              <Td>
                <Button
                  variant="green"
                  onClick={() => {
                    setVisible(false);
                    showToast('Approved!');
                  }}
                >Approve</Button>
              </Td>
            </tr>
          )}
        </Table>
      </div>
    );
  }

  return (
    <div>
      <PageTitle>Approvals</PageTitle>
      <PageSubtitle>Pending items for review</PageSubtitle>
      <Table headers={['Item', 'Type', 'Action']}>
        {visible && (
          <tr style={{ transition: 'opacity .3s' }}>
            <TdName>Q2 Report</TdName>
            <Td><Pill variant="coral">Broadcast</Pill></Td>
            <Td>
              <Button
                variant="green"
                onClick={() => {
                  setVisible(false);
                  showToast('Approved!');
                }}
              >Approve</Button>
            </Td>
          </tr>
        )}
      </Table>
    </div>
  );
}
