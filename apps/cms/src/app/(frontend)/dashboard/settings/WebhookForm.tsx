'use client';

import { useState } from 'react';

type Webhook = { url: string; events: string[] };

const EVENT_OPTIONS = ['publish', 'update', 'delete'];

export function WebhookForm() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>(['publish']);
  const [showForm, setShowForm] = useState(false);

  const add = () => {
    if (!url.trim()) return;
    setWebhooks((prev) => [...prev, { url: url.trim(), events: [...events] }]);
    setUrl('');
    setEvents(['publish']);
    setShowForm(false);
  };

  const remove = (i: number) => {
    setWebhooks((prev) => prev.filter((_, idx) => idx !== i));
  };

  const toggleEvent = (evt: string) => {
    setEvents((prev) =>
      prev.includes(evt) ? prev.filter((e) => e !== evt) : [...prev, evt],
    );
  };

  if (webhooks.length === 0 && !showForm) {
    return (
      <div className="empty-state" style={{ padding: '32px 20px' }}>
        <h3>No webhooks configured</h3>
        <p>Webhooks fire when content is published, updated, or deleted. Add one to connect to Zapier, Make, or a custom endpoint.</p>
        <button type="button" className="btn btn--primary" onClick={() => setShowForm(true)}>+ Add webhook</button>
      </div>
    );
  }

  return (
    <div>
      {webhooks.map((wh, i) => (
        <div key={i} className="dash-integration-row">
          <span className="dash-integration-row__icon" aria-hidden>🔗</span>
          <span className="dash-integration-row__name" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            {wh.url}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>
            {wh.events.join(', ')}
          </span>
          <button
            type="button"
            onClick={() => remove(i)}
            style={{ background: 'none', border: 'none', color: 'var(--text-4)', cursor: 'pointer', fontSize: 12 }}
          >
            ✕
          </button>
        </div>
      ))}

      {showForm ? (
        <div style={{ marginTop: 14, padding: 16, background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)' }}>
          <label className="dash-modal__label" style={{ marginBottom: 10 }}>
            Endpoint URL
            <input
              className="dash-modal__input"
              placeholder="https://hooks.example.com/prism"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </label>
          <div style={{ marginBottom: 12 }}>
            <span className="dash-modal__label" style={{ marginBottom: 6, display: 'block' }}>Events</span>
            <div style={{ display: 'flex', gap: 8 }}>
              {EVENT_OPTIONS.map((evt) => (
                <label key={evt} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-2)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={events.includes(evt)}
                    onChange={() => toggleEvent(evt)}
                  />
                  {evt}
                </label>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="button" className="btn btn--primary btn--sm" onClick={add} disabled={!url.trim()}>Add</button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setShowForm(true)}>+ Add another</button>
      )}
    </div>
  );
}
