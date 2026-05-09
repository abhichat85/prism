'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';

export async function approveBriefAction(id: number): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'content-briefs',
    id,
    data: { status: 'approved' },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/briefs');
  revalidatePath(`/dashboard/briefs/${id}`);
}

export async function rejectBriefAction(id: number): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'content-briefs',
    id,
    data: { status: 'dismissed' },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/briefs');
  revalidatePath(`/dashboard/briefs/${id}`);
}

export async function saveBriefAction(
  id: number,
  data: {
    title?: string;
    topic?: string;
    targetAudience?: string;
    keywords?: Array<{ keyword: string }>;
  },
): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'content-briefs',
    id,
    data,
    overrideAccess: true,
  });
  revalidatePath(`/dashboard/briefs/${id}`);
}
