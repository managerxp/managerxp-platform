#!/usr/bin/env bash
# Deploy the managerxp.com website on the VPS:  bash deploy-website.sh
#
# The server only runs what is on GitHub, so it is reset to origin/develop
# rather than pulled. A plain `git pull` stops whenever a tracked file was
# edited on the server (usually package-lock.json, rewritten by `npm install`
# or `npm audit fix`). Untracked and ignored files (.env, node_modules, dist,
# uploads) are not touched. Never run `npm install` or `npm audit fix` here:
# fix dependencies in the repo and deploy again.
set -euo pipefail
cd "$(dirname "$0")"

git fetch origin develop
if ! git diff --quiet; then
  echo "Discarding server-side edits to tracked files:"
  git diff --stat
fi
git reset --hard origin/develop

cd frontend
npm ci
npm run build   # also prerenders every public page into dist/

echo "Website built at $(git rev-parse --short HEAD)."
