# Getting Started with PRISM

This is the fastest path from a fresh clone to a running admin and a tenant API key in your hands.

## 1. Prereqs

- **Node 20+** (`node --version`)
- **pnpm 9+** (`pnpm --version`)
- **Docker Desktop** (for local Postgres + pgvector)

## 2. Clone & install

```bash
git clone https://github.com/abhichat85/prism.git
cd prism
pnpm install
```

## 3. Local Postgres

```bash
docker compose -f infra/docker/docker-compose.yml up -d
# Verify
docker exec docker-postgres-1 psql -U prism -d prism -c "\dx"
```

Expected: `vector`, `uuid-ossp`, `pg_trgm` extensions installed.

## 4. Env vars

```bash
cp .env.example .env.local
SECRET=$(openssl rand -base64 32)
sed -i '' "s|replace_me_with_openssl_rand_base64_32|${SECRET}|" .env.local
```

Defaults assume Docker Postgres on port 5433. If you have a native Postgres on 5432, the Docker container lives on 5433 to avoid conflicts.

## 5. Boot the CMS

```bash
cd apps/cms
pnpm dev
```

First boot syncs the schema (~5 seconds for the initial push), then opens at:

- **Frontend:** http://localhost:3000/
- **Admin:**    http://localhost:3000/admin
- **REST:**     http://localhost:3000/api
- **GraphQL:**  http://localhost:3000/api/graphql
- **GraphQL Playground:** http://localhost:3000/api/graphql-playground

## 6. First admin user

Create a user via the admin signup form, then promote to `admin` role:

```bash
docker exec docker-postgres-1 psql -U prism -d prism \
  -c "update authors set role = 'admin' where email = '<your-email>';"
```

Refresh the admin — you should now see Tenants, Authors, Tags, Media in the sidebar.

## 7. Create a tenant

In the admin → Tenants → Create:

- **Name:** Einstein Labs
- **Slug:** einstein-labs
- **Domain:** einsteinlabs.ai
- **autoPublishPolicy:** review_required

After save, the tenant gets auto-generated `apiKey` (`prk_...`) and `agentApiKey` (`prag_...`). Copy them.

## 8. Test the API

```bash
# REST — list tenants
curl -H "x-prism-api-key: prk_your_key" \
  "http://localhost:3000/api/tenants?limit=5" | jq

# GraphQL
curl -X POST \
  -H "Content-Type: application/json" \
  -H "x-prism-api-key: prk_your_key" \
  -d '{"query":"{ Tenants(limit: 5) { docs { name slug } totalDocs } }"}' \
  http://localhost:3000/api/graphql | jq
```

## 9. Use the SDK

From a consumer site:

```bash
pnpm add @prism/core
```

```ts
import { createPrismClient } from '@prism/core';

const prism = createPrismClient({
  baseUrl: 'http://localhost:3000',
  apiKey: 'prk_your_key',
});

const { docs } = await prism.tenants.list({ limit: 5 });
```

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `pnpm install` fails with peer-dep warnings | They're advisory; install completes. Use `pnpm install --no-strict-peer-dependencies` if needed. |
| Admin page shows "Cannot find module 'importMap.js'" | Run `cd apps/cms && pnpm generate:importmap` |
| Postgres connection refused | `docker compose -f infra/docker/docker-compose.yml up -d` |
| GraphQL endpoint returns 500 | Check `.npmrc` has `shamefully-hoist=true` and reinstall. Payload + Next requires a single graphql module instance. |
| Build fails on `/api/graphql-playground` | Ensure `.env.local` is sourced or symlinked into `apps/cms/.env.local` |
