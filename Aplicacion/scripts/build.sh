#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/render.mjs
mkdir -p dist/server dist/.openai dist/drizzle
cp worker/index.js dist/server/index.js
if [ -f .openai/hosting.json ]; then
  cp .openai/hosting.json dist/.openai/hosting.json
else
  echo '{}' > dist/.openai/hosting.json
fi
cp drizzle/*.sql dist/drizzle/
