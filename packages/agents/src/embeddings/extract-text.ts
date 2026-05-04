type LexicalNode = {
  type?: string;
  text?: string;
  children?: LexicalNode[];
  fields?: { blockType?: string; code?: string; content?: LexicalNode };
};

type LexicalState =
  | {
      root?: { children?: LexicalNode[] | null } | null;
    }
  | null
  | undefined;

const SKIPPED_TYPES = new Set(['upload', 'horizontalrule', 'block-image']);

function nodeText(node: LexicalNode): string {
  if (!node || typeof node !== 'object') return '';
  if (SKIPPED_TYPES.has(node.type ?? '')) return '';

  // Custom Block: code or callout
  if (node.type === 'block' && node.fields) {
    if (node.fields.blockType === 'code' && typeof node.fields.code === 'string') {
      return node.fields.code;
    }
    // Callout has nested rich-text content
    if (node.fields.content) {
      return extractTextFromLexical({ root: { children: [node.fields.content as LexicalNode] } });
    }
  }

  // Plain text node
  if (node.type === 'text' && typeof node.text === 'string') {
    return node.text;
  }

  // Containers — recurse children
  if (Array.isArray(node.children)) {
    const parts = node.children.map(nodeText).filter((s) => s.length > 0);
    if (node.type === 'list') return parts.join('\n');
    return parts.join('');
  }

  return '';
}

export function extractTextFromLexical(state: LexicalState): string {
  if (!state || typeof state !== 'object') return '';
  const children = state.root?.children;
  if (!Array.isArray(children)) return '';

  const blocks: string[] = [];
  for (const child of children) {
    const text = nodeText(child);
    if (text.length > 0) blocks.push(text);
  }
  return blocks.join('\n\n');
}
