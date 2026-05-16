'use client';

import { useState, useTransition } from 'react';
import { updateAgentConfigAction } from './actions';

type ProviderName = 'anthropic' | 'openai' | 'ollama' | 'google' | 'mistral';

type AgentOverride = {
  provider: ProviderName | string;
  model: string;
  baseURL?: string;
};

type AgentDefault = {
  provider: string;
  model: string;
};

const PROVIDER_OPTIONS: { value: ProviderName; label: string }[] = [
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'google', label: 'Google' },
  { value: 'mistral', label: 'Mistral' },
  { value: 'ollama', label: 'Ollama' },
];

export function AgentConfigEditor({
  currentConfig,
  agentNames,
  defaults,
}: {
  currentConfig: Record<string, AgentOverride>;
  agentNames: string[];
  defaults: Record<string, AgentDefault>;
}) {
  const [isPending, startTransition] = useTransition();
  const [editingAgent, setEditingAgent] = useState<string | null>(null);
  const [draft, setDraft] = useState<AgentOverride>({ provider: 'anthropic', model: '' });
  const [localConfig, setLocalConfig] = useState<Record<string, AgentOverride>>(currentConfig);
  const [saved, setSaved] = useState(false);

  const startEdit = (agent: string) => {
    const existing = localConfig[agent];
    if (existing) {
      setDraft({ ...existing });
    } else {
      const def = defaults[agent];
      setDraft({
        provider: def?.provider ?? 'anthropic',
        model: def?.model ?? '',
        baseURL: '',
      });
    }
    setEditingAgent(agent);
    setSaved(false);
  };

  const cancelEdit = () => {
    setEditingAgent(null);
    setDraft({ provider: 'anthropic', model: '' });
  };

  const saveAgent = () => {
    if (!editingAgent || !draft.model.trim()) return;
    const next = { ...localConfig };
    const clean: AgentOverride = {
      provider: draft.provider,
      model: draft.model.trim(),
    };
    if (draft.baseURL?.trim()) {
      clean.baseURL = draft.baseURL.trim();
    }
    next[editingAgent] = clean;
    setLocalConfig(next);
    setEditingAgent(null);

    startTransition(async () => {
      await updateAgentConfigAction(next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  const resetAgent = (agent: string) => {
    const next = { ...localConfig };
    delete next[agent];
    setLocalConfig(next);

    startTransition(async () => {
      await updateAgentConfigAction(next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <div>
      <div className="dash-integration-list">
        {agentNames.map((agent) => {
          const override = localConfig[agent];
          const def = defaults[agent];
          const isEditing = editingAgent === agent;
          const display = override
            ? `${override.provider} / ${override.model}`
            : def
              ? `${def.provider} / ${def.model}`
              : 'Unknown';

          return (
            <div key={agent}>
              <div className="dash-integration-row">
                <span
                  className="dash-integration-row__icon"
                  aria-hidden
                  style={{ fontSize: 14 }}
                >
                  &#129302;
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--text-1)',
                    }}
                  >
                    {agent}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-4)',
                      fontFamily: 'var(--font-mono)',
                      marginTop: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {display}
                  </div>
                </div>
                <span
                  className={`pill ${override ? 'pill--approved' : 'pill--draft'}`}
                  style={{ fontSize: 9 }}
                >
                  {override ? 'custom' : 'default'}
                </span>
                {!isEditing && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      style={{ fontSize: 10, padding: '4px 8px' }}
                      onClick={() => startEdit(agent)}
                    >
                      Edit
                    </button>
                    {override && (
                      <button
                        type="button"
                        className="btn btn--ghost"
                        style={{ fontSize: 10, padding: '4px 8px', color: 'var(--text-4)' }}
                        onClick={() => resetAgent(agent)}
                        disabled={isPending}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                )}
              </div>

              {isEditing && (
                <div
                  style={{
                    padding: 16,
                    background: 'var(--surface-1)',
                    borderRadius: 'var(--radius-lg)',
                    margin: '4px 0 8px',
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <label className="dash-modal__label" style={{ flex: '1 1 140px' }}>
                      Provider
                      <select
                        className="dash-modal__select"
                        value={draft.provider}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, provider: e.target.value }))
                        }
                      >
                        {PROVIDER_OPTIONS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="dash-modal__label" style={{ flex: '2 1 200px' }}>
                      Model
                      <input
                        className="dash-modal__input"
                        placeholder="e.g. claude-sonnet-4-6"
                        value={draft.model}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, model: e.target.value }))
                        }
                      />
                    </label>
                    <label className="dash-modal__label" style={{ flex: '2 1 200px' }}>
                      Base URL (optional)
                      <input
                        className="dash-modal__input"
                        placeholder="e.g. http://localhost:11434"
                        value={draft.baseURL ?? ''}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, baseURL: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      gap: 8,
                      justifyContent: 'flex-end',
                      marginTop: 12,
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={cancelEdit}
                      disabled={isPending}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={saveAgent}
                      disabled={isPending || !draft.model.trim()}
                    >
                      {isPending ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {saved && (
        <div
          style={{
            marginTop: 12,
            fontSize: 11,
            color: 'var(--success, #22c55e)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span aria-hidden>&#10003;</span> Agent configuration saved.
        </div>
      )}

      <p
        className="dash-editor__text dash-editor__text--muted"
        style={{ marginTop: 16, fontSize: 11 }}
      >
        Custom overrides replace the default model for the specified agent.
        Reset an agent to revert to the system default. API keys for providers
        should be set via environment variables on the server.
      </p>
    </div>
  );
}
