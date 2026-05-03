-- PRISM CMS — Postgres initialization
-- Runs once when the Docker container is first created.
-- Enables the extensions required by PRISM (and future AI features).

-- pgvector: semantic / similarity search (Phase 3 embeddings)
CREATE EXTENSION IF NOT EXISTS vector;

-- UUID generation helpers (used by Payload internally)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Trigram full-text search (tags, title search)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
