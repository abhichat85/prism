#!/usr/bin/env bash
# =============================================================================
# PRISM CMS — Cloudflare R2 setup automation
#
# Run ONCE after enabling R2 in the Cloudflare dashboard:
#   https://dash.cloudflare.com/<ACCOUNT_ID>/r2  → "Enable R2"
#
# This script:
#   1. Creates the prism-media R2 bucket via wrangler
#   2. Creates an R2 API token (S3-compatible) via Cloudflare REST API
#   3. Pushes credentials to Vercel env vars (production/preview/development)
#   4. Updates .env.local with the same credentials
#
# Prereqs:
#   - wrangler CLI installed and authenticated (wrangler whoami)
#   - vercel CLI installed and project linked (.vercel/project.json exists)
#   - Cloudflare API token with R2 permissions exported as CLOUDFLARE_API_TOKEN
#     (create at https://dash.cloudflare.com/profile/api-tokens with the
#     "Edit Cloudflare Workers" template OR custom: Account → R2:Edit)
# =============================================================================
set -euo pipefail

cd "$(dirname "$0")/.."

BUCKET_NAME="prism-media"
TOKEN_NAME="prism-cms-write"

# --- Account ID from wrangler ---
ACCOUNT_ID=$(wrangler whoami 2>&1 | grep -oE '[a-f0-9]{32}' | head -1)
if [[ -z "$ACCOUNT_ID" ]]; then
  echo "✘ Could not determine Cloudflare account ID. Run 'wrangler login' first." >&2
  exit 1
fi
echo "Cloudflare Account ID: $ACCOUNT_ID"

# --- Step 1: Create R2 bucket ---
echo "▸ Creating R2 bucket '$BUCKET_NAME'..."
if wrangler r2 bucket list 2>/dev/null | grep -q "^$BUCKET_NAME"; then
  echo "  Bucket already exists, skipping create."
else
  wrangler r2 bucket create "$BUCKET_NAME"
fi

# --- Step 2: Create R2 API token via Cloudflare REST API ---
if [[ -z "${CLOUDFLARE_API_TOKEN:-}" ]]; then
  echo "✘ CLOUDFLARE_API_TOKEN not set. Create one at:" >&2
  echo "  https://dash.cloudflare.com/profile/api-tokens" >&2
  echo "  Permissions needed: Account → R2 → Edit" >&2
  exit 1
fi

echo "▸ Creating R2 API token '$TOKEN_NAME'..."
TOKEN_RESPONSE=$(curl -sS -X POST \
  "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/r2/temp-access-credentials" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"bucket\": \"$BUCKET_NAME\",
    \"parentAccessKeyId\": \"$ACCOUNT_ID\",
    \"permission\": \"object-read-and-write\",
    \"ttlSeconds\": 31536000
  }")

# Note: For long-lived tokens, use the dashboard API or the v1 R2 token endpoint.
# The above creates a 1-year temp credential. For permanent: use the dashboard.

ACCESS_KEY_ID=$(echo "$TOKEN_RESPONSE" | python3 -c "import json,sys;print(json.load(sys.stdin)['result']['accessKeyId'])")
SECRET_ACCESS_KEY=$(echo "$TOKEN_RESPONSE" | python3 -c "import json,sys;print(json.load(sys.stdin)['result']['secretAccessKey'])")
ENDPOINT="https://${ACCOUNT_ID}.r2.cloudflarestorage.com"

if [[ -z "$ACCESS_KEY_ID" ]]; then
  echo "✘ Token creation failed. Response:" >&2
  echo "$TOKEN_RESPONSE" >&2
  exit 1
fi
echo "  Access Key ID: ${ACCESS_KEY_ID:0:8}..."

# --- Step 3: Push to Vercel ---
echo "▸ Pushing credentials to Vercel..."
for ENV in production preview development; do
  vercel env rm R2_ACCESS_KEY_ID    "$ENV" --yes 2>/dev/null || true
  vercel env rm R2_SECRET_ACCESS_KEY "$ENV" --yes 2>/dev/null || true
  vercel env rm R2_BUCKET_NAME       "$ENV" --yes 2>/dev/null || true
  vercel env rm R2_ENDPOINT          "$ENV" --yes 2>/dev/null || true
  vercel env add R2_ACCESS_KEY_ID    "$ENV" --value "$ACCESS_KEY_ID"      --yes
  vercel env add R2_SECRET_ACCESS_KEY "$ENV" --value "$SECRET_ACCESS_KEY"  --yes --sensitive
  vercel env add R2_BUCKET_NAME       "$ENV" --value "$BUCKET_NAME"       --yes
  vercel env add R2_ENDPOINT          "$ENV" --value "$ENDPOINT"          --yes
done

# --- Step 4: Update .env.local ---
echo "▸ Updating .env.local..."
sed -i '' \
  -e "s|^R2_ACCESS_KEY_ID=.*|R2_ACCESS_KEY_ID=$ACCESS_KEY_ID|" \
  -e "s|^R2_SECRET_ACCESS_KEY=.*|R2_SECRET_ACCESS_KEY=$SECRET_ACCESS_KEY|" \
  -e "s|^R2_BUCKET_NAME=.*|R2_BUCKET_NAME=$BUCKET_NAME|" \
  -e "s|^R2_ENDPOINT=.*|R2_ENDPOINT=$ENDPOINT|" \
  .env.local

echo ""
echo "✓ R2 setup complete."
echo "  Bucket:     $BUCKET_NAME"
echo "  Endpoint:   $ENDPOINT"
echo "  Vercel:     all 3 envs configured"
echo "  .env.local: updated"
