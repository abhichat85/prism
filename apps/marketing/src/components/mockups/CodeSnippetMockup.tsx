import { WindowFrame } from './WindowFrame';

export interface CodeSnippetMockupProps {
  title: string;
  code: string;
  language?: string;
}

const TOKEN_RULES: Array<{ pattern: RegExp; cls: string }> = [
  { pattern: /\b(import|from|const|let|var|function|return|await|async|export|new|if|else|for|of|in|class)\b/g, cls: 'text-[#c084fc]' },
  { pattern: /\b(true|false|null|undefined)\b/g, cls: 'text-status-amber' },
  { pattern: /'[^']*'|"[^"]*"|`[^`]*`/g, cls: 'text-status-green' },
  { pattern: /\/\/.*$/gm, cls: 'text-text-3 italic' },
  { pattern: /\b\d+\b/g, cls: 'text-status-amber' },
];

function highlight(line: string): React.ReactNode {
  type Token = { text: string; cls?: string };
  const tokens: Token[] = [{ text: line }];
  for (const rule of TOKEN_RULES) {
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (!t || t.cls) continue;
      const parts: Token[] = [];
      let last = 0;
      const re = new RegExp(rule.pattern.source, rule.pattern.flags);
      let m: RegExpExecArray | null;
      while ((m = re.exec(t.text)) !== null) {
        if (m.index > last) parts.push({ text: t.text.slice(last, m.index) });
        parts.push({ text: m[0], cls: rule.cls });
        last = m.index + m[0].length;
        if (m[0].length === 0) re.lastIndex++;
      }
      if (last < t.text.length) parts.push({ text: t.text.slice(last) });
      if (parts.length) {
        tokens.splice(i, 1, ...parts);
        i += parts.length - 1;
      }
    }
  }
  return tokens.map((t, i) =>
    t.cls ? <span key={i} className={t.cls}>{t.text}</span> : <span key={i}>{t.text}</span>
  );
}

export function CodeSnippetMockup({ title, code, language = 'ts' }: CodeSnippetMockupProps) {
  const lines = code.split('\n');
  return (
    <WindowFrame title={title}>
      <div className="p-4 font-mono text-[12px] leading-[1.6] bg-[#0a0a12] overflow-x-auto">
        <div className="flex">
          <div className="text-text-3 select-none pr-4 text-right tabular-nums">
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <pre className="text-text-1 flex-1">
            {lines.map((line, i) => (
              <div key={i} aria-label={line}>
                <span aria-hidden="true">{highlight(line) || ' '}</span>
                <span className="sr-only">{line}</span>
              </div>
            ))}
          </pre>
        </div>
        <div className="mt-3 pt-2 border-t border-[var(--pulse-border)] text-[9px] uppercase tracking-widest text-text-3">
          {language}
        </div>
      </div>
    </WindowFrame>
  );
}
