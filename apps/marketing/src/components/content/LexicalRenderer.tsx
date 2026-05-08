import { Fragment, type ReactNode } from 'react';

// Lexical text format bitmask constants
const FMT = { BOLD: 1, ITALIC: 2, STRIKETHROUGH: 4, UNDERLINE: 8, CODE: 16, SUBSCRIPT: 32, SUPERSCRIPT: 64 };

interface LexicalNode {
  type?: string;
  [key: string]: unknown;
}

export interface LexicalBody {
  root?: { children?: LexicalNode[] };
  [key: string]: unknown;
}

export interface LexicalRendererProps {
  body: LexicalBody | null | undefined;
  className?: string;
}

export function LexicalRenderer({ body, className }: LexicalRendererProps) {
  const root = body?.root;
  if (!root || !Array.isArray(root.children) || root.children.length === 0) return null;
  return (
    <div className={className ?? 'prose prose-invert max-w-none text-[16px] text-text-2 leading-[1.75]'}>
      {root.children.map((node, i) => renderNode(node, i))}
    </div>
  );
}

function renderNode(node: LexicalNode, key: number): ReactNode {
  switch (node.type) {
    case 'paragraph':
      return <p key={key} className="mb-5">{renderChildren(node)}</p>;
    case 'heading': {
      const tag = (node.tag as string) ?? 'h2';
      const cls = headingClass(tag);
      const Tag = tag as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      return <Tag key={key} className={cls}>{renderChildren(node)}</Tag>;
    }
    case 'list': {
      const ordered = (node.listType as string) === 'number';
      const Tag = ordered ? 'ol' : 'ul';
      const cls = ordered
        ? 'list-decimal pl-6 mb-5 space-y-1.5 marker:text-text-3'
        : 'list-disc pl-6 mb-5 space-y-1.5 marker:text-text-3';
      return <Tag key={key} className={cls}>{renderChildren(node)}</Tag>;
    }
    case 'listitem':
      return <li key={key}>{renderChildren(node)}</li>;
    case 'link': {
      const url = (node.url as string) ?? '#';
      const isExternal = /^https?:\/\//.test(url);
      return (
        <a
          key={key}
          href={url}
          className="text-indigo underline underline-offset-2 hover:text-indigo-hover"
          {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : { rel: 'noopener' })}
        >
          {renderChildren(node)}
        </a>
      );
    }
    case 'quote':
      return (
        <blockquote
          key={key}
          className="border-l-2 border-[var(--pulse-indigo-border)] pl-5 py-1 mb-5 text-text-2 italic"
        >
          {renderChildren(node)}
        </blockquote>
      );
    case 'code':
      return (
        <pre
          key={key}
          className="mb-5 bg-surface-1 border border-[var(--pulse-border)] rounded-md p-4 overflow-x-auto text-[13px] text-text-1 font-mono leading-[1.6]"
        >
          <code>{plainText(node)}</code>
        </pre>
      );
    case 'horizontalrule':
      return <hr key={key} className="my-8 border-t border-[var(--pulse-border)]" />;
    case 'text':
      return renderText(node, key);
    default:
      return renderChildren(node, key);
  }
}

function renderChildren(node: LexicalNode, key?: number): ReactNode {
  const children = node.children as LexicalNode[] | undefined;
  if (!Array.isArray(children)) return null;
  const inner = children.map((c, i) => renderNode(c, i));
  // When a key is provided (default case in renderNode), wrap in a keyed Fragment
  // so React can reconcile unknown node types in sibling lists.
  return key !== undefined ? <Fragment key={key}>{inner}</Fragment> : <>{inner}</>;
}

function renderText(node: LexicalNode, key: number): ReactNode {
  const text = (node.text as string) ?? '';
  const format = (node.format as number) ?? 0;
  // Plain text — no wrapper needed; React handles string children without keys.
  if (format === 0) return text;
  let el: ReactNode = text;
  if (format & FMT.CODE)
    el = <code className="px-1.5 py-0.5 bg-surface-2 rounded text-[0.92em] text-indigo font-mono">{el}</code>;
  if (format & FMT.STRIKETHROUGH) el = <s>{el}</s>;
  if (format & FMT.UNDERLINE) el = <u>{el}</u>;
  if (format & FMT.ITALIC) el = <em>{el}</em>;
  if (format & FMT.BOLD) el = <strong className="text-text-1">{el}</strong>;
  return <span key={key}>{el}</span>;
}

function plainText(node: LexicalNode): string {
  if (node.type === 'text') return (node.text as string) ?? '';
  const children = node.children as LexicalNode[] | undefined;
  if (!Array.isArray(children)) return '';
  return children.map(plainText).join('');
}

function headingClass(tag: string): string {
  switch (tag) {
    case 'h1':
      return 'text-[clamp(2rem,4vw,2.75rem)] font-extrabold -tracking-[0.03em] text-text-1 mt-12 mb-6';
    case 'h2':
      return 'text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.025em] text-text-1 mt-10 mb-4';
    case 'h3':
      return 'text-[clamp(1.25rem,2.5vw,1.5rem)] font-bold -tracking-[0.02em] text-text-1 mt-8 mb-3';
    default:
      return 'text-[1.125rem] font-bold text-text-1 mt-6 mb-2';
  }
}
