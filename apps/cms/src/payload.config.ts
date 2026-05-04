import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { Authors } from './collections/Authors';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: 'authors',
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: '— PRISM' },
  },
  collections: [Authors],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    push: process.env.NODE_ENV === 'development',
  }),
  sharp,
  graphQL: {
    schemaOutputFile: path.resolve(dirname, '../generated-schema.graphql'),
  },
  plugins: [],
});
