'use client';

import { useState, useTransition } from 'react';
import { savePostAction, publishPostAction, unpublishPostAction } from './actions';

type PostDetailClientProps = {
  id: number;
  title: string;
  excerpt: string;
  status: string;
};

export function PostDetailClient({
  id,
  title: initialTitle,
  excerpt: initialExcerpt,
  status,
}: PostDetailClientProps) {
  const [title, setTitle] = useState(initialTitle);
  const [excerpt, setExcerpt] = useState(initialExcerpt);
  const [isSavePending, startSaveTransition] = useTransition();
  const [isPublishPending, startPublishTransition] = useTransition();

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

  const isPublished = status === 'published';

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

      <div className="dash-editor__subtitle">Post detail · edit title and excerpt below</div>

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
    </>
  );
}
