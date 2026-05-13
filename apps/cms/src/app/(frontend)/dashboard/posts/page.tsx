import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Posts · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
] as const;

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

type PostDoc = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  excerpt?: string;
  author?: { id: number; name?: string; email?: string } | number | null;
  tags?: Array<{ id: number; name?: string } | number> | null;
  publishedAt?: string;
  updatedAt?: string;
  locale?: string;
};

async function getPosts(status?: string): Promise<PostDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'posts',
      limit: 50,
      sort: '-updatedAt',
      depth: 1,
      ...(status ? { where: { _status: { equals: status } } } : {}),
      overrideAccess: true,
    });
    return result.docs as PostDoc[];
  } catch {
    return [];
  }
}

export default async function PostsPage({
  searchParams,
}: {
  searchParams?: Promise<{ _status?: string }> | { _status?: string };
}) {
  const resolvedParams = searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeStatus = resolvedParams._status;
  const posts = await getPosts(activeStatus);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Posts' }]}
        title="Posts"
        actions={
          <Link href="/admin/collections/posts/create" className="btn btn--primary">
            + New post
          </Link>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/posts?_status=${chip.value}`
              : '/dashboard/posts';
            const isActive =
              activeStatus === chip.value ||
              (chip.value === undefined && !activeStatus);
            return (
              <a
                key={chip.label}
                href={href}
                className={`dash-chip ${isActive ? 'is-active' : ''}`}
              >
                {chip.label}
                {isActive && ` · ${posts.length}`}
              </a>
            );
          })}
        </div>

        {posts.length === 0 ? (
          <div className="empty-state">
            <h3>No posts{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>
              Approve a brief to auto-generate a draft post, or create one manually.
            </p>
            <Link href="/admin/collections/posts/create" className="btn btn--primary">
              + New post
            </Link>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
            >
              <div>Title</div>
              <div>Status</div>
              <div>Author</div>
              <div>Tags</div>
              <div>Updated</div>
            </div>
            {posts.map((post) => {
              const status = post._status ?? 'draft';
              const pillClass = PILL_MAP[status] ?? 'draft';
              const authorName =
                post.author && typeof post.author === 'object'
                  ? (post.author.name ?? post.author.email ?? '—')
                  : '—';
              const tagCount = post.tags?.length ?? 0;
              return (
                <Link
                  key={post.id}
                  href={`/dashboard/posts/${post.id}`}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>
                    <div className="dash-table__title">{post.title ?? 'Untitled'}</div>
                    {post.excerpt && (
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--text-3)',
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 400,
                        }}
                      >
                        {post.excerpt}
                      </div>
                    )}
                  </div>
                  <div>
                    <span className={`pill pill--${pillClass}`}>{status}</span>
                  </div>
                  <div className="dash-table__cell">{authorName}</div>
                  <div className="dash-table__cell">
                    {tagCount > 0 ? `${tagCount} tag${tagCount === 1 ? '' : 's'}` : '—'}
                  </div>
                  <div className="dash-table__cell">
                    {post.updatedAt
                      ? new Date(post.updatedAt).toLocaleDateString()
                      : '—'}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
