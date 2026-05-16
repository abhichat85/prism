'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { triggerRepurposePipeline, triggerTranslatePipeline } from '@prism/agents';
import { requireOperator } from '../../_lib/requireOperator';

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
  try {
    const { user, tenant } = await requireOperator();
    const post = await payload.findByID({ collection: 'posts', id, overrideAccess: true }) as { title?: string };
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'publish',
        collection: 'posts',
        docId: String(id),
        docTitle: (post as { title?: string }).title ?? 'Untitled post',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
      },
      overrideAccess: true,
    });
  } catch { /* non-fatal */ }
  revalidatePath('/dashboard/posts');
  revalidatePath(`/dashboard/posts/${id}`);
}

export async function unpublishPostAction(id: number): Promise<void> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'posts',
    id,
    data: { _status: 'draft' } as Record<string, unknown>,
    overrideAccess: true,
  });

  try {
    const post = await payload.findByID({ collection: 'posts', id, overrideAccess: true }) as { title?: string };
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'update',
        collection: 'posts',
        docId: String(id),
        docTitle: post.title ?? 'Untitled post',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { _status: 'draft' },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/posts');
  revalidatePath(`/dashboard/posts/${id}`);
}

export async function repurposePostAction(id: number): Promise<{ jobId: string }> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  const post = (await payload.findByID({
    collection: 'posts',
    id: String(id),
    depth: 0,
    overrideAccess: true,
  })) as { _status?: string };

  if (post._status !== 'published') {
    throw new Error('Post must be published to repurpose');
  }

  const jobId = await triggerRepurposePipeline({
    payload,
    postId: String(id),
  });

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'create',
        collection: 'agent-jobs',
        docId: jobId,
        docTitle: 'Repurpose pipeline',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { pipeline: 'repurpose', postId: String(id) },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath(`/dashboard/posts/${id}`);
  revalidatePath('/dashboard/jobs');
  revalidatePath('/dashboard/distribution');
  return { jobId };
}

export async function translatePostAction(
  id: number,
  languages: string[],
): Promise<{ jobId: string }> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  const post = (await payload.findByID({
    collection: 'posts',
    id: String(id),
    depth: 0,
    overrideAccess: true,
  })) as { _status?: string };

  if (post._status !== 'published') {
    throw new Error('Post must be published to translate');
  }

  const jobId = await triggerTranslatePipeline({
    payload,
    postId: String(id),
    languages: languages.length > 0 ? languages : undefined,
  });

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'create',
        collection: 'agent-jobs',
        docId: jobId,
        docTitle: 'Translate pipeline',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { pipeline: 'translate', postId: String(id), languages },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath(`/dashboard/posts/${id}`);
  revalidatePath('/dashboard/jobs');
  return { jobId };
}
