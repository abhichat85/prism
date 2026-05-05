/**
 * Trigger ISR revalidation for a specific path.
 * Calls Next.js `revalidatePath` or `revalidateTag` via the on-demand API.
 */
export async function revalidateContent(options: {
  baseUrl: string;
  secret: string;
  path?: string;
  tag?: string;
}): Promise<{ revalidated: boolean }> {
  const { baseUrl, secret, path, tag } = options;

  const url = new URL('/api/revalidate', baseUrl);
  if (path) url.searchParams.set('path', path);
  if (tag) url.searchParams.set('tag', tag);
  url.searchParams.set('secret', secret);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Revalidation failed: ${response.status}`);
  }

  return { revalidated: true };
}
