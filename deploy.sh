#!/usr/bin/env bash
# =============================================================================
# PRISM — full-stack local dev / test launcher
#
# Starts everything needed to test the product end-to-end:
#   • PostgreSQL (Homebrew 17 or Docker — auto-detected)
#   • Payload CMS + Next.js dashboard   (apps/cms)
#   • Agent worker daemon               (AGENT_WORKER_MODE=daemon, in-process)
#   • Marketing site                    (apps/marketing)
#
# Flags:
#   --clean      Wipe & recreate the Postgres database
#   --stop       Kill running services and stop Postgres
#   --docker     Force Docker Compose for Postgres (skip Homebrew)
#   --no-worker  Do NOT start the agent worker daemon (pipeline jobs won't run)
#   --ci         Non-interactive / headless — skip prompts and browser open
#   --help       Show this message
#
# China network bypass (automatic):
#   If registry.npmjs.org is unreachable the script switches pnpm to the
#   npmmirror.com registry and exports HTTP_PROXY / HTTPS_PROXY if the
#   environment already has them (set them before running the script).
# =============================================================================
set -euo pipefail

# ── colours ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
BLUE='\033[0;34m'; CYAN='\033[0;36m'; BOLD='\033[1m'; DIM='\033[2m'; NC='\033[0m'

log()     { echo -e "${BLUE}${BOLD}[prism]${NC} $*"; }
ok()      { echo -e "${GREEN}${BOLD}[prism]${NC} $*"; }
warn()    { echo -e "${YELLOW}${BOLD}[prism]${NC} $*"; }
err()     { echo -e "${RED}${BOLD}[prism]${NC} $*" >&2; }
dim()     { echo -e "${DIM}         $*${NC}"; }
divider() { echo -e "${CYAN}────────────────────────────────────────────────────${NC}"; }
step()    { echo -e "\n${BOLD}${CYAN}▶ $*${NC}"; }

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ── flags ────────────────────────────────────────────────────────────────────
CLEAN=false; STOP=false; FORCE_DOCKER=false
NO_WORKER=false; CI_MODE=false

for arg in "$@"; do
  case $arg in
    --clean)      CLEAN=true ;;
    --stop)       STOP=true  ;;
    --docker)     FORCE_DOCKER=true ;;
    --no-worker)  NO_WORKER=true ;;
    --ci)         CI_MODE=true ;;
    --help|-h)
      sed -n '3,17p' "${BASH_SOURCE[0]}"
      exit 0 ;;
    *) err "Unknown flag: $arg — run ./deploy.sh --help"; exit 1 ;;
  esac
done

# ── tracked child pids (for clean shutdown) ───────────────────────────────────
CHILD_PIDS=()

cleanup() {
  echo ""
  log "Shutting down…"
  for pid in "${CHILD_PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
  ok "All dev processes stopped. Postgres is still running (./deploy.sh --stop to halt it)."
}
trap cleanup EXIT INT TERM

# ── port finder ──────────────────────────────────────────────────────────────
free_port() {
  local p=$1
  while lsof -iTCP:"$p" -sTCP:LISTEN -n -P &>/dev/null 2>&1; do
    p=$((p + 1))
  done
  echo "$p"
}

# ── env patcher (works through symlinks) ─────────────────────────────────────
patch_env_var() {
  local envfile="$1" key="$2" value="$3"
  [[ -e "$envfile" ]] || return 0
  if grep -q "^${key}=" "$envfile" 2>/dev/null; then
    local current; current=$(grep "^${key}=" "$envfile" | head -1 | cut -d= -f2-)
    [[ "$current" == "$value" ]] && return 0
    local tmp; tmp=$(mktemp)
    sed "s|^${key}=.*|${key}=${value}|" "$envfile" > "$tmp"
    cat "$tmp" > "$envfile"; rm -f "$tmp"
  else
    echo "${key}=${value}" >> "$envfile"
  fi
}

resolve_path() {
  local f="$1"; [[ -e "$f" ]] || { echo "$f"; return; }
  python3 -c "import os,sys;print(os.path.realpath(sys.argv[1]))" "$f" 2>/dev/null || echo "$f"
}

# ─────────────────────────────────────────────────────────────────────────────
divider
printf "  ${BOLD}PRISM — full-stack launcher${NC}"
if $CI_MODE; then printf "  ${DIM}(CI mode)${NC}"; fi
echo ""; divider

# ── step 1 · prerequisites ───────────────────────────────────────────────────
step "Checking prerequisites"

need() {
  if ! command -v "$1" &>/dev/null; then
    err "Missing required tool: ${BOLD}$1${NC} — $2"; exit 1
  fi
}
need node  "Install Node.js 20+ → https://nodejs.org"
need pnpm  "Run: npm install -g pnpm"

NODE_MAJOR=$(node -e "process.stdout.write(process.versions.node.split('.')[0])")
if (( NODE_MAJOR < 20 )); then
  err "Node.js 20+ required (found v$(node -v | tr -d v)). Use nvm: nvm install 20"; exit 1
fi

ok "Node.js v$(node -v | tr -d v) · pnpm $(pnpm -v)"

# ── step 2 · China network bypass ────────────────────────────────────────────
step "Checking network connectivity"

CHINA_MODE=false
NPM_REGISTRY="https://registry.npmjs.org"

if ! curl -sf --max-time 4 "https://registry.npmjs.org/react/latest" -o /dev/null 2>/dev/null; then
  warn "registry.npmjs.org is unreachable — switching to npmmirror.com (China mirror)"
  CHINA_MODE=true
  NPM_REGISTRY="https://registry.npmmirror.com"
  export PNPM_REGISTRY="$NPM_REGISTRY"
else
  ok "npm registry reachable"
fi

# Forward any proxy already set in the environment
if [[ -n "${HTTP_PROXY:-}" ]] || [[ -n "${HTTPS_PROXY:-}" ]]; then
  warn "Using proxy: ${HTTP_PROXY:-${HTTPS_PROXY:-}}"
  # The AI SDK picks up HTTPS_PROXY automatically via the node fetch agent
  # Set it explicitly so pnpm and curl also use it
  export HTTP_PROXY="${HTTP_PROXY:-${HTTPS_PROXY:-}}"
  export HTTPS_PROXY="${HTTPS_PROXY:-${HTTP_PROXY:-}}"
  export NO_PROXY="${NO_PROXY:-localhost,127.0.0.1}"
fi

if $CHINA_MODE; then
  dim "Tip: export HTTPS_PROXY=http://your-proxy:port before running if AI APIs are blocked."
fi

# ── step 3 · Postgres setup ──────────────────────────────────────────────────
step "Setting up PostgreSQL"

# ── 3a. detect Homebrew or Docker ────────────────────────────────────────────
PG_VERSION=17
PG_BIN="/opt/homebrew/opt/postgresql@${PG_VERSION}/bin"
PG_DATA="/opt/homebrew/var/postgresql@${PG_VERSION}"
USE_DOCKER=false

if $FORCE_DOCKER; then
  USE_DOCKER=true
elif [[ -x "${PG_BIN}/pg_isready" ]]; then
  USE_DOCKER=false
elif command -v docker &>/dev/null && docker info &>/dev/null 2>&1; then
  warn "Homebrew PostgreSQL ${PG_VERSION} not found — falling back to Docker"
  USE_DOCKER=true
else
  err "No Postgres available. Install either:"
  err "  Homebrew: brew install postgresql@${PG_VERSION}"
  err "  Docker:   install Docker Desktop → https://docs.docker.com/get-docker/"
  exit 1
fi

# ── 3b. Postgres config based on backend ─────────────────────────────────────
if $USE_DOCKER; then
  PG_PORT=5433
  PG_HOST=127.0.0.1
  PG_SUPERUSER=prism
else
  PG_PORT=5434
  PG_HOST=127.0.0.1
  PG_SUPERUSER="${USER}"
fi

PRISM_DB=prism
PRISM_USER=prism
PRISM_PASS=prism
DATABASE_URI="postgresql://${PRISM_USER}:${PRISM_PASS}@${PG_HOST}:${PG_PORT}/${PRISM_DB}"

# ── 3c. --stop ────────────────────────────────────────────────────────────────
if $STOP; then
  log "Stopping all PRISM services…"
  if $USE_DOCKER; then
    docker compose -f "$REPO/infra/docker/docker-compose.yml" down 2>/dev/null || true
  else
    brew services stop "postgresql@${PG_VERSION}" 2>/dev/null || \
      "${PG_BIN}/pg_ctl" -D "$PG_DATA" stop -m fast 2>/dev/null || true
  fi
  # Kill any running pnpm dev processes
  pkill -f "next dev" 2>/dev/null || true
  pkill -f "turbo.*dev" 2>/dev/null || true
  ok "Stopped."
  trap - EXIT INT TERM   # suppress cleanup on intentional stop
  exit 0
fi

# ── 3d. start Postgres ────────────────────────────────────────────────────────
pg_ready() {
  if $USE_DOCKER; then
    pg_isready -h "$PG_HOST" -p "$PG_PORT" -U "$PG_SUPERUSER" -q 2>/dev/null
  else
    "${PG_BIN}/pg_isready" -h "$PG_HOST" -p "$PG_PORT" -U "$PG_SUPERUSER" -q 2>/dev/null
  fi
}

PG_CMD() { # run a psql command as superuser
  if $USE_DOCKER; then
    docker compose -f "$REPO/infra/docker/docker-compose.yml" exec -T postgres \
      psql -U prism -d postgres --no-psqlrc -tAq "$@" 2>/dev/null
  else
    "${PG_BIN}/psql" -h "$PG_HOST" -p "$PG_PORT" -U "$PG_SUPERUSER" -d postgres \
      --no-psqlrc -tAq "$@" 2>/dev/null
  fi
}

PG_DB() { # run a psql command on the prism database
  if $USE_DOCKER; then
    docker compose -f "$REPO/infra/docker/docker-compose.yml" exec -T postgres \
      psql -U prism -d "$PRISM_DB" --no-psqlrc -tAq "$@" 2>/dev/null
  else
    "${PG_BIN}/psql" -h "$PG_HOST" -p "$PG_PORT" -U "$PG_SUPERUSER" -d "$PRISM_DB" \
      --no-psqlrc -tAq "$@" 2>/dev/null
  fi
}

if ! pg_ready; then
  log "Starting PostgreSQL…"
  if $USE_DOCKER; then
    docker compose -f "$REPO/infra/docker/docker-compose.yml" up -d
  elif brew services start "postgresql@${PG_VERSION}" 2>/dev/null; then
    : # brew launched it
  else
    "${PG_BIN}/pg_ctl" -D "$PG_DATA" -l "$PG_DATA/postgresql.log" start 2>/dev/null || true
  fi

  ELAPSED=0
  printf "  Waiting for Postgres"
  until pg_ready; do
    ELAPSED=$((ELAPSED + 1))
    if (( ELAPSED > 30 )); then
      echo ""; err "Postgres did not start within 30 seconds."
      if $USE_DOCKER; then
        err "Try: docker compose -f infra/docker/docker-compose.yml logs postgres"
      else
        err "Try: brew services start postgresql@${PG_VERSION}"
      fi
      exit 1
    fi
    printf "."; sleep 1
  done
  echo ""; ok "PostgreSQL ready (${ELAPSED}s)"
else
  ok "PostgreSQL already running on ${PG_HOST}:${PG_PORT}"
fi

# ── 3e. --clean: drop DB ──────────────────────────────────────────────────────
if $CLEAN; then
  warn "--clean: dropping database '${PRISM_DB}'…"
  if $USE_DOCKER; then
    docker compose -f "$REPO/infra/docker/docker-compose.yml" exec -T postgres \
      psql -U prism -d postgres -c "DROP DATABASE IF EXISTS ${PRISM_DB};" 2>/dev/null || true
  else
    PG_CMD -c "DROP DATABASE IF EXISTS ${PRISM_DB};" || true
  fi
  ok "Database dropped."
fi

# ── 3f. create user + database + extensions ───────────────────────────────────
if ! $USE_DOCKER; then
  # Docker uses POSTGRES_USER=prism so it already owns the DB; skip user creation
  USER_EXISTS=$(PG_CMD -c "SELECT 1 FROM pg_roles WHERE rolname='${PRISM_USER}';" 2>/dev/null || true)
  if [[ "$USER_EXISTS" != "1" ]]; then
    log "Creating Postgres user '${PRISM_USER}'…"
    PG_CMD -c "CREATE ROLE ${PRISM_USER} WITH LOGIN PASSWORD '${PRISM_PASS}';"
  fi
fi

DB_EXISTS=$(PG_CMD -c "SELECT 1 FROM pg_database WHERE datname='${PRISM_DB}';" 2>/dev/null || true)
if [[ "$DB_EXISTS" != "1" ]]; then
  log "Creating database '${PRISM_DB}'…"
  if $USE_DOCKER; then
    docker compose -f "$REPO/infra/docker/docker-compose.yml" exec -T postgres \
      createdb -U prism prism 2>/dev/null || true
  else
    PG_CMD -c "CREATE DATABASE ${PRISM_DB} OWNER ${PRISM_USER};"
  fi
fi

log "Ensuring Postgres extensions (vector, uuid-ossp, pg_trgm)…"
PG_DB -c "CREATE EXTENSION IF NOT EXISTS vector;" 2>/dev/null || true
PG_DB -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";" 2>/dev/null || true
PG_DB -c "CREATE EXTENSION IF NOT EXISTS pg_trgm;" 2>/dev/null || true
ok "Database '${PRISM_DB}' ready"

# ── step 4 · env files ───────────────────────────────────────────────────────
step "Preparing environment files"

setup_env() {
  local dest="$1" example="$2" label="$3"
  if [[ ! -f "$dest" ]] && [[ -f "$example" ]]; then
    cp "$example" "$dest"
    warn "Created ${label} — edit ${dest} to add secrets"
  fi
}

setup_env "$REPO/.env.local"                "$REPO/.env.example"                "root .env.local"
setup_env "$REPO/apps/cms/.env.local"       "$REPO/.env.example"                "CMS .env.local"
setup_env "$REPO/apps/marketing/.env.local" "$REPO/apps/marketing/.env.example" "Marketing .env.local" 2>/dev/null || true

# Patch DATABASE_URI into all env files (de-dupe symlinks)
PATCHED_PATHS=""
for f in "$REPO/apps/cms/.env.local" "$REPO/.env.local"; do
  [[ -e "$f" ]] || continue
  real=$(resolve_path "$f")
  case " ${PATCHED_PATHS} " in
    *" ${real} "*) ;;
    *)
      patch_env_var "$real" "DATABASE_URI" "$DATABASE_URI"
      PATCHED_PATHS="${PATCHED_PATHS} ${real}"
      ;;
  esac
done

# Patch PAYLOAD_SECRET if it's still the placeholder
PAYLOAD_SECRET_CURRENT=$(grep "^PAYLOAD_SECRET=" "$REPO/.env.local" 2>/dev/null | cut -d= -f2- || true)
if [[ -z "$PAYLOAD_SECRET_CURRENT" ]] || [[ "$PAYLOAD_SECRET_CURRENT" == "replace_me_with_openssl_rand_base64_32" ]]; then
  GENERATED_SECRET=$(openssl rand -base64 32)
  patch_env_var "$(resolve_path "$REPO/.env.local")" "PAYLOAD_SECRET" "$GENERATED_SECRET"
  ok "Generated PAYLOAD_SECRET"
fi

ok "Env files ready"

# ── step 5 · AI API key check ────────────────────────────────────────────────
step "Checking AI API keys"

ENV_REAL=$(resolve_path "$REPO/.env.local")

# Helper: read a key from any env file
read_env_key() {
  local key="$1"
  local val
  val=$(grep "^${key}=" "$REPO/.env.local" 2>/dev/null | head -1 | cut -d= -f2- || true)
  [[ -z "$val" ]] && val=$(grep "^${key}=" "$REPO/apps/cms/.env.local" 2>/dev/null | head -1 | cut -d= -f2- || true)
  echo "$val"
}

ANTHROPIC_KEY=$(read_env_key "ANTHROPIC_API_KEY")
OPENAI_KEY=$(read_env_key "OPENAI_API_KEY")

if [[ -z "$ANTHROPIC_KEY" ]] && [[ -z "$OPENAI_KEY" ]]; then
  if $CI_MODE; then
    warn "No AI API keys set (ANTHROPIC_API_KEY / OPENAI_API_KEY). Agent pipelines will fail."
  else
    echo ""
    echo -e "  ${YELLOW}${BOLD}AI API keys not found.${NC}"
    echo -e "  Agents default to Anthropic (Claude). You need at least one key."
    echo ""
    echo -e "  ${BOLD}ANTHROPIC_API_KEY${NC}  →  https://console.anthropic.com/settings/keys"
    echo -e "  ${BOLD}OPENAI_API_KEY${NC}     →  https://platform.openai.com/api-keys"
    echo ""
    printf "  Enter ANTHROPIC_API_KEY (or press Enter to skip): "
    read -r ANTHROPIC_INPUT
    if [[ -n "$ANTHROPIC_INPUT" ]]; then
      patch_env_var "$ENV_REAL" "ANTHROPIC_API_KEY" "$ANTHROPIC_INPUT"
      export ANTHROPIC_API_KEY="$ANTHROPIC_INPUT"
      ok "ANTHROPIC_API_KEY saved to .env.local"
    else
      warn "Skipped — agent pipelines (content, strategy scan, etc.) will fail until a key is added."
    fi
  fi
elif [[ -n "$ANTHROPIC_KEY" ]]; then
  ok "ANTHROPIC_API_KEY set (${ANTHROPIC_KEY:0:10}…)"
fi

# Export whichever keys we found so child processes inherit them
[[ -n "$(read_env_key "ANTHROPIC_API_KEY")" ]] && export ANTHROPIC_API_KEY="$(read_env_key "ANTHROPIC_API_KEY")"
[[ -n "$(read_env_key "OPENAI_API_KEY")" ]]     && export OPENAI_API_KEY="$(read_env_key "OPENAI_API_KEY")"

# ── step 6 · Clerk check ─────────────────────────────────────────────────────
CLERK_KEY=$(read_env_key "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY")
CLERK_REAL=false
if [[ "$CLERK_KEY" == pk_* ]] && [[ "$CLERK_KEY" != *REPLACE_ME* ]]; then
  CLERK_REAL=true
  ok "Clerk configured (${CLERK_KEY:0:16}…)"
else
  warn "Clerk keys are placeholders — dashboard auth is BYPASSED (dev-only mode)"
  dim "The middleware auto-detects this and skips auth enforcement."
  dim "Add real keys from https://dashboard.clerk.com to enable login flows."
fi

# ── step 7 · install deps ────────────────────────────────────────────────────
step "Installing dependencies"

PNPM_FLAGS=(--dir "$REPO")
if $CHINA_MODE; then
  PNPM_FLAGS+=(--registry "$NPM_REGISTRY")
  log "Using npm mirror: $NPM_REGISTRY"
fi

if [[ ! -d "$REPO/node_modules" ]] || [[ "$REPO/package.json" -nt "$REPO/node_modules/.pnpm-lock.yaml" ]]; then
  log "Running pnpm install…"
  pnpm "${PNPM_FLAGS[@]}" install
else
  ok "node_modules up to date (skip install)"
fi

# ── step 8 · detect ports ────────────────────────────────────────────────────
step "Detecting available ports"

MARKETING_PORT=$(free_port 3000)
CMS_PORT=$(free_port $((MARKETING_PORT + 1)))

# ── step 9 · patch remaining env vars ────────────────────────────────────────
step "Patching environment URLs"

# CMS env
CMS_ENV_REAL=$(resolve_path "$REPO/.env.local")
patch_env_var "$CMS_ENV_REAL" "PAYLOAD_PUBLIC_SERVER_URL" "http://localhost:${CMS_PORT}"
patch_env_var "$CMS_ENV_REAL" "NEXT_PUBLIC_MARKETING_URL" "http://localhost:${MARKETING_PORT}"

# Worker mode — enable agent daemon inside the CMS process
patch_env_var "$CMS_ENV_REAL" "AGENT_WORKER_MODE" "$( $NO_WORKER && echo '' || echo 'daemon')"

# Marketing env
MKT_ENV="$REPO/apps/marketing/.env.local"
if [[ -f "$MKT_ENV" ]]; then
  patch_env_var "$MKT_ENV" "NEXT_PUBLIC_CMS_URL" "http://localhost:${CMS_PORT}/dashboard"
  patch_env_var "$MKT_ENV" "PRISM_BASE_URL"      "http://localhost:${CMS_PORT}"
fi

ok "URLs → CMS :${CMS_PORT}  ·  Marketing :${MARKETING_PORT}"

# ── step 10 · verify R2 / media config ───────────────────────────────────────
R2_KEY=$(read_env_key "R2_ACCESS_KEY_ID")
if [[ -z "$R2_KEY" ]]; then
  warn "R2_ACCESS_KEY_ID not set — media uploads will fail."
  dim "Configure Cloudflare R2 at https://dash.cloudflare.com and add keys to .env.local"
  dim "Or run: bash scripts/setup-r2.sh"
fi

# ── step 11 · print launch plan ──────────────────────────────────────────────
echo ""
divider
echo ""
echo -e "  ${BOLD}Launching services:${NC}"
echo ""
echo -e "  ${GREEN}●${NC} Dashboard          → ${BOLD}http://localhost:${CMS_PORT}/dashboard${NC}"
echo -e "  ${GREEN}●${NC} Payload Admin      → ${BOLD}http://localhost:${CMS_PORT}/admin${NC}"
echo -e "  ${GREEN}●${NC} Marketing site     → ${BOLD}http://localhost:${MARKETING_PORT}${NC}"
echo -e "  ${CYAN}●${NC} Postgres           → ${BOLD}${PG_HOST}:${PG_PORT}${NC}  (${PRISM_USER}/${PRISM_PASS})"
if $NO_WORKER; then
  echo -e "  ${YELLOW}●${NC} Agent worker       → ${BOLD}disabled (--no-worker)${NC}"
else
  echo -e "  ${GREEN}●${NC} Agent worker       → ${BOLD}embedded in CMS (AGENT_WORKER_MODE=daemon)${NC}"
fi
if $CHINA_MODE; then
  echo -e "  ${YELLOW}●${NC} npm registry       → ${BOLD}${NPM_REGISTRY}${NC}  (China mirror)"
fi
echo ""
echo -e "  ${YELLOW}Tip:${NC} First boot is slow — Payload runs DB migrations on startup."
echo -e "  ${YELLOW}Tip:${NC} Press ${BOLD}Ctrl+C${NC} to stop. Postgres stays running."
echo -e "  ${YELLOW}Tip:${NC} ./deploy.sh --clean   → wipe and recreate database"
echo -e "  ${YELLOW}Tip:${NC} ./deploy.sh --stop    → also stop Postgres"
if ! $CLERK_REAL; then
  echo ""
  echo -e "  ${YELLOW}Auth:${NC} Clerk bypassed — go straight to ${BOLD}http://localhost:${CMS_PORT}/admin${NC}"
  echo -e "         Create your first admin user there, then visit /dashboard."
fi
echo ""
divider

# ── step 12 · launch services ────────────────────────────────────────────────
export CMS_PORT MARKETING_PORT DATABASE_URI

# Export all env vars from .env.local so child processes see them
set -a
# shellcheck disable=SC1090
[[ -f "$REPO/.env.local" ]] && source "$REPO/.env.local" 2>/dev/null || true
set +a

if $NO_WORKER; then
  export AGENT_WORKER_MODE=""
else
  export AGENT_WORKER_MODE="daemon"
fi

# Wait for CMS health endpoint then open browser (background waiter)
wait_and_open() {
  local url="http://localhost:${CMS_PORT}/admin"
  local timeout=120; local elapsed=0
  until curl -sf --max-time 2 "$url" -o /dev/null 2>/dev/null; do
    elapsed=$((elapsed + 2)); sleep 2
    if (( elapsed >= timeout )); then
      warn "CMS not ready after ${timeout}s — check logs above."
      return
    fi
  done
  ok "CMS is ready at http://localhost:${CMS_PORT}"
  if ! $CI_MODE; then
    if command -v open &>/dev/null; then
      open "http://localhost:${CMS_PORT}/admin" 2>/dev/null || true
    elif command -v xdg-open &>/dev/null; then
      xdg-open "http://localhost:${CMS_PORT}/dashboard" 2>/dev/null || true
    fi
  fi
}

# Launch the browser waiter in the background
wait_and_open &
CHILD_PIDS+=($!)

# ── finally: hand off to turbo dev ───────────────────────────────────────────
exec pnpm --dir "$REPO" dev
