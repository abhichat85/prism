import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Tags · PRISM' };

type TagDoc = { id: number; label?: string; slug?: string; color?: string };
type TagWithCount = TagDoc & { postCount: number };

async function getTagsWithCounts(): Promise<TagWithCount[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'tags',
      limit: 100,
      sort: 'label',
      depth: 0,
      overrideAccess: true,
    });
    const tags = result.docs as TagDoc[];
    const capped = tags.slice(0, 20);

    const counts = await Promise.all(
      capped.map(async (tag) => {
        try {
          const postsResult = await payload.find({
            collection: 'posts',
            where: { tags: { contains: tag.id } },
            limit: 0,
            depth: 0,
            overrideAccess: true,
          });
          return postsResult.totalDocs;
        } catch {
          return 0;
        }
      }),
    );

    return capped.map((tag, i) => ({ ...tag, postCount: counts[i] ?? 0 }));
  } catch {
    return [];
  }
}

export default async function TagsPage() {
  const tags = await getTagsWithCounts();

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Tags' }]}
        title="Tags"
        actions={
          <a href="/admin/collections/tags/create" className="btn btn--ghost">
            + New tag
          </a>
        }
      />
      <div className="dash-content fade-in">
        {tags.length === 0 ? (
          <div className="empty-state">
            <h3>No tags yet</h3>
            <p>Tags help organise and filter your posts.</p>
            <a href="/admin/collections/tags/create" className="btn btn--primary">
              + New tag
            </a>
          </div>
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                gap: 12,
              }}
            >
              {tags.map((tag) => (
                <a
                  key={tag.id}
                  href={`/admin/collections/tags/${tag.id}`}
                  className="card"
                  style={{ textDecoration: 'none', display: 'block' }}
                >
                  <div
                    style={{
                      fontWeight: 600,
                      marginBottom: 4,
                      ...(tag.color
                        ? {
                            display: 'inline-block',
                            backgroundColor: tag.color,
                            color: '#fff',
                            padding: '2px 10px',
                            borderRadius: 'var(--radius-full, 999px)',
                          }
                        : {}),
                    }}
                  >
                    {tag.label ?? `Tag #${tag.id}`}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: tag.color ? 6 : 0 }}>
                    {tag.postCount} {tag.postCount === 1 ? 'post' : 'posts'}
                  </div>
                </a>
              ))}
            </div>
            <p style={{ marginTop: 24, fontSize: 12, color: 'var(--text-4)' }}>
              Tags are assigned to posts in the post editor.
            </p>
          </>
        )}
      </div>
    </>
  );
}
