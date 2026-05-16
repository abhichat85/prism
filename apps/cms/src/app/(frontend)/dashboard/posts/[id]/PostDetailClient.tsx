'use client';

import { useState, useTransition } from 'react';
import { savePostAction, publishPostAction, unpublishPostAction, repurposePostAction, translatePostAction } from './actions';

type PostDetailClientProps = {
  id: number;
  title: string;
  excerpt: string;
  status: string;
  isPublished: boolean;
  tenantLanguages: string[];
};

export function PostDetailClient({
  id,
  title: initialTitle,
  excerpt: initialExcerpt,
  status,
  isPublished,
  tenantLanguages,
}: PostDetailClientProps) {
  const [title, setTitle] = useState(initialTitle);
  const [excerpt, setExcerpt] = useState(initialExcerpt);
  const [isSavePending, startSaveTransition] = useTransition();
  const [isPublishPending, startPublishTransition] = useTransition();
  const [isRepurposePending, startRepurposeTransition] = useTransition();
  const [isTranslatePending, startTranslateTransition] = useTransition();
  const [pipelineQueued, setPipelineQueued] = useState<string | null>(null);

  const handleSave = () => {
    startSaveTransition(async () => {
      await savePostAction(id, { title, excerpt });
    });
  };

  const handlePublish = () => {
    startPublishTransition(async () => {
      await publishPostAction(id);
    });
  };

  const handleUnpublish = () => {
    startPublishTransition(async () => {
      await unpublishPostAction(id);
    });
  };

  return (
    <>
      <input
        type="text"
        className="dash-editor__title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Untitled post"
        style={{
          border: 'none',
          background: 'transparent',
          width: '100%',
          outline: 'none',
          font: 'inherit',
          padding: 0,
        }}
      />

      <div className="dash-editor__subtitle">
        Post detail · edit title and excerpt below ·{' '}
        <a href={`/admin/collections/posts/${id}`} style={{ color: 'var(--accent-glow)' }} target="_blank" rel="noopener">
          open in Admin
        </a>{' '}
        for full body editing
      </div>

      <section className="dash-editor__section">
        <div className="card-section-label">Excerpt</div>
        <textarea
          className="dash-modal__textarea"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Short summary of this post..."
          rows={4}
        />
      </section>

      <div style={{ marginTop: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={handleSave}
          disabled={isSavePending}
          aria-busy={isSavePending}
        >
          {isSavePending ? 'Saving...' : 'Save'}
        </button>
        {isPublished ? (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleUnpublish}
            disabled={isPublishPending}
            aria-busy={isPublishPending}
          >
            {isPublishPending ? '...' : 'Unpublish'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handlePublish}
            disabled={isPublishPending}
            aria-busy={isPublishPending}
          >
            {isPublishPending ? '...' : 'Publish'}
          </button>
        )}
      </div>

      {isPublished && (
        <div style={{ marginTop: 16, borderTop: '1px solid var(--surface-2)', paddingTop: 16 }}>
          <div className="card-section-label" style={{ marginBottom: 8 }}>
            AI Pipelines
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() =>
                startRepurposeTransition(async () => {
                  const result = await repurposePostAction(id);
                  setPipelineQueued(`Repurpose queued — job #${result.jobId}`);
                })
              }
              disabled={isRepurposePending || isTranslatePending}
            >
              {isRepurposePending ? '…' : '📣 Repurpose for social'}
            </button>
            {tenantLanguages.length > 0 && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() =>
                  startTranslateTransition(async () => {
                    const result = await translatePostAction(id, tenantLanguages);
                    setPipelineQueued(
                      `Translation queued (${tenantLanguages.join(', ')}) — job #${result.jobId}`,
                    );
                  })
                }
                disabled={isRepurposePending || isTranslatePending}
              >
                {isTranslatePending ? '…' : `🌐 Translate (${tenantLanguages.join(', ')})`}
              </button>
            )}
            {tenantLanguages.length === 0 && (
              <span style={{ fontSize: 11, color: 'var(--text-4)' }}>
                🌐 Configure translation languages in{' '}
                <a href="/dashboard/settings" style={{ color: 'var(--accent-glow)' }}>
                  Settings
                </a>{' '}
                to enable translation.
              </span>
            )}
          </div>
          {pipelineQueued && (
            <div className="ai-banner" style={{ marginTop: 10 }}>
              <span className="ai-banner__dot pulse-dot" aria-hidden />
              <span className="ai-banner__text">
                {pipelineQueued}{' '}
                <a href="/dashboard/jobs" style={{ color: 'var(--accent-glow)' }}>
                  Track in Agent runs →
                </a>
              </span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
