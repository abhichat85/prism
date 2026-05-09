'use client';

import { useTransition } from 'react';
import { approveBriefAction, rejectBriefAction } from './actions';

export function BriefActions({
  id,
  status,
}: {
  id: number;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();

  const approve = () => startTransition(() => approveBriefAction(id));
  const reject = () => startTransition(() => rejectBriefAction(id));

  const canApprove =
    status !== 'approved' && status !== 'in_progress' && status !== 'completed';
  const canReject = status !== 'dismissed';

  return (
    <>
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
    </>
  );
}
