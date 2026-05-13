'use client';
import { useTransition } from 'react';
import { createStrategyAction } from './actions';
import { useRouter } from 'next/navigation';

export function InitStrategyButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleInit = () => {
    startTransition(async () => {
      await createStrategyAction({});
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      className="btn btn--primary"
      onClick={handleInit}
      disabled={isPending}
    >
      {isPending ? 'Initializing…' : 'Initialize strategy'}
    </button>
  );
}
