'use client';

import { useState, useTransition } from 'react';
import { updateBrandStatementAction } from './actions';

export function BrandStatementEditor({
  strategyId,
  initialText,
}: {
  strategyId: number;
  initialText: string;
}) {
  const [text, setText] = useState(initialText);
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      await updateBrandStatementAction(strategyId, text);
      setEditing(false);
    });
  };

  if (!editing) {
    return (
      <div>
        {text ? (
          <p className="dash-editor__text" style={{ fontStyle: 'italic', lineHeight: 1.65 }}>
            &ldquo;{text}&rdquo;
          </p>
        ) : (
          <p className="dash-editor__text dash-editor__text--muted">
            No brand statement set. Click edit to add one.
          </p>
        )}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setEditing(true)}
          style={{ marginTop: 8 }}
        >
          Edit
        </button>
      </div>
    );
  }

  return (
    <div>
      <textarea
        className="dash-modal__textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder="Enter your brand statement..."
        style={{ width: '100%' }}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={handleSave}
          disabled={isPending}
        >
          {isPending ? 'Saving...' : 'Save'}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => { setEditing(false); setText(initialText); }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
