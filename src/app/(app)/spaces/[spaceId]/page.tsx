'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { SpaceView } from '@/components/spaces/SpaceView';

export default function SpaceDetailPage() {
  const params = useParams();
  const spaceId = params.spaceId as string;

  return <SpaceView spaceId={spaceId} />;
}
