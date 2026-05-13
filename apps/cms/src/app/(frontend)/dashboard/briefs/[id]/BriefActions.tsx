'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { approveBriefAction, rejectBriefAction } from './actions';

export function BriefActions({
  id,
  status,
}: {
  id: number;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [queued, setQueued] = useState(false);

  const approve = () =>
    startTransition(async () => {
      const result = await approveBriefAction(id);
      if (result.jobId) {
        setQueued(true);
      }
    });
  const reject = () => startTransition(() => rejectBriefAction(id));

  const canApprove =
    !queued &&
    status !== 'approved' &&
    status !== 'in_progress' &&
    status !== 'completed';
  const canReject = status !== 'dismissed';

  return (
    <>
      {queued && (
        <div className="ai-banner">
          ✓ Brief approved · Content generation queued. Track progress in{' '}
          <Link href="/dashboard/jobs">Agent runs →</Link>
        </div>
      )}
      {canReject && (
        <button
          type="button"
          className="btn btn--ghost"
          onClick={reject}
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending ? '…' : 'Reject'}
        </button>
      )}
      {canApprove && (
        <button
          type="button"
          className="btn btn--primary"
          onClick={approve}
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending ? 'Saving…' : 'Approve & assign'}
        </button>
      )}
      {queued && (
        <button
          type="button"
          className="btn btn--primary"
          disabled
          aria-disabled="true"
        >
          Approved
        </button>
      )}
    </>
  );
}
