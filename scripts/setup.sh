#!/bin/bash
# Buddash.ai — Setup: apply migration + seed dispensaries
# Usage: SUPABASE_SERVICE_ROLE_KEY=xxx bash scripts/setup.sh
set -e

PROJECT_REF="sgpjawczdwekcdximzsb"
SUPABASE_URL="https://sgpjawczdwekcdximzsb.supabase.co"
SERVICE_KEY="${SUPABASE_SERVICE_ROLE_KEY}"

if [ -z "$SERVICE_KEY" ]; then
  echo "❌  SUPABASE_SERVICE_ROLE_KEY is required"
  echo ""
  echo "Get it at:"
  echo "  https://supabase.com/dashboard/project/${PROJECT_REF}/settings/api"
  echo "  → Section: 'Project API keys' → 'service_role' (secret)"
  echo ""
  echo "Usage:"
  echo "  SUPABASE_SERVICE_ROLE_KEY=your_key bash scripts/setup.sh"
  exit 1
fi

echo "╔══════════════════════════════════════╗"
echo "║   Buddash.ai Setup                   ║"
echo "╚══════════════════════════════════════╝"
echo ""

# ── Step 1: Apply migration via Supabase Management API ──────────────────────
echo "1/2  Applying migration..."

SQL_FILE="supabase/migrations/20260306_orders_staffing.sql"

# Use the Supabase Management API to run the migration
# This requires a PAT — try supabase CLI first, fall back to guidance
if command -v supabase &>/dev/null && supabase projects list --token "" 2>&1 | grep -q "${PROJECT_REF}"; then
  supabase db push --project-ref "${PROJECT_REF}"
  echo "✓  Migration applied via supabase CLI"
else
  # Apply via psql using the Supabase connection pooler
  # The DB password for Supabase is the same as the service role key for postgres user
  DB_URL="postgresql://postgres.${PROJECT_REF}:${SERVICE_KEY}@aws-0-us-east-1.pooler.supabase.com:6543/postgres"

  if command -v psql &>/dev/null; then
    psql "${DB_URL}" -f "${SQL_FILE}" && echo "✓  Migration applied via psql" || {
      echo "⚠️  psql failed. Apply migration manually:"
      echo "   1. Open: https://supabase.com/dashboard/project/${PROJECT_REF}/sql/new"
      echo "   2. Paste contents of: ${SQL_FILE}"
      echo "   3. Click Run"
      echo ""
      echo "   Continuing with seed..."
    }
  else
    echo "⚠️  Neither supabase CLI (logged in) nor psql available."
    echo "   Apply migration manually:"
    echo "   1. Open: https://supabase.com/dashboard/project/${PROJECT_REF}/sql/new"
    echo "   2. Paste the contents of: ${SQL_FILE}"
    echo "   3. Click Run"
    echo ""
    read -p "   Press Enter once done, or Ctrl+C to abort..."
  fi
fi

echo ""

# ── Step 2: Seed dispensaries ─────────────────────────────────────────────────
echo "2/2  Seeding SW Michigan dispensaries..."
SUPABASE_SERVICE_ROLE_KEY="${SERVICE_KEY}" \
VITE_SUPABASE_URL="${SUPABASE_URL}" \
  npx tsx src/data/runSeed.ts

echo ""
echo "╔══════════════════════════════════════╗"
echo "║  ✓  Setup complete!                  ║"
echo "╚══════════════════════════════════════╝"
echo ""
echo "Remaining manual step:"
echo "  Set VITE_ZEUS_API_URL=https://api.opulentbots.com in Lovable:"
echo "  Project Settings → Environment Variables"
echo ""
