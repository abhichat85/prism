#!/usr/bin/env bash
# =============================================================================
# PRISM — local dev launcher
#
# Starts everything you need in one shot:
#   1. Postgres (pgvector) via Docker Compose
#   2. packages/core, packages/test, packages/types  — tsup watch
#   3. apps/cms                                       — Payload CMS  :3000
#   4. apps/marketing                                 — Next.js site  :3001
#
# Usage:
#   ./dev.sh          # start everything
#   ./dev.sh --clean  # wipe Postgres volume first, then start
#   ./dev.sh --stop   # stop Postgres container (apps will exit on their own)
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
COMPOSE_FILE="$REPO/infra/docker/docker-compose.yml"

# ── handle flags ─────────────────────────────────────────────────────────────
CLEAN=false; STOP=false
for arg in "$@"; do
  case $arg in
    --clean) CLEAN=true ;;
    --stop)  STOP=true  ;;
    --help|-h)
      echo "Usage: ./dev.sh [--clean] [--stop]"
      echo "  --clean  Wipe Postgres volume and start fresh"
      echo "  --stop   Stop Postgres container (also kills any running dev servers)"
      exit 0 ;;
    *) error "Unknown flag: $arg"; exit 1 ;;
  esac
done

# ── --stop ────────────────────────────────────────────────────────────────────
if $STOP; then
  info "Stopping Postgres..."
  docker compose -f "$COMPOSE_FILE" down
  success "Postgres stopped. Kill any running 'pnpm dev' processes manually if needed."
  exit 0
fi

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

check_cmd docker  "Install Docker Desktop → https://docs.docker.com/desktop/"
check_cmd node    "Install Node.js 20+ → https://nodejs.org"
check_cmd pnpm    "Run: npm install -g pnpm"

# Node version check
NODE_MAJOR=$(node -e "process.stdout.write(process.versions.node.split('.')[0])")
if (( NODE_MAJOR < 20 )); then
  error "Node.js 20+ required (found v$(node -v | tr -d v)). Use nvm: nvm install 20"
  exit 1
fi

# Docker daemon running?
if ! docker info &>/dev/null; then
  error "Docker daemon is not running. Start Docker Desktop and try again."
  exit 1
fi

success "Prerequisites OK (node v$(node -v | tr -d v), pnpm $(pnpm -v), docker $(docker -v | awk '{print $3}' | tr -d ','))"

# ── env files ─────────────────────────────────────────────────────────────────
setup_env() {
  local dest="$1" example="$2" label="$3"
  if [[ ! -f "$dest" ]]; then
    if [[ -f "$example" ]]; then
      cp "$example" "$dest"
      warn "Created $label from example — edit $dest to add real secrets"
    else
      warn "$label not found at $dest (no example to copy from)"
    fi
  fi
}

setup_env "$REPO/.env.local"                      "$REPO/.env.example"                      "root .env.local"
setup_env "$REPO/apps/cms/.env.local"             "$REPO/apps/cms/.env.example"             "CMS .env.local"
setup_env "$REPO/apps/marketing/.env.local"       "$REPO/apps/marketing/.env.example"       "Marketing .env.local"

# ── Postgres via Docker Compose ───────────────────────────────────────────────
if $CLEAN; then
  warn "--clean: wiping Postgres volume..."
  docker compose -f "$COMPOSE_FILE" down -v 2>/dev/null || true
fi

info "Starting Postgres (pgvector:pg16) on port 5433..."
docker compose -f "$COMPOSE_FILE" up -d

# Wait for healthy
info "Waiting for Postgres to be ready..."
RETRIES=30
until docker compose -f "$COMPOSE_FILE" exec -T postgres \
      pg_isready -U prism -d prism -q 2>/dev/null; do
  RETRIES=$((RETRIES - 1))
  if (( RETRIES == 0 )); then
    error "Postgres did not become ready in time. Run: docker compose -f infra/docker/docker-compose.yml logs"
    exit 1
  fi
  printf "."
  sleep 1
done
echo ""
success "Postgres is ready on localhost:5433"

# ── install deps (if node_modules missing) ────────────────────────────────────
if [[ ! -d "$REPO/node_modules" ]]; then
  info "node_modules not found — running pnpm install..."
  pnpm --dir "$REPO" install
fi

# ── start everything via turbo ────────────────────────────────────────────────
divider
echo ""
echo -e "  ${BOLD}Services starting up:${NC}"
echo -e "  ${GREEN}●${NC} CMS (Payload)   → ${BOLD}http://localhost:3000${NC}"
echo -e "  ${GREEN}●${NC} CMS Admin       → ${BOLD}http://localhost:3000/admin${NC}"
echo -e "  ${GREEN}●${NC} Marketing site  → ${BOLD}http://localhost:3001${NC}"
echo -e "  ${CYAN}●${NC} Postgres        → ${BOLD}localhost:5433${NC}  (user: prism / pw: prism)"
echo ""
echo -e "  ${YELLOW}Tip:${NC} First boot is slow — Payload runs migrations on startup."
echo -e "  ${YELLOW}Tip:${NC} Press ${BOLD}Ctrl+C${NC} to stop all dev servers (Postgres keeps running)."
echo -e "  ${YELLOW}Tip:${NC} Run ${BOLD}./dev.sh --stop${NC} to also stop Postgres."
echo ""
divider

# Run turbo dev from the repo root — starts all packages + apps concurrently
exec pnpm --dir "$REPO" dev
