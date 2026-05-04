import type { TextField } from 'payload';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PATH_SLUG_REGEX = /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/;

export function slugField(options?: { pathStyle?: boolean }): TextField {
  const regex = options?.pathStyle ? PATH_SLUG_REGEX : SLUG_REGEX;
  const hint = options?.pathStyle
    ? 'Lowercase letters, numbers, hyphens, and forward slashes only (e.g. "pricing/enterprise")'
    : 'Lowercase letters, numbers, and hyphens only (e.g. "hello-world")';

  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: { description: hint },
    validate: (value: string | null | undefined) => {
      if (!value) return 'Slug is required';
      if (!regex.test(value)) return hint;
      return true;
    },
  };
}
