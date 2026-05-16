'use client';

import { useState, useTransition, type KeyboardEvent } from 'react';
import { saveBriefAction } from './actions';

type BriefDetailClientProps = {
  id: number;
  title: string;
  topic: string;
  targetAudience: string;
  keyPoints: string;
  keywords: Array<{ keyword: string }>;
  isAgentSuggested: boolean;
  targetCollection: string;
  tone: string;
  outline: unknown | null;
  performanceContext: unknown | null;
};

export function BriefDetailClient({
  id,
  title: initialTitle,
  topic: initialTopic,
  targetAudience: initialAudience,
  keyPoints: initialKeyPoints,
  keywords: initialKeywords,
  isAgentSuggested,
  targetCollection: initialTargetCol,
  tone: initialTone,
  outline,
  performanceContext,
}: BriefDetailClientProps) {
  const [title, setTitle] = useState(initialTitle);
  const [topic, setTopic] = useState(initialTopic);
  const [targetAudience, setTargetAudience] = useState(initialAudience);
  const [keyPoints, setKeyPoints] = useState(initialKeyPoints);
  const [keywords, setKeywords] = useState(initialKeywords);
  const [keywordInput, setKeywordInput] = useState('');
  const [tone, setTone] = useState(initialTone);
  const [targetCol, setTargetCol] = useState(initialTargetCol);
  const [isPending, startTransition] = useTransition();

  const removeKeyword = (index: number) => {
    setKeywords((prev) => prev.filter((_, i) => i !== index));
  };

  const addKeyword = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const value = keywordInput.trim();
    if (!value) return;
    if (keywords.some((k) => k.keyword.toLowerCase() === value.toLowerCase())) {
      setKeywordInput('');
      return;
    }
    setKeywords((prev) => [...prev, { keyword: value }]);
    setKeywordInput('');
  };

  const handleSave = () => {
    startTransition(async () => {
      await saveBriefAction(id, {
        title,
        topic,
        targetAudience,
        keyPoints,
        keywords,
        tone,
        targetCollection: targetCol,
      });
    });
  };

  return (
    <>
      {isAgentSuggested && (
        <div className="ai-banner">
          <span className="ai-banner__dot pulse-dot" aria-hidden />
          <span className="ai-banner__text">
            <strong>Brief writer agent</strong> · Suggested based on your
            strategy. Review the brief, edit if needed, then approve to promote
            it to a draft in <code>{targetCol}</code>.
          </span>
        </div>
      )}

      <input
        type="text"
        className="dash-editor__title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Untitled brief"
        style={{
          border: 'none',
          background: 'transparent',
          width: '100%',
          outline: 'none',
          font: 'inherit',
          padding: 0,
        }}
      />

      <div className="dash-editor__subtitle">
        Brief detail · review before approval
      </div>

      <section className="dash-editor__section">
        <div className="card-section-label">Topic</div>
        <textarea
          className="dash-modal__textarea"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Describe the topic..."
          rows={3}
        />
      </section>

      <section className="dash-editor__section">
        <div className="card-section-label">Target audience</div>
        <input
          type="text"
          className="dash-modal__input"
          value={targetAudience}
          onChange={(e) => setTargetAudience(e.target.value)}
          placeholder="Who is this for?"
        />
      </section>

      <section className="dash-editor__section">
        <div className="card-section-label">Key points</div>
        <textarea
          className="dash-modal__textarea"
          value={keyPoints}
          onChange={(e) => setKeyPoints(e.target.value)}
          placeholder="Key points (one per line)..."
          rows={4}
          style={{ whiteSpace: 'pre-line' }}
        />
      </section>

      <section className="dash-editor__section">
        <div className="card-section-label">Keywords</div>
        <div className="dash-keywords">
          {keywords.map((k, i) => (
            <span key={i} className="dash-keyword">
              {k.keyword}
              <button
                type="button"
                onClick={() => removeKeyword(i)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  marginLeft: 4,
                  padding: 0,
                  font: 'inherit',
                  color: 'inherit',
                  opacity: 0.6,
                }}
                aria-label={`Remove keyword ${k.keyword}`}
              >
                &#x2715;
              </button>
            </span>
          ))}
        </div>
        <input
          type="text"
          className="dash-modal__input"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          onKeyDown={addKeyword}
          placeholder="Add keyword and press Enter"
          style={{ marginTop: 8 }}
        />
      </section>

      <section className="dash-editor__section">
        <div className="card-section-label">Tone</div>
        <select
          className="dash-modal__input"
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          style={{ width: '100%', padding: '8px 12px' }}
        >
          <option value="professional">Professional</option>
          <option value="conversational">Conversational</option>
          <option value="technical">Technical</option>
          <option value="storytelling">Storytelling</option>
        </select>
      </section>

      <section className="dash-editor__section">
        <div className="card-section-label">Target collection</div>
        <select
          className="dash-modal__input"
          value={targetCol}
          onChange={(e) => setTargetCol(e.target.value)}
          style={{ width: '100%', padding: '8px 12px' }}
        >
          <option value="posts">Posts</option>
          <option value="newsletters">Newsletters</option>
          <option value="case-studies">Case Studies</option>
          <option value="docs">Docs</option>
        </select>
      </section>

      {outline && (
        <section className="dash-editor__section">
          <div className="card-section-label">Outline</div>
          <div style={{
            background: 'var(--surface-1)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            fontSize: 12,
            color: 'var(--text-3)',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
          }}>
            {typeof outline === 'string' ? outline : JSON.stringify(outline, null, 2)}
          </div>
          <a
            href={`/admin/collections/content-briefs/${id}`}
            style={{ fontSize: 11, color: 'var(--accent-glow)', marginTop: 6, display: 'inline-block' }}
            target="_blank"
            rel="noopener"
          >
            Edit outline in Admin →
          </a>
        </section>
      )}

      {performanceContext && (
        <section className="dash-editor__section">
          <div className="card-section-label">Strategy context</div>
          <div style={{
            background: 'var(--surface-1)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            fontSize: 11,
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-3)',
            lineHeight: 1.5,
            maxHeight: 200,
            overflow: 'auto',
          }}>
            {JSON.stringify(performanceContext, null, 2)}
          </div>
        </section>
      )}

      <div style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={handleSave}
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending ? 'Saving...' : 'Save draft'}
        </button>
      </div>
    </>
  );
}
