'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';

type DistPlatform = 'linkedin' | 'twitter' | 'bluesky' | 'mastodon';

export type PostOption = { id: number; title: string };

export async function getPublishedPostsAction(): Promise<PostOption[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    });
    return (result.docs as Array<{ id: number; title?: string }>).map((p) => ({
      id: p.id,
      title: p.title ?? `Post #${p.id}`,
    }));
  } catch {
    return [];
  }
}

const VALID_PLATFORMS: DistPlatform[] = ['linkedin', 'twitter', 'bluesky', 'mastodon'];

export async function createDistributionAction(data: {
  platform: string;
  content: string;
  sourcePostId: number;
  scheduledAt?: string;
}): Promise<void> {
  const payload = await getPayload({ config });
  const platform = VALID_PLATFORMS.includes(data.platform as DistPlatform)
    ? (data.platform as DistPlatform)
    : 'linkedin';

  await payload.create({
    collection: 'distributions',
    data: {
      platform,
      content: data.content,
      sourcePost: data.sourcePostId,
      status: data.scheduledAt ? 'scheduled' : 'draft',
      scheduledAt: data.scheduledAt || null,
    },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/distribution');
}
