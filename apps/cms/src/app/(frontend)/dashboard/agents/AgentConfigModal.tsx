'use client';

import { useRef, useEffect, useTransition } from 'react';
import { saveAgentAction, type AgentSaveData } from './actions';

type AgentDoc = {
  id?: number;
  name?: string;
  type?: string;
  status?: string;
  description?: string;
  prompt?: string;
  model?: string;
  trigger?: string;
  cronSchedule?: string;
};

export function AgentConfigModal({
  agent,
  onClose,
}: {
  agent: AgentDoc;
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
    const data: AgentSaveData = {
      name: fd.get('name') as string,
      description: (fd.get('description') as string) || undefined,
      prompt: (fd.get('prompt') as string) || undefined,
      model: (fd.get('model') as string) || 'claude-sonnet',
      trigger: (fd.get('trigger') as string) || 'manual',
      cronSchedule: (fd.get('cronSchedule') as string) || undefined,
    };
    startTransition(async () => {
      await saveAgentAction(agent.id, data);
      onClose();
    });
  }

  return (
    <dialog ref={dialogRef} className="dash-modal" onClose={onClose}>
      <div className="dash-modal__header">
        <span className="card-section-label" style={{ margin: 0 }}>
          {agent.id ? 'Configure agent' : 'New agent'}
        </span>
        <button
          type="button"
          className="dash-modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit} className="dash-modal__body">
        <label className="dash-modal__label">
          Name
          <input
            name="name"
            required
            defaultValue={agent.name ?? ''}
            className="dash-modal__input"
            placeholder="Brief writer"
          />
        </label>

        <label className="dash-modal__label">
          Description
          <input
            name="description"
            defaultValue={agent.description ?? ''}
            className="dash-modal__input"
            placeholder="What this agent does…"
          />
        </label>

        <label className="dash-modal__label">
          System prompt
          <textarea
            name="prompt"
            defaultValue={agent.prompt ?? ''}
            className="dash-modal__textarea"
            rows={5}
            placeholder="You are a content strategist…"
          />
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label className="dash-modal__label">
            Model
            <select
              name="model"
              defaultValue={agent.model ?? 'claude-sonnet'}
              className="dash-modal__select"
            >
              <option value="claude-sonnet">Claude Sonnet</option>
              <option value="claude-opus">Claude Opus</option>
              <option value="claude-haiku">Claude Haiku</option>
            </select>
          </label>

          <label className="dash-modal__label">
            Trigger
            <select
              name="trigger"
              defaultValue={agent.trigger ?? 'manual'}
              className="dash-modal__select"
            >
              <option value="manual">Manual</option>
              <option value="cron">Cron</option>
              <option value="event">Event</option>
            </select>
          </label>
        </div>

        <label className="dash-modal__label">
          Cron schedule
          <input
            name="cronSchedule"
            defaultValue={agent.cronSchedule ?? ''}
            className="dash-modal__input"
            placeholder="0 8 * * 1  (every Monday 8 AM)"
          />
        </label>

        <div className="dash-modal__footer">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
