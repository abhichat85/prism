import type { Payload } from 'payload';

interface Args {
  payload: Payload;
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
}

export interface AiAuthor {
  id: string | number;
  email: string;
}

export async function getOrCreateAiAuthor(args: Args): Promise<AiAuthor> {
  const email = `ai-agent-${args.tenantSlug}@prism.local`;

  const existing = await args.payload.find({
    collection: 'authors',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
  });

  if (existing.docs.length > 0) {
    const doc = existing.docs[0] as { id: string | number; email: string };
    return { id: doc.id, email: doc.email };
  }

  // Generate a random password for the AI author (never used, but Payload requires one)
  const password = `ai-${Math.random().toString(36).slice(2)}-${Date.now()}`;

  const created = await args.payload.create({
    collection: 'authors',
    data: {
      email,
      password,
      name: `${args.tenantName} AI Agent`,
      role: 'author',
      isAiAgent: true,
      tenants: [args.tenantId],
    } as never,
  });
  return { id: (created as { id: string | number }).id, email };
}
