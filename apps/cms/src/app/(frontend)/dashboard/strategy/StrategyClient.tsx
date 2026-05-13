'use client';

import { useState, useTransition } from 'react';
import {
  addPillarAction,
  removePillarAction,
  updatePillarsAction,
  addVoiceTraitAction,
  removeVoiceTraitAction,
  createStrategyAction,
} from './actions';

type Pillar = { name: string; weight: number; description?: string };

export function PillarsEditor({
  strategyId,
  pillars: initialPillars,
}: {
  strategyId: number;
  pillars: Pillar[];
}) {
  const [isPending, startTransition] = useTransition();
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editWeight, setEditWeight] = useState(25);
  const [newName, setNewName] = useState('');
  const [newWeight, setNewWeight] = useState(25);

  const startEdit = (i: number) => {
    const pillar = initialPillars[i];
    if (!pillar) return;
    setEditIdx(i);
    setEditName(pillar.name);
    setEditWeight(pillar.weight);
  };

  const saveEdit = () => {
    if (editIdx === null) return;
    const updated = initialPillars.map((p, i) =>
      i === editIdx ? { ...p, name: editName, weight: editWeight } : p,
    );
    startTransition(() => updatePillarsAction(strategyId, updated));
    setEditIdx(null);
  };

  const remove = (i: number) => {
    startTransition(() => removePillarAction(strategyId, i));
  };

  const addPillar = () => {
    if (!newName.trim()) return;
    startTransition(() =>
      addPillarAction(strategyId, { name: newName.trim(), weight: newWeight }),
    );
    setNewName('');
    setNewWeight(25);
  };

  return (
    <div>
      {initialPillars.length === 0 ? (
        <p className="dash-editor__text dash-editor__text--muted">
          No pillars set yet. Add one to start guiding your content mix.
        </p>
      ) : (
        initialPillars.map((p, i) => (
          <div key={i} className="dash-pillar" style={{ position: 'relative' }}>
            {editIdx === i ? (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                <input
                  className="dash-modal__input"
                  style={{ flex: 1, padding: '4px 8px', fontSize: 13 }}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                />
                <input
                  className="dash-modal__input"
                  style={{ width: 60, padding: '4px 8px', fontSize: 13, textAlign: 'center' }}
                  type="number"
                  min={0}
                  max={100}
                  value={editWeight}
                  onChange={(e) => setEditWeight(Number(e.target.value))}
                />
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>%</span>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={saveEdit}
                  disabled={isPending}
                >
                  Save
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setEditIdx(null)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <div className="dash-pillar__bar" />
                <div
                  className="dash-pillar__name"
                  onClick={() => startEdit(i)}
                  style={{ cursor: 'pointer' }}
                  title="Click to edit"
                >
                  {p.name}
                </div>
                <div className="dash-pillar__pct">{p.weight}%</div>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={isPending}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-4)',
                    cursor: 'pointer',
                    fontSize: 12,
                    padding: '0 4px',
                    marginLeft: 8,
                  }}
                  title="Remove pillar"
                >
                  ✕
                </button>
              </>
            )}
          </div>
        ))
      )}
      <div
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          marginTop: 12,
          paddingTop: 12,
          borderTop: '1px solid var(--surface-3)',
        }}
      >
        <input
          className="dash-modal__input"
          style={{ flex: 1, padding: '4px 8px', fontSize: 12 }}
          placeholder="New pillar name..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addPillar()}
        />
        <input
          className="dash-modal__input"
          style={{ width: 50, padding: '4px 8px', fontSize: 12, textAlign: 'center' }}
          type="number"
          min={0}
          max={100}
          value={newWeight}
          onChange={(e) => setNewWeight(Number(e.target.value))}
        />
        <span style={{ fontSize: 11, color: 'var(--text-4)' }}>%</span>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={addPillar}
          disabled={isPending || !newName.trim()}
        >
          {isPending ? '...' : '+ Add'}
        </button>
      </div>
    </div>
  );
}

export function VoiceTraitEditor({
  strategyId,
  traits: initialTraits,
}: {
  strategyId: number;
  traits: Array<{ trait: string }>;
}) {
  const [isPending, startTransition] = useTransition();
  const [newTrait, setNewTrait] = useState('');

  const add = () => {
    if (!newTrait.trim()) return;
    startTransition(() => addVoiceTraitAction(strategyId, newTrait.trim()));
    setNewTrait('');
  };

  const remove = (i: number) => {
    startTransition(() => removeVoiceTraitAction(strategyId, i));
  };

  return (
    <div>
      {initialTraits.length === 0 ? (
        <p className="dash-editor__text dash-editor__text--muted">
          No voice traits set yet. Define a few words that shape every brief.
        </p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {initialTraits.map((t, i) => (
            <span
              key={i}
              className="dash-trait"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {t.trait}
              <button
                type="button"
                onClick={() => remove(i)}
                disabled={isPending}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-4)',
                  cursor: 'pointer',
                  fontSize: 10,
                  padding: 0,
                  lineHeight: 1,
                }}
                title="Remove trait"
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <input
          className="dash-modal__input"
          style={{ flex: 1, padding: '4px 8px', fontSize: 12 }}
          placeholder="Add trait (press Enter)..."
          value={newTrait}
          onChange={(e) => setNewTrait(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={add}
          disabled={isPending || !newTrait.trim()}
        >
          + Add
        </button>
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-4)', marginTop: 14, lineHeight: 1.5 }}>
        Agents reference this when generating briefs. Edit to retune the whole pipeline.
      </p>
    </div>
  );
}

export function CreateStrategyButton() {
  const [isPending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="btn btn--primary"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await createStrategyAction({});
        })
      }
    >
      {isPending ? 'Creating…' : 'Initialize strategy'}
    </button>
  );
}
