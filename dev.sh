#!/usr/bin/env bash
# =============================================================================
# PRISM — local dev launcher
#
# Starts everything you need in one shot:
#   1. Colima (lightweight container runtime — replaces Docker Desktop)
#   2. Postgres (pgvector) via Docker Compose
#   3. packages/core, packages/test, packages/types  — tsup watch
#   4. apps/cms     — Payload CMS  (auto-detects free port from 3000)
#   5. apps/marketing — Next.js site (auto-detects free port from 3001)
#
# Usage:
#   ./dev.sh          # start everything
#   ./dev.sh --clean  # wipe Postgres volume first, then start
#   ./dev.sh --stop   # stop Postgres + Colima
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
      echo "  --stop   Stop Postgres container and Colima VM"
      exit 0 ;;
    *) error "Unknown flag: $arg"; exit 1 ;;
  esac
done

# ── --stop ────────────────────────────────────────────────────────────────────
if $STOP; then
  info "Stopping Postgres..."
  docker compose -f "$COMPOSE_FILE" down 2>/dev/null || true
  info "Stopping Colima..."
  colima stop 2>/dev/null || true
  success "Done. Kill any running 'pnpm dev' processes manually if needed."
  exit 0
fi

# ── port finder ───────────────────────────────────────────────────────────────
# Returns the first port >= $1 that nothing is currently listening on.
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

check_cmd colima "Install via Homebrew: brew install colima docker docker-compose"
check_cmd docker "Install via Homebrew: brew install docker"
check_cmd node   "Install Node.js 20+ → https://nodejs.org"
check_cmd pnpm   "Run: npm install -g pnpm"

NODE_MAJOR=$(node -e "process.stdout.write(process.versions.node.split('.')[0])")
if (( NODE_MAJOR < 20 )); then
  error "Node.js 20+ required (found v$(node -v | tr -d v)). Use nvm: nvm install 20"
  exit 1
fi

# ── ensure Colima is running ──────────────────────────────────────────────────
COLIMA_SOCK="$HOME/.colima/default/docker.sock"

colima_ready() {
  [[ -S "$COLIMA_SOCK" ]] && \
    curl -sf --max-time 2 --unix-socket "$COLIMA_SOCK" http://localhost/_ping &>/dev/null
}

if ! colima_ready; then
  COLIMA_STATUS=$(colima status 2>&1 || true)
  if echo "$COLIMA_STATUS" | grep -q "running"; then
    info "Colima is starting up..."
  elif echo "$COLIMA_STATUS" | grep -q "not exist\|no such"; then
    # First ever run — create the instance
    info "Creating Colima VM (first run — downloads a small disk image)..."
    colima start --cpu 2 --memory 4 2>&1 | grep -E "info|warn|error" || true
  else
    # Instance exists but is stopped — just start it
    info "Starting Colima..."
    colima start 2>&1 | grep -E "info|warn|error" || true
  fi

  ELAPSED=0
  printf "  Waiting for Colima"
  until colima_ready; do
    ELAPSED=$((ELAPSED + 1))
    if (( ELAPSED > 60 )); then
      echo ""
      error "Colima did not start within 60 s."
      error "Try: colima delete && colima start --cpu 2 --memory 4"
      exit 1
    fi
    printf "."
    sleep 1
  done
  echo ""
  success "Colima ready (took ${ELAPSED}s)"
fi

# Point Docker CLI at Colima's socket (not /var/run/docker.sock)
export DOCKER_HOST="unix://${COLIMA_SOCK}"

success "Prerequisites OK (node v$(node -v | tr -d v), pnpm $(pnpm -v), colima $(colima version 2>/dev/null | head -1 | awk '{print $3}'))"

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

# ── detect free ports ─────────────────────────────────────────────────────────
info "Scanning for available ports..."

export CMS_PORT
export MARKETING_PORT

CMS_PORT=$(free_port 3000)
MARKETING_PORT=$(free_port $((CMS_PORT + 1)))

# ── Postgres via Docker Compose ───────────────────────────────────────────────
if $CLEAN; then
  warn "--clean: wiping Postgres volume..."
  docker compose -f "$COMPOSE_FILE" down -v 2>/dev/null || true
fi

info "Starting Postgres (pgvector:pg16) on port 5433..."
docker compose -f "$COMPOSE_FILE" up -d

info "Waiting for Postgres to be ready..."
RETRIES=30
until docker compose -f "$COMPOSE_FILE" exec -T postgres \
      pg_isready -U prism -d prism -q 2>/dev/null; do
  RETRIES=$((RETRIES - 1))
  if (( RETRIES == 0 )); then
    error "Postgres did not become ready in time."
    error "Debug: docker compose -f infra/docker/docker-compose.yml logs"
    exit 1
  fi
  printf "."
  sleep 1
done
echo ""
success "Postgres is ready on localhost:5433"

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
echo -e "  ${CYAN}●${NC} Postgres        → ${BOLD}localhost:5433${NC}  (prism / prism)"
echo ""
echo -e "  ${YELLOW}Tip:${NC} First CMS boot is slow — Payload runs DB migrations on startup."
echo -e "  ${YELLOW}Tip:${NC} Press ${BOLD}Ctrl+C${NC} to stop dev servers (Postgres + Colima keep running)."
echo -e "  ${YELLOW}Tip:${NC} Run ${BOLD}./dev.sh --stop${NC} to also tear down Postgres and Colima."
echo ""
divider

# DOCKER_HOST is already exported above — docker compose and turbo child
# processes inherit it and talk to Colima's socket automatically.
exec pnpm --dir "$REPO" dev
