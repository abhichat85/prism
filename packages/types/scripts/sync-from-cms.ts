#!/usr/bin/env tsx
/**
 * Sync types from apps/cms/src/payload-types.ts → packages/types/src/index.ts.
 *
 * Run: pnpm --filter @prism/types sync
 *
 * 1. Reads the Payload-generated payload-types.ts (output of `payload generate:types`)
 * 2. Strips internal-only types and Payload runtime imports
 * 3. Writes packages/types/src/index.ts with a regen header
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SOURCE = resolve(__dirname, '../../../apps/cms/src/payload-types.ts');
const DEST = resolve(__dirname, '../src/index.ts');

const HEADER = `/**
 * @prism/types — Auto-generated. DO NOT EDIT.
 *
 * Regenerate from packages/types: pnpm sync
 * Source: apps/cms/src/payload-types.ts
 */
`;

function sync() {
  const source = readFileSync(SOURCE, 'utf8');

  // The `declare module 'payload'` block is always the last thing in the file
  // — strip everything from there to the end. Non-greedy matching breaks on
  // the inner `{}` of `interface GeneratedTypes extends Config {}`.
  const cleaned = source
    .replace(/import \{[^}]+\} from 'payload';?\n/g, '')
    .replace(/\n*declare module 'payload'[\s\S]*$/, '');

  writeFileSync(DEST, `${HEADER}\n${cleaned.trim()}\n`, 'utf8');
  console.log(`✓ Synced types to ${DEST}`);
}

sync();
