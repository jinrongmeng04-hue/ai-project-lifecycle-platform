#!/usr/bin/env bash
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(pwd)}"

if [ ! -f .env ]; then
  printf 'DATABASE_URL="file:./dev.db"\n' > .env
fi

npm install
npm run db:generate
npx prisma db push --accept-data-loss
npm run db:seed
