# PRISM

Multi-tenant AI-native content operating system. Powers blog and content
operations across Einstein Labs, Praxiom AI, Polaris, and a personal blog
from a single Payload v3 CMS with a multi-agent AI pipeline.

## Status

🚧 **Phase 1 — Foundation** (in progress)

See [docs/](./docs) for architecture and roadmap.

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker Desktop (for local Postgres)

### Local Development

```bash
# 1. Start Postgres (pgvector/pg16 — port 5433, avoids conflicts)
docker compose -f infra/docker/docker-compose.yml up -d

# 2. Copy env template and fill in values
cp .env.example .env.local
# Edit .env.local — generate PAYLOAD_SECRET with: openssl rand -base64 32

# 3. Install dependencies
pnpm install

# 4. Run dev server
pnpm dev
```

### Database

| Environment | Provider | Connection |
|-------------|----------|------------|
| Local dev   | Docker Compose (pgvector/pg16) | `postgresql://prism:prism@localhost:5433/prism` |
| Production  | [Neon free tier](https://neon.tech) | See `.env.example` |

> **pgvector, uuid-ossp, and pg_trgm** are auto-enabled via `infra/docker/init.sql` on first container start.

### Docker Compose commands

```bash
# Start
docker compose -f infra/docker/docker-compose.yml up -d

# Stop (keep data)
docker compose -f infra/docker/docker-compose.yml stop

# Destroy (wipes data volume)
docker compose -f infra/docker/docker-compose.yml down -v
```

## License

MIT © Abhishek Chatterjee
