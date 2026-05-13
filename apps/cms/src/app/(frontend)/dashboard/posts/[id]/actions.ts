'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';

export async function savePostAction(
  id: number,
  data: { title?: string; excerpt?: string },
): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'posts',
    id,
    data,
    overrideAccess: true,
  });
  revalidatePath('/dashboard/posts');
  revalidatePath(`/dashboard/posts/${id}`);
}

export async function publishPostAction(id: number): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'posts',
    id,
    data: {
      _status: 'published',
      publishedAt: new Date().toISOString(),
    } as Record<string, unknown>,
    overrideAccess: true,
  });
  revalidatePath('/dashboard/posts');
  revalidatePath(`/dashboard/posts/${id}`);
}

export async function unpublishPostAction(id: number): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'posts',
    id,
    data: { _status: 'draft' } as Record<string, unknown>,
    overrideAccess: true,
  });
  revalidatePath('/dashboard/posts');
  revalidatePath(`/dashboard/posts/${id}`);
}
