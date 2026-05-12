import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import {
  AgentJobs,
  Agents,
  AuditEvents,
  Authors,
  CaseStudies,
  ContentBriefs,
  ContentPerformance,
  Distributions,
  DocsCollection,
  Media,
  Newsletters,
  Pages,
  Posts,
  Snippets,
  Strategy,
  Subscribers,
  Tags,
  Tenants,
  WebhookDeliveries,
  Webhooks,
} from '@prism/collections';
import { buildConfig } from 'payload';
import sharp from 'sharp';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// Required env vars — fail fast at boot rather than silently misbehaving later.
const PAYLOAD_SECRET = process.env.PAYLOAD_SECRET;
const DATABASE_URI = process.env.DATABASE_URI;
if (!PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET is required (generate with: openssl rand -base64 32)');
}
if (!DATABASE_URI) {
  throw new Error('DATABASE_URI is required (see .env.example)');
}

type AuthorUser = { role?: 'admin' | 'editor' | 'author' | 'viewer' };
const isAdmin = (user: unknown): boolean =>
  Boolean(user && (user as AuthorUser).role === 'admin');

export default buildConfig({
  admin: {
    user: 'authors',
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: '— PRISM' },
    components: {
      graphics: {
        Logo: '/components/admin/PrismLogo',
        Icon: '/components/admin/PrismLogo',
      },
      actions: ['/components/admin/BackToDashboard'],
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [
    Tenants,
    Authors,
    Tags,
    Media,
    Posts,
    Newsletters,
    CaseStudies,
    DocsCollection,
    Snippets,
    Pages,
    ContentBriefs,
    AgentJobs,
    ContentPerformance,
    // Phase 4: Operations & Security
    Subscribers,
    Distributions,
    AuditEvents,
    // Operator-shell collections
    Strategy,
    Agents,
    // Webhooks + delivery log
    Webhooks,
    WebhookDeliveries,
  ],
  editor: lexicalEditor(),
  secret: PAYLOAD_SECRET,
  cookiePrefix: 'prism',
  csrf: ['http://localhost:3000', 'https://cms.prism.dev'].filter(Boolean) as string[],
  cors: {
    // Phase 1: accept all origins; API key auth gates writes via middleware.
    // Phase 2 will enforce per-tenant origin allowlist via a request hook.
    origins: '*',
    headers: ['x-prism-api-key', 'x-prism-tenant'],
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: DATABASE_URI,
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    push: process.env.NODE_ENV === 'development',
  }),
  sharp,
  graphQL: {
    schemaOutputFile: path.resolve(dirname, '../generated-schema.graphql'),
  },
  onInit: async (payload) => {
    if (process.env.AGENT_WORKER_MODE === 'daemon') {
      try {
        const { startWorker } = await import('@prism/agents');
        await startWorker(payload);
        payload.logger?.info?.('Phase 3 agent worker started in daemon mode');
      } catch (err) {
        payload.logger?.warn?.({
          err,
          msg: 'Failed to start Phase 3 agent worker (non-fatal)',
        });
      }
    }
  },
  plugins: [
    s3Storage({
      collections: {
        media: { prefix: 'media' },
      },
      bucket: process.env.R2_BUCKET_NAME || '',
      config: {
        endpoint: process.env.R2_ENDPOINT,
        region: 'auto',
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
        forcePathStyle: true,
      },
    }),
    multiTenantPlugin({
      // Tenant-scoped collections: tenant relationship auto-injected by plugin.
      // Tenants itself is the tenant collection; Authors is global (admins span tenants).
      collections: {
        media: {},
        tags: {},
        posts: {},
        newsletters: {},
        'case-studies': {},
        docs: {},
        snippets: {},
        pages: {},
        'content-briefs': {},
        'agent-jobs': {},
        'content-performance': {},
        // Phase 4: tenant-scoped (AuditEvents is global/admin — not listed here)
        subscribers: {},
        distributions: {},
        // Operator-shell collections — tenant-scoped
        strategy: {},
        'agents-config': {},
        // Webhooks are tenant-scoped; deliveries are global/admin (linked via webhook FK).
        webhooks: {},
      },
      tenantField: {
        access: {
          read: () => true,
          update: ({ req }) => isAdmin(req.user),
        },
      },
      tenantsArrayField: {
        includeDefaultField: false,
      },
      userHasAccessToAllTenants: (user) => isAdmin(user),
    }),
  ],
});
