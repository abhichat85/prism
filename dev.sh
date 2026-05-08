#!/usr/bin/env bash
# =============================================================================
# PRISM — local dev launcher
#
# Starts everything you need in one shot:
#   1. Local Postgres 17 (Homebrew) — no Docker required
#   2. packages/core, packages/test, packages/types  — tsup watch
#   3. apps/cms     — Payload CMS  (auto-detects free port from 3000)
#   4. apps/marketing — Next.js site (auto-detects free port from 3001)
#
# Usage:
#   ./dev.sh          # start everything
#   ./dev.sh --clean  # drop & recreate the prism DB, then start
#   ./dev.sh --stop   # stop the Homebrew Postgres service
# =============================================================================
set -euo pipefail

# ── colours ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
BLUE='\033[0;34m'; CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

info()    { echo -e "${BLUE}${BOLD}[prism]${NC} $*"; }
success() { echo -e "${GREEN}${BOLD}[prism]${NC} $*"; }
warn()    { echo -e "${YELLOW}${BOLD}[prism]${NC} $*"; }
error()   { echo -e "${RED}${BOLD}[prism]${NC} $*" >&2; }
divider() { echo -e "${CYAN}────────────────────────────────────────────────────${NC}"; }

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ── Postgres config ───────────────────────────────────────────────────────────
# We use the Homebrew-installed Postgres 17 (already on your machine).
# It runs on port 5434 (to avoid clashing with any other pg on 5432).
PG_VERSION=17
PG_BIN="/opt/homebrew/opt/postgresql@${PG_VERSION}/bin"
PG_DATA="/opt/homebrew/var/postgresql@${PG_VERSION}"
PG_PORT=5434
PG_HOST=127.0.0.1
PG_SUPERUSER="${USER}"          # your macOS username — the brew pg superuser
PRISM_DB=prism
PRISM_USER=prism
PRISM_PASS=prism
DATABASE_URI="postgresql://${PRISM_USER}:${PRISM_PASS}@${PG_HOST}:${PG_PORT}/${PRISM_DB}"

# ── handle flags ─────────────────────────────────────────────────────────────
CLEAN=false; STOP=false
for arg in "$@"; do
  case $arg in
    --clean) CLEAN=true ;;
    --stop)  STOP=true  ;;
    --help|-h)
      echo "Usage: ./dev.sh [--clean] [--stop]"
      echo "  --clean  Drop and recreate the prism database"
      echo "  --stop   Stop the Homebrew Postgres service"
      exit 0 ;;
    *) error "Unknown flag: $arg"; exit 1 ;;
  esac
done

# ── --stop ────────────────────────────────────────────────────────────────────
if $STOP; then
  info "Stopping Postgres ${PG_VERSION}..."
  brew services stop "postgresql@${PG_VERSION}" 2>/dev/null || \
    "${PG_BIN}/pg_ctl" -D "$PG_DATA" stop -m fast 2>/dev/null || true
  success "Done. Kill any running 'pnpm dev' processes manually if needed."
  exit 0
fi

# ── port finder ───────────────────────────────────────────────────────────────
free_port() {
  local p=$1
  while lsof -iTCP:"$p" -sTCP:LISTEN -n -P &>/dev/null 2>&1; do
    p=$((p + 1))
  done
  echo "$p"
}

divider
echo -e "${BOLD}  PRISM local dev${NC}"
divider

# ── prerequisites ─────────────────────────────────────────────────────────────
check_cmd() {
  if ! command -v "$1" &>/dev/null; then
    error "Missing required tool: $1 — $2"
    exit 1
  fi
}

check_cmd node "Install Node.js 20+ → https://nodejs.org"
check_cmd pnpm "Run: npm install -g pnpm"
check_cmd brew "Install Homebrew → https://brew.sh"

if [[ ! -x "${PG_BIN}/pg_isready" ]]; then
  error "PostgreSQL ${PG_VERSION} not found at ${PG_BIN}"
  error "Install with: brew install postgresql@${PG_VERSION}"
  exit 1
fi

NODE_MAJOR=$(node -e "process.stdout.write(process.versions.node.split('.')[0])")
if (( NODE_MAJOR < 20 )); then
  error "Node.js 20+ required (found v$(node -v | tr -d v)). Use nvm: nvm install 20"
  exit 1
fi

# ── ensure Postgres is running ────────────────────────────────────────────────
pg_ready() {
  "${PG_BIN}/pg_isready" -h "$PG_HOST" -p "$PG_PORT" -U "$PG_SUPERUSER" -q 2>/dev/null
}

if ! pg_ready; then
  info "Starting PostgreSQL ${PG_VERSION}..."
  # Try brew services first; fall back to pg_ctl for environments without launchd
  if brew services start "postgresql@${PG_VERSION}" 2>/dev/null; then
    : # brew services handles it
  else
    "${PG_BIN}/pg_ctl" -D "$PG_DATA" -l "$PG_DATA/postgresql.log" start 2>/dev/null || true
  fi

  ELAPSED=0
  printf "  Waiting for Postgres"
  until pg_ready; do
    ELAPSED=$((ELAPSED + 1))
    if (( ELAPSED > 20 )); then
      echo ""
      error "Postgres did not start within 20s."
      error "Try manually: brew services start postgresql@${PG_VERSION}"
      exit 1
    fi
    printf "."
    sleep 1
  done
  echo ""
  success "PostgreSQL ${PG_VERSION} started (took ${ELAPSED}s)"
else
  success "PostgreSQL ${PG_VERSION} already running on port ${PG_PORT}"
fi

# ── psql helper (runs as superuser, no password needed for trust auth) ────────
pg() {
  "${PG_BIN}/psql" -h "$PG_HOST" -p "$PG_PORT" -U "$PG_SUPERUSER" -d postgres \
    --no-psqlrc -tAq "$@" 2>/dev/null
}

pg_db() {
  "${PG_BIN}/psql" -h "$PG_HOST" -p "$PG_PORT" -U "$PG_SUPERUSER" -d "$PRISM_DB" \
    --no-psqlrc -tAq "$@" 2>/dev/null
}

# ── --clean: drop the DB ──────────────────────────────────────────────────────
if $CLEAN; then
  warn "--clean: dropping database '${PRISM_DB}'..."
  pg -c "DROP DATABASE IF EXISTS ${PRISM_DB};" || true
fi

# ── ensure prism user exists ──────────────────────────────────────────────────
USER_EXISTS=$(pg -c "SELECT 1 FROM pg_roles WHERE rolname='${PRISM_USER}';" 2>/dev/null || true)
if [[ "$USER_EXISTS" != "1" ]]; then
  info "Creating Postgres user '${PRISM_USER}'..."
  pg -c "CREATE ROLE ${PRISM_USER} WITH LOGIN PASSWORD '${PRISM_PASS}';"
fi

# ── ensure prism database exists ──────────────────────────────────────────────
DB_EXISTS=$(pg -c "SELECT 1 FROM pg_database WHERE datname='${PRISM_DB}';" 2>/dev/null || true)
if [[ "$DB_EXISTS" != "1" ]]; then
  info "Creating database '${PRISM_DB}'..."
  pg -c "CREATE DATABASE ${PRISM_DB} OWNER ${PRISM_USER};"
  info "Enabling extensions (vector, uuid-ossp, pg_trgm)..."
  pg_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
  pg_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
  pg_db -c "CREATE EXTENSION IF NOT EXISTS pg_trgm;"
  success "Database '${PRISM_DB}' ready with all extensions"
else
  # Ensure extensions exist even on pre-existing DB
  pg_db -c "CREATE EXTENSION IF NOT EXISTS vector;" 2>/dev/null || true
  pg_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";" 2>/dev/null || true
  pg_db -c "CREATE EXTENSION IF NOT EXISTS pg_trgm;" 2>/dev/null || true
fi

success "Prerequisites OK (node v$(node -v | tr -d v), pnpm $(pnpm -v), pg$(${PG_BIN}/postgres --version | awk '{print $NF}'))"

# ── env files ─────────────────────────────────────────────────────────────────
setup_env() {
  local dest="$1" example="$2" label="$3"
  if [[ ! -f "$dest" ]] && [[ -f "$example" ]]; then
    cp "$example" "$dest"
    warn "Created $label — edit $dest to add real secrets"
  fi
}

setup_env "$REPO/.env.local"                "$REPO/.env.example"                "root .env.local"
setup_env "$REPO/apps/cms/.env.local"       "$REPO/apps/cms/.env.example"       "CMS .env.local"
setup_env "$REPO/apps/marketing/.env.local" "$REPO/apps/marketing/.env.example" "Marketing .env.local"

# ── patch a single KEY=VALUE line in an env file ─────────────────────────────
# Works on regular files AND symlinks (apps/cms/.env.local → ../../.env.local).
# Usage: patch_env_var <file> <KEY> <value>
patch_env_var() {
  local envfile="$1" key="$2" value="$3"
  [[ -e "$envfile" ]] || return 0

  if grep -q "^${key}=" "$envfile" 2>/dev/null; then
    local current
    current=$(grep "^${key}=" "$envfile" | head -1 | cut -d= -f2-)
    [[ "$current" == "$value" ]] && return 0   # already correct

    local tmp
    tmp=$(mktemp)
    # Use | as delimiter to avoid conflicts with URL slashes
    sed "s|^${key}=.*|${key}=${value}|" "$envfile" > "$tmp"
    # `cat > file` writes through symlinks without breaking them
    cat "$tmp" > "$envfile"
    rm -f "$tmp"
  else
    echo "${key}=${value}" >> "$envfile"
  fi
}

patch_db_uri() {
  patch_env_var "$1" "DATABASE_URI" "$DATABASE_URI"
}

# Resolve to absolute paths (and deduplicate symlinks pointing at the same file).
# Uses python3 — `readlink -f` doesn't exist on macOS BSD coreutils, and bash
# 3.2 (default on macOS) doesn't support associative arrays.
resolve_path() {
  local f="$1"
  [[ -e "$f" ]] || { echo "$f"; return; }
  python3 -c "import os,sys;print(os.path.realpath(sys.argv[1]))" "$f" 2>/dev/null || echo "$f"
}

PATCHED_PATHS=""
for f in "$REPO/apps/cms/.env.local" "$REPO/.env.local"; do
  real=$(resolve_path "$f")
  case " ${PATCHED_PATHS} " in
    *" ${real} "*) ;;  # already patched
    *)
      patch_db_uri "$real"
      PATCHED_PATHS="${PATCHED_PATHS} ${real}"
      ;;
  esac
done

# ── detect free ports ─────────────────────────────────────────────────────────
info "Scanning for available ports..."

export CMS_PORT
export MARKETING_PORT

# Marketing site is the public-facing front door at :3000.
# CMS (Payload admin + product) sits at :3001.
MARKETING_PORT=$(free_port 3000)
CMS_PORT=$(free_port $((MARKETING_PORT + 1)))

# ── patch URLs so CTA and server-side fetches hit the right ports ─────────────
# marketing .env.local: CTA button + server-side CMS fetch
patch_env_var "$REPO/apps/marketing/.env.local" \
  "NEXT_PUBLIC_CMS_URL" "http://localhost:${CMS_PORT}/dashboard"
patch_env_var "$REPO/apps/marketing/.env.local" \
  "PRISM_BASE_URL" "http://localhost:${CMS_PORT}"

# root .env.local (CMS reads NEXT_PUBLIC_MARKETING_URL for the anon redirect)
CMS_ENV_REAL=$(resolve_path "$REPO/.env.local")
patch_env_var "$CMS_ENV_REAL" \
  "NEXT_PUBLIC_MARKETING_URL" "http://localhost:${MARKETING_PORT}"
patch_env_var "$CMS_ENV_REAL" \
  "PAYLOAD_PUBLIC_SERVER_URL" "http://localhost:${CMS_PORT}"

success "URLs patched → CMS :${CMS_PORT}, Marketing :${MARKETING_PORT}"

# ── install deps ──────────────────────────────────────────────────────────────
if [[ ! -d "$REPO/node_modules" ]]; then
  info "node_modules not found — running pnpm install..."
  pnpm --dir "$REPO" install
fi

# ── launch summary ────────────────────────────────────────────────────────────
divider
echo ""
echo -e "  ${BOLD}Starting services:${NC}"
echo ""
echo -e "  ${GREEN}●${NC} CMS (Payload)   → ${BOLD}http://localhost:${CMS_PORT}${NC}"
echo -e "  ${GREEN}●${NC} CMS Admin       → ${BOLD}http://localhost:${CMS_PORT}/admin${NC}"
echo -e "  ${GREEN}●${NC} Marketing site  → ${BOLD}http://localhost:${MARKETING_PORT}${NC}"
echo -e "  ${CYAN}●${NC} Postgres        → ${BOLD}${PG_HOST}:${PG_PORT}${NC}  (${PRISM_USER} / ${PRISM_PASS})"
echo ""
echo -e "  ${YELLOW}Tip:${NC} First CMS boot is slow — Payload runs DB migrations on startup."
echo -e "  ${YELLOW}Tip:${NC} Press ${BOLD}Ctrl+C${NC} to stop dev servers (Postgres keeps running)."
echo -e "  ${YELLOW}Tip:${NC} Run ${BOLD}./dev.sh --stop${NC} to also stop Postgres."
echo -e "  ${YELLOW}Tip:${NC} Run ${BOLD}./dev.sh --clean${NC} to wipe and recreate the DB."
echo ""
divider

exec pnpm --dir "$REPO" dev
