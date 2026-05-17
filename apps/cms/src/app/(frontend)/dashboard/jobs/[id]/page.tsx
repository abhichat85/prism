import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../_components/Topbar';

export const metadata = { title: 'Job Detail · PRISM' };

const PIPELINE_LABELS: Record<string, string> = {
  content: 'Content',
  repurpose: 'Repurpose',
  translate: 'Translate',
  'agent-run': 'Agent run',
};

const STATUS_PILL: Record<string, string> = {
  queued: 'pill--draft',
  running: 'pill--review',
  completed: 'pill--approved',
  failed: 'pill--failed',
  cancelled: 'pill--idle',
};

const STEP_STATUS_PILL: Record<string, string> = {
  done: 'pill--approved',
  failed: 'pill--failed',
  running: 'pill--review',
  pending: 'pill--draft',
  skipped: 'pill--idle',
};

const STEP_ICON: Record<string, string> = {
  done: '✓',
  failed: '✗',
  running: '●',
  pending: '○',
  skipped: '⊘',
};

const STEP_BORDER: Record<string, string> = {
  done: 'var(--success, #22c55e)',
  failed: 'var(--error, #ef4444)',
  running: 'var(--accent-glow)',
  pending: 'var(--surface-3)',
  skipped: 'var(--surface-3)',
};

type StepDoc = {
  agent?: string;
  status?: string;
  startedAt?: string;
  completedAt?: string;
  outputPreview?: string;
  error?: string;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
};

type JobDoc = {
  id: number;
  pipeline?: string;
  status?: string;
  contentBrief?: { id: number; title?: string } | number | null;
  sourcePost?: { id: number; title?: string } | number | null;
  agentConfig?: { id: number; name?: string } | number | null;
  steps?: StepDoc[];
  resultId?: string;
  resultCollection?: string;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  createdAt?: string;
};

function formatDuration(started?: string, completed?: string): string {
  if (!started || !completed) return '—';
  const ms = new Date(completed).getTime() - new Date(started).getTime();
  if (ms < 0) return '—';
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function resultLink(resultId: string, resultCollection: string): string {
  if (resultCollection === 'posts') return `/dashboard/posts/${resultId}`;
  if (resultCollection === 'content-briefs') return `/dashboard/briefs/${resultId}`;
  return `/admin/collections/${resultCollection}/${resultId}`;
}

async function getJob(id: string): Promise<JobDoc | null> {
  try {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: 'agent-jobs',
      id,
      depth: 1,
      overrideAccess: true,
    })) as JobDoc | null;
    return doc ?? null;
  } catch {
    return null;
  }
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();

  const status = job.status ?? 'queued';
  const pillClass = STATUS_PILL[status] ?? 'pill--draft';
  const steps = job.steps ?? [];
  const totalTokens = steps.reduce(
    (sum, s) => sum + (s.tokensIn ?? 0) + (s.tokensOut ?? 0),
    0,
  );

  const contextLabel =
    job.agentConfig && typeof job.agentConfig === 'object'
      ? job.agentConfig.name ?? `Agent #${job.agentConfig.id}`
      : job.contentBrief && typeof job.contentBrief === 'object'
        ? job.contentBrief.title ?? `Brief #${job.contentBrief.id}`
        : job.sourcePost && typeof job.sourcePost === 'object'
          ? job.sourcePost.title ?? `Post #${job.sourcePost.id}`
          : null;

  const contextHref =
    job.contentBrief && typeof job.contentBrief === 'object'
      ? `/dashboard/briefs/${job.contentBrief.id}`
      : job.sourcePost && typeof job.sourcePost === 'object'
        ? `/dashboard/posts/${job.sourcePost.id}`
        : null;

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Operator' },
          { label: 'Agent runs', href: '/dashboard/jobs' },
          { label: `Job #${job.id}` },
        ]}
        actions={
          <Link
            href={`/admin/collections/agent-jobs/${job.id}`}
            className="btn btn--ghost"
            target="_blank"
            rel="noopener"
          >
            View in admin →
          </Link>
        }
      />

      <div className="dash-editor fade-in">
        <div className="dash-editor__main">
          {job.errorMessage && (
            <div
              className="ai-banner"
              style={{ borderColor: 'var(--error, #ef4444)', marginBottom: 20 }}
            >
              <span className="ai-banner__dot" aria-hidden />
              <span className="ai-banner__text">
                <strong>Error:</strong> {job.errorMessage}
              </span>
            </div>
          )}

          <div className="card-section-label" style={{ marginBottom: 12 }}>
            Pipeline steps
          </div>

          {steps.length === 0 ? (
            <p
              className="dash-editor__text dash-editor__text--muted"
              style={{ marginTop: 8 }}
            >
              No step data recorded for this job.
            </p>
          ) : (
            <div>
              {steps.map((step, i) => {
                const stepStatus = step.status ?? 'pending';
                const icon = STEP_ICON[stepStatus] ?? '○';
                const borderColor = STEP_BORDER[stepStatus] ?? 'var(--surface-3)';
                const stepDuration = formatDuration(step.startedAt, step.completedAt);
                const tokens =
                  step.tokensIn != null || step.tokensOut != null
                    ? `${(step.tokensIn ?? 0).toLocaleString()} in / ${(step.tokensOut ?? 0).toLocaleString()} out`
                    : null;

                return (
                  <div
                    key={i}
                    style={{
                      borderLeft: `3px solid ${borderColor}`,
                      paddingLeft: 14,
                      marginBottom: 20,
                      paddingBottom: 4,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 6,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 14,
                          color: borderColor,
                          width: 16,
                          flexShrink: 0,
                        }}
                      >
                        {icon}
                      </span>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: 13,
                          color: 'var(--text-1)',
                          flex: 1,
                        }}
                      >
                        {step.agent ?? `Step ${i + 1}`}
                      </span>
                      <span className={`pill ${STEP_STATUS_PILL[stepStatus] ?? 'pill--draft'}`}>
                        {stepStatus}
                      </span>
                      {stepDuration !== '—' && (
                        <span
                          style={{
                            fontSize: 11,
                            color: 'var(--text-4)',
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          {stepDuration}
                        </span>
                      )}
                    </div>

                    {(step.model || tokens) && (
                      <div
                        style={{
                          fontSize: 10,
                          color: 'var(--text-4)',
                          fontFamily: 'var(--font-mono)',
                          marginBottom: 6,
                          paddingLeft: 26,
                        }}
                      >
                        {[step.model, tokens].filter(Boolean).join(' · ')}
                      </div>
                    )}

                    {step.outputPreview && (
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--text-2)',
                          lineHeight: 1.5,
                          paddingLeft: 26,
                          maxHeight: 120,
                          overflow: 'hidden',
                          background: 'var(--surface-1)',
                          borderRadius: 6,
                          padding: '8px 10px',
                          marginBottom: 6,
                        }}
                      >
                        {step.outputPreview.length > 200
                          ? step.outputPreview.slice(0, 200) + '…'
                          : step.outputPreview}
                      </div>
                    )}

                    {step.error && (
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--error, #ef4444)',
                          paddingLeft: 26,
                        }}
                      >
                        {step.error}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <aside className="dash-editor__side">
          <div className="dash-side-section">
            <div className="card-section-label">Job</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Pipeline</span>
              <span className="dash-side-row__v">
                {PIPELINE_LABELS[job.pipeline ?? ''] ?? job.pipeline ?? '—'}
              </span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Status</span>
              <span className="dash-side-row__v">
                <span className={`pill ${pillClass}`}>{status}</span>
              </span>
            </div>
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">Timing</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Started</span>
              <span className="dash-side-row__v">
                {job.startedAt
                  ? new Date(job.startedAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—'}
              </span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Duration</span>
              <span className="dash-side-row__v">
                {formatDuration(job.startedAt, job.completedAt)}
              </span>
            </div>
            {totalTokens > 0 && (
              <div className="dash-side-row">
                <span className="dash-side-row__k">Tokens</span>
                <span
                  className="dash-side-row__v"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}
                >
                  {totalTokens.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {contextLabel && (
            <div className="dash-side-section">
              <div className="card-section-label">Context</div>
              <div className="dash-side-row">
                <span className="dash-side-row__k">Source</span>
                <span className="dash-side-row__v">
                  {contextHref ? (
                    <Link
                      href={contextHref}
                      style={{ color: 'var(--accent-glow)', fontSize: 12 }}
                    >
                      {contextLabel}
                    </Link>
                  ) : (
                    contextLabel
                  )}
                </span>
              </div>
            </div>
          )}

          {job.resultId && job.resultCollection && (
            <div className="dash-side-section">
              <div className="card-section-label">Result</div>
              <div className="dash-side-row">
                <span className="dash-side-row__k">Collection</span>
                <span
                  className="dash-side-row__v"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}
                >
                  {job.resultCollection}
                </span>
              </div>
              <div className="dash-side-row">
                <span className="dash-side-row__k">Document</span>
                <span className="dash-side-row__v">
                  <Link
                    href={resultLink(job.resultId, job.resultCollection)}
                    style={{ color: 'var(--accent-glow)', fontSize: 12 }}
                  >
                    View result →
                  </Link>
                </span>
              </div>
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <Link href="/dashboard/jobs" className="btn btn--ghost btn--sm">
              ← View all runs
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
