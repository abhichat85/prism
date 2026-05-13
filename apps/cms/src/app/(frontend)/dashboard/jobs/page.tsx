import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Agent Jobs · PRISM' };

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

const STATUS_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Queued', value: 'queued' },
  { label: 'Running', value: 'running' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
] as const;

const PIPELINE_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Content', value: 'content' },
  { label: 'Repurpose', value: 'repurpose' },
  { label: 'Translate', value: 'translate' },
  { label: 'Agent run', value: 'agent-run' },
] as const;

type JobDoc = {
  id: number;
  pipeline?: string;
  status?: string;
  agentConfig?: { id: number; name?: string } | number | null;
  contentBrief?: { id: number; title?: string } | number | null;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  createdAt?: string;
  steps?: Array<{ tokensIn?: number; tokensOut?: number; model?: string }>;
};

function formatDuration(started?: string, completed?: string): string {
  if (!started || !completed) return '—';
  const ms = new Date(completed).getTime() - new Date(started).getTime();
  if (ms < 0) return '—';
  const totalSeconds = Math.floor(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}

async function getJobs(status?: string, pipeline?: string) {
  try {
    const payload = await getPayload({ config });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {};
    if (status) where.status = { equals: status };
    if (pipeline) where.pipeline = { equals: pipeline };
    const result = await payload.find({
      collection: 'agent-jobs',
      limit: 50,
      sort: '-createdAt',
      depth: 1,
      ...(Object.keys(where).length > 0 ? { where } : {}),
      overrideAccess: true,
    });
    return result.docs as JobDoc[];
  } catch {
    return [];
  }
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams?: Promise<{ status?: string; pipeline?: string }>;
}) {
  const params = await searchParams;
  const activeStatus = params?.status;
  const activePipeline = params?.pipeline;
  const jobs = await getJobs(activeStatus, activePipeline);

  function buildHref(status?: string, pipeline?: string): string {
    const parts: string[] = [];
    if (status) parts.push(`status=${status}`);
    if (pipeline) parts.push(`pipeline=${pipeline}`);
    return `/dashboard/jobs${parts.length > 0 ? `?${parts.join('&')}` : ''}`;
  }

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Operator' }, { label: 'Agent runs' }]}
        title="Agent runs"
      />
      <div className="dash-content fade-in">
        {/* Status filter */}
        <div className="dash-filter-bar">
          {STATUS_CHIPS.map((chip) => {
            const href = buildHref(chip.value, activePipeline);
            const isActive =
              activeStatus === chip.value ||
              (chip.value === undefined && !activeStatus);
            return (
              <Link
                key={`status-${chip.label}`}
                href={href}
                className={`dash-chip ${isActive ? 'is-active' : ''}`}
              >
                {chip.label}
                {isActive && ` · ${jobs.length}`}
              </Link>
            );
          })}
        </div>

        {/* Pipeline filter */}
        <div className="dash-filter-bar" style={{ marginTop: 8 }}>
          {PIPELINE_CHIPS.map((chip) => {
            const href = buildHref(activeStatus, chip.value);
            const isActive =
              activePipeline === chip.value ||
              (chip.value === undefined && !activePipeline);
            return (
              <Link
                key={`pipeline-${chip.label}`}
                href={href}
                className={`dash-chip ${isActive ? 'is-active' : ''}`}
              >
                {chip.label}
              </Link>
            );
          })}
        </div>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <h3>No agent runs yet</h3>
            <p>
              Trigger an agent from the Agents page to see runs here.
            </p>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '1fr 1.5fr 1fr 80px 100px 60px' }}
            >
              <div>Pipeline</div>
              <div>Agent / Brief</div>
              <div>Status</div>
              <div>Duration</div>
              <div>Started</div>
              <div></div>
            </div>
            {jobs.map((job) => {
              const status = job.status ?? 'queued';
              const pillClass = STATUS_PILL[status] ?? 'pill--draft';
              const duration = formatDuration(job.startedAt, job.completedAt);
              const totalTokens = job.steps?.reduce(
                (sum, s) => sum + (s.tokensIn ?? 0) + (s.tokensOut ?? 0),
                0,
              );
              const contextLabel =
                job.agentConfig && typeof job.agentConfig === 'object'
                  ? job.agentConfig.name ?? `Agent #${job.agentConfig.id}`
                  : job.contentBrief && typeof job.contentBrief === 'object'
                    ? job.contentBrief.title ?? `Brief #${job.contentBrief.id}`
                    : '—';

              return (
                <div
                  key={job.id}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '1fr 1.5fr 1fr 80px 100px 60px' }}
                >
                  <div>
                    <div className="dash-table__title">
                      <span className="pill pill--draft" style={{ fontSize: 10 }}>
                        {PIPELINE_LABELS[job.pipeline ?? ''] ?? job.pipeline ?? '—'}
                      </span>
                    </div>
                    {totalTokens ? (
                      <div style={{ fontSize: 10, color: 'var(--text-4)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                        {totalTokens.toLocaleString()} tkns
                      </div>
                    ) : null}
                  </div>
                  <div
                    className="dash-table__cell"
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: 200,
                    }}
                  >
                    {contextLabel}
                  </div>
                  <div>
                    <span className={`pill ${pillClass}`}>
                      {status === 'running' ? '● Running' : status}
                    </span>
                  </div>
                  <div className="dash-table__cell">
                    {duration}
                  </div>
                  <div className="dash-table__cell">
                    {job.startedAt
                      ? new Date(job.startedAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </div>
                  <div>
                    <a
                      href={`/admin/collections/agent-jobs/${job.id}`}
                      style={{ fontSize: 10, color: 'var(--accent-glow)' }}
                      target="_blank"
                      rel="noopener"
                    >
                      View →
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
