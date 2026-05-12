'use client';

import { useState, useTransition } from 'react';
import {
  createWebhookAction,
  toggleWebhookAction,
  deleteWebhookAction,
} from './actions';

type WebhookDoc = {
  id: number;
  url: string;
  events: string[];
  enabled: boolean;
  description?: string | null;
  lastDeliveredAt?: string | null;
  lastStatus?: string | null;
};

const EVENT_OPTIONS = [
  { value: 'content.published', label: 'publish' },
  { value: 'content.updated', label: 'update' },
  { value: 'content.deleted', label: 'delete' },
];

export function WebhookForm({ initialWebhooks }: { initialWebhooks: WebhookDoc[] }) {
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm] = useState(false);
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>(['content.published']);
  const [description, setDescription] = useState('');

  const reset = () => {
    setUrl('');
    setEvents(['content.published']);
    setDescription('');
    setShowForm(false);
  };

  const submit = () => {
    if (!url.trim() || events.length === 0) return;
    startTransition(async () => {
      await createWebhookAction({
        url: url.trim(),
        events,
        description: description.trim() || undefined,
      });
      reset();
    });
  };

  const toggle = (id: number, enabled: boolean) => {
    startTransition(() => toggleWebhookAction(id, enabled));
  };

  const remove = (id: number) => {
    startTransition(() => deleteWebhookAction(id));
  };

  const toggleEvent = (evt: string) => {
    setEvents((prev) =>
      prev.includes(evt) ? prev.filter((e) => e !== evt) : [...prev, evt],
    );
  };

  if (initialWebhooks.length === 0 && !showForm) {
    return (
      <div className="empty-state" style={{ padding: '32px 20px' }}>
        <h3>No webhooks configured</h3>
        <p>
          Webhooks fire when content is published, updated, or deleted. Add one to
          connect to Zapier, Make, or a custom endpoint.
        </p>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setShowForm(true)}
        >
          + Add webhook
        </button>
      </div>
    );
  }

  return (
    <div>
      {initialWebhooks.map((wh) => (
        <div key={wh.id} className="dash-integration-row">
          <input
            type="checkbox"
            checked={wh.enabled}
            onChange={(e) => toggle(wh.id, e.target.checked)}
            disabled={isPending}
            aria-label="Enabled"
          />
          <span className="dash-integration-row__icon" aria-hidden>🔗</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                color: 'var(--text-1)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {wh.url}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-4)', marginTop: 2 }}>
              {wh.events.map((e) => e.replace('content.', '')).join(', ')}
              {wh.description ? ` · ${wh.description}` : ''}
            </div>
          </div>
          {wh.lastStatus && (
            <span
              className={`pill pill--${wh.lastStatus.startsWith('2') ? 'approved' : 'failed'}`}
              style={{ fontSize: 10 }}
            >
              {wh.lastStatus}
            </span>
          )}
          <button
            type="button"
            onClick={() => remove(wh.id)}
            disabled={isPending}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-4)',
              cursor: 'pointer',
              fontSize: 12,
            }}
            aria-label={`Delete ${wh.url}`}
          >
            ✕
          </button>
        </div>
      ))}

      {showForm ? (
        <div
          style={{
            marginTop: 14,
            padding: 16,
            background: 'var(--surface-1)',
            borderRadius: 'var(--radius-lg)',
          }}
        >
          <label className="dash-modal__label" style={{ marginBottom: 10 }}>
            Endpoint URL
            <input
              className="dash-modal__input"
              placeholder="https://hooks.example.com/prism"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </label>
          <label className="dash-modal__label" style={{ marginBottom: 10 }}>
            Description (optional)
            <input
              className="dash-modal__input"
              placeholder="Internal name"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <div style={{ marginBottom: 12 }}>
            <span
              className="dash-modal__label"
              style={{ marginBottom: 6, display: 'block' }}
            >
              Events
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {EVENT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    color: 'var(--text-2)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={events.includes(opt.value)}
                    onChange={() => toggleEvent(opt.value)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={reset}
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={submit}
              disabled={isPending || !url.trim() || events.length === 0}
            >
              {isPending ? 'Adding…' : 'Add'}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn--ghost"
          style={{ marginTop: 12 }}
          onClick={() => setShowForm(true)}
        >
          + Add another
        </button>
      )}
    </div>
  );
}
