export interface AgentCardProps {
  name: string;
  model: string;
  input: string;
  output: string;
  role: string;
  trigger?: string;
}

export function AgentCard({ name, model, input, output, role, trigger }: AgentCardProps) {
  return (
    <div className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[18px] font-extrabold -tracking-[0.02em] text-text-1">{name}</h3>
        <span className="text-[10px] font-mono font-bold text-indigo px-2 py-1 rounded bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          {model}
        </span>
      </div>
      {trigger && (
        <div className="mb-3 text-[11px] text-text-3">
          <span className="font-bold text-status-amber uppercase tracking-wider">Trigger: </span>{trigger}
        </div>
      )}
      <div className="space-y-3 text-[13px]">
        <div>
          <span className="text-[9px] uppercase tracking-widest text-text-3 font-bold block mb-1">Input</span>
          <div className="font-mono text-text-2 bg-surface-2 px-3 py-1.5 rounded border border-[var(--pulse-border)]">{input}</div>
        </div>
        <div>
          <span className="text-[9px] uppercase tracking-widest text-text-3 font-bold block mb-1">Output</span>
          <div className="font-mono text-indigo bg-surface-2 px-3 py-1.5 rounded border border-[var(--pulse-border)]">{output}</div>
        </div>
        <div>
          <span className="text-[9px] uppercase tracking-widest text-text-3 font-bold block mb-1">Role</span>
          <p className="text-text-2 leading-relaxed">{role}</p>
        </div>
      </div>
    </div>
  );
}
