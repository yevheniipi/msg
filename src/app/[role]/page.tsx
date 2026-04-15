'use client';

import { useParams, redirect } from 'next/navigation';
import { Role } from '@/config/types';
import { getDefaultPath } from '@/config/navigation';

export default function RoleDefaultPage() {
  const params = useParams();
  const role = params.role as Role;
  redirect(getDefaultPath(role));
}
