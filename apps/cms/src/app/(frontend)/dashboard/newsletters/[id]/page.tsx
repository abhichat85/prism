import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../_components/Topbar';
import { SendButton } from './SendButton';
import { getNewsletterDetail } from './actions';

export const metadata = { title: 'Newsletter · PRISM' };

type NewsletterDoc = {
  id: number;
  subject?: string;
  preheader?: string;
  body?: unknown;
  _status?: string;
  sentAt?: string;
  recipientCount?: number;
  publishedAt?: string;
  updatedAt?: string;
  tags?: Array<{ id: number; name?: string } | number> | null;
  author?: { id: number; name?: string; email?: string } | number | null;
};

export default async function NewsletterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (Number.isNaN(numericId)) notFound();

  let data: Awaited<ReturnType<typeof getNewsletterDetail>>;
  try {
    data = await getNewsletterDetail(numericId);
  } catch {
    notFound();
  }

  const newsletter = data.newsletter as NewsletterDoc;
  if (!newsletter) notFound();

  const status = newsletter._status ?? 'draft';
  const isSent = Boolean(newsletter.sentAt);

  const pillClass = isSent
    ? 'approved'
    : status === 'published'
      ? 'approved'
      : 'draft';

  const authorName =
    newsletter.author && typeof newsletter.author === 'object'
      ? (newsletter.author.name ?? newsletter.author.email ?? '--')
      : '--';

  const tags: Array<{ id: number; name?: string }> = (
    newsletter.tags ?? []
  ).filter(
    (t): t is { id: number; name?: string } => typeof t === 'object',
  );

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Newsletters', href: '/dashboard/newsletters' },
          { label: newsletter.subject ?? 'Newsletter' },
        ]}
        actions={
          <Link
            href={`/admin/collections/newsletters/${newsletter.id}`}
            className="btn btn--ghost"
            target="_blank"
            rel="noopener"
          >
            Edit in admin
          </Link>
        }
      />

      <div className="dash-editor fade-in">
        <div className="dash-editor__main">
          <h1 className="dash-editor__title">
            {newsletter.subject ?? 'Untitled newsletter'}
          </h1>

          {newsletter.preheader && (
            <p
              className="dash-editor__subtitle"
              style={{ color: 'var(--text-3)' }}
            >
              {newsletter.preheader}
            </p>
          )}

          <div
            style={{
              display: 'flex',
              gap: 6,
              alignItems: 'center',
              marginTop: 12,
              marginBottom: 20,
            }}
          >
            <span className={`pill pill--${pillClass}`}>{status}</span>
            {isSent && <span className="pill pill--approved">Sent</span>}
          </div>

          <section
            className="dash-editor__section"
            style={{ marginTop: 16 }}
          >
            <div className="card-section-label">Send</div>
            <SendButton
              newsletterId={newsletter.id}
              isSent={isSent}
              activeSubscribers={data.activeSubscribers}
            />
          </section>
        </div>

        <aside className="dash-editor__side">
          <SideSection label="Status">
            <SideRow
              k="Stage"
              v={
                <span className={`pill pill--${pillClass}`}>{status}</span>
              }
            />
            {isSent && (
              <SideRow
                k="Sent at"
                v={new Date(newsletter.sentAt!).toLocaleDateString()}
              />
            )}
            {newsletter.recipientCount != null && (
              <SideRow
                k="Recipients"
                v={newsletter.recipientCount.toLocaleString()}
              />
            )}
            {newsletter.publishedAt && (
              <SideRow
                k="Published"
                v={new Date(newsletter.publishedAt).toLocaleDateString()}
              />
            )}
          </SideSection>

          <SideSection label="Meta">
            <SideRow k="Author" v={authorName} />
            {tags.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 4,
                  marginTop: 4,
                }}
              >
                {tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="pill pill--suggested"
                    style={{ fontSize: 11 }}
                  >
                    {tag.name ?? `#${tag.id}`}
                  </span>
                ))}
              </div>
            )}
          </SideSection>

          <div style={{ marginTop: 16 }}>
            <Link
              href="/dashboard/newsletters"
              className="btn btn--ghost btn--sm"
            >
              View all newsletters
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

function SideSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="dash-side-section">
      <div className="card-section-label">{label}</div>
      {children}
    </div>
  );
}

function SideRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="dash-side-row">
      <span className="dash-side-row__k">{k}</span>
      <span className="dash-side-row__v">{v}</span>
    </div>
  );
}
