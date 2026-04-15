'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { SpaceView } from '@/components/spaces/SpaceView';

export default function ThreadDetailPage() {
  const params = useParams();
  const spaceId = params.spaceId as string;
  const threadId = params.threadId as string;

  return <SpaceView spaceId={spaceId} defaultThreadId={threadId} />;
}
