'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';

export async function approveBriefAction(id: number): Promise<void> {
  const payload = await getPayload({ config });

  // Fetch the brief to get targetCollection and content
  const brief = await payload.findByID({
    collection: 'content-briefs',
    id,
    overrideAccess: true,
  }) as {
    title?: string;
    topic?: string;
    targetAudience?: string;
    targetCollection?: string;
    keywords?: Array<{ keyword: string }>;
    keyPoints?: string;
    tone?: string;
    source?: string;
  };

  // Set status to approved
  await payload.update({
    collection: 'content-briefs',
    id,
    data: { status: 'approved' },
    overrideAccess: true,
  });

  // Create a draft post in the target collection (only posts for now)
  const targetCollection = brief.targetCollection ?? 'posts';
  if (targetCollection === 'posts') {
    try {
      // Find the first author to assign (system author for agent-generated content)
      const authors = await payload.find({
        collection: 'authors',
        limit: 1,
        overrideAccess: true,
      });
      const authorId = (authors.docs[0] as { id: number })?.id;
      if (authorId) {
        await payload.create({
          collection: 'posts',
          data: {
            title: brief.title ?? 'Untitled',
            excerpt: brief.topic ?? '',
            author: authorId,
            // Minimal body needed by rich-text editor
            body: {
              root: {
                type: 'root',
                children: [
                  {
                    type: 'paragraph',
                    version: 1,
                    children: [
                      {
                        type: 'text',
                        text: brief.topic ?? '',
                        version: 1,
                      },
                    ],
                  },
                ],
                direction: 'ltr',
                format: '',
                indent: 0,
                version: 1,
              },
            },
            _status: 'draft',
          } as Record<string, unknown>,
          overrideAccess: true,
        });
      }
    } catch {
      // Non-fatal: post creation failure doesn't block brief approval
    }
  }

  revalidatePath('/dashboard/briefs');
  revalidatePath(`/dashboard/briefs/${id}`);
  revalidatePath('/dashboard/posts');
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
    keyPoints?: string;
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
