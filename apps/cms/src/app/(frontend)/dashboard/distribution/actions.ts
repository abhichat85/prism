'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';

type DistPlatform = 'linkedin' | 'twitter' | 'bluesky' | 'mastodon';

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
