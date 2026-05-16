'use client';

import { useState, useTransition } from 'react';
import { addSubscriberAction } from './actions';

export function AddSubscriberButton() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await addSubscriberAction({ email });
      if (result.success) {
        setEmail('');
        setOpen(false);
      } else {
        setError(result.error ?? 'Failed to add subscriber');
      }
    });
  };

  if (!open) {
    return (
      <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
        + Add subscriber
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <input
        type="email"
        className="dash-modal__input"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="email@example.com"
        required
        style={{ minWidth: 240 }}
        autoFocus
      />
      <button type="submit" className="btn btn--primary" disabled={isPending}>
        {isPending ? 'Adding...' : 'Add'}
      </button>
      <button type="button" className="btn btn--ghost" onClick={() => { setOpen(false); setError(null); }}>
        Cancel
      </button>
      {error && <span style={{ color: 'var(--error)', fontSize: 11 }}>{error}</span>}
    </form>
  );
}
