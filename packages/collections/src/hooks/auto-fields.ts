import type { CollectionBeforeChangeHook } from 'payload';

const WORDS_PER_MINUTE = 238;

/**
 * Recursively extract text from a Lexical editor state.
 */
function extractText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const n = node as Record<string, unknown>;

  if (n.type === 'text' && typeof n.text === 'string') {
    return n.text;
  }

  if (Array.isArray(n.children)) {
    return n.children.map(extractText).join(' ');
  }

  if (n.root && typeof n.root === 'object') {
    return extractText(n.root);
  }

  return '';
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Auto-computes fields on content collections:
 * - `publishedAt`: set on first publish (when `_status` transitions to `published`)
 * - `readingTime`: word count / 238, rounded up (only if `body` field exists)
 * - `excerpt`: first 160 chars of body text if excerpt is empty
 */
export function createAutoFields(): CollectionBeforeChangeHook {
  return async ({ data, originalDoc }) => {
    // Auto-set publishedAt on first publish
    if (
      data._status === 'published' &&
      !data.publishedAt &&
      !originalDoc?.publishedAt
    ) {
      data.publishedAt = new Date().toISOString();
    }

    // Auto-calculate readingTime and excerpt from body
    if (data.body) {
      const text = extractText(data.body);
      const words = countWords(text);
      data.readingTime = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

      // Auto-generate excerpt from body text if empty
      if (!data.excerpt && text.trim()) {
        data.excerpt = text.trim().slice(0, 160);
      }
    }

    return data;
  };
}
