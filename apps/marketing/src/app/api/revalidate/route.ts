import { revalidatePath } from 'next/cache';
import { createRevalidateHandler } from '@prism/next';

const secret = process.env.REVALIDATE_SECRET;

if (!secret) {
  console.warn('[marketing] REVALIDATE_SECRET not set — webhook will reject all requests');
}

const handler = createRevalidateHandler(secret ?? '');

export async function POST(req: Request): Promise<Response> {
  if (!secret) {
    return Response.json({ error: 'REVALIDATE_SECRET not configured' }, { status: 500 });
  }

  const result = await handler({
    headers: { get: (name: string) => req.headers.get(name) },
    json: async () => req.clone().json(),
  });

  if (result.status === 200) {
    const collection = result.body.collection as string | undefined;
    const slug = result.body.slug as string | undefined;

    if (collection === 'posts') {
      revalidatePath('/blog');
      if (slug) revalidatePath(`/blog/${slug}`);
    } else if (collection === 'case-studies') {
      revalidatePath('/case-studies');
      if (slug) revalidatePath(`/case-studies/${slug}`);
    }
    revalidatePath('/');
  }

  return Response.json(result.body, { status: result.status });
}
