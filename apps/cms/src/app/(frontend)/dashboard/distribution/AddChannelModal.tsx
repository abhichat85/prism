'use client';

import { useRef, useEffect, useTransition } from 'react';
import { createDistributionAction } from './actions';

export function AddChannelModal({
  posts,
  onClose,
}: {
  posts: Array<{ id: number; title: string }>;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      await createDistributionAction({
        platform: fd.get('platform') as string,
        content: fd.get('content') as string,
        sourcePostId: Number(fd.get('sourcePostId')),
        scheduledAt: (fd.get('scheduledAt') as string) || undefined,
      });
      onClose();
    });
  }

  return (
    <dialog ref={dialogRef} className="dash-modal" onClose={onClose}>
      <div className="dash-modal__header">
        <span className="card-section-label" style={{ margin: 0 }}>Add distribution</span>
        <button type="button" className="dash-modal__close" onClick={onClose} aria-label="Close">✕</button>
      </div>
      <form onSubmit={handleSubmit} className="dash-modal__body">
        <label className="dash-modal__label">
          Platform
          <select name="platform" className="dash-modal__select" required>
            <option value="linkedin">LinkedIn</option>
            <option value="twitter">Twitter/X</option>
            <option value="bluesky">Bluesky</option>
            <option value="mastodon">Mastodon</option>
          </select>
        </label>
        <label className="dash-modal__label">
          Content
          <textarea name="content" className="dash-modal__textarea" rows={4} required placeholder="Post content for the target platform…" />
        </label>
        <label className="dash-modal__label">
          Source post
          <select name="sourcePostId" className="dash-modal__select" required>
            <option value="">— select a published post —</option>
            {posts.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
          {posts.length === 0 && (
            <span style={{ fontSize: 11, color: 'var(--text-4)', marginTop: 4, display: 'block' }}>
              No published posts yet. Publish a post first.
            </span>
          )}
        </label>
        <label className="dash-modal__label">
          Schedule (optional)
          <input name="scheduledAt" type="datetime-local" className="dash-modal__input" />
        </label>
        <div className="dash-modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={isPending}>Cancel</button>
          <button type="submit" className="btn btn--primary" disabled={isPending}>
            {isPending ? 'Creating…' : 'Create'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
