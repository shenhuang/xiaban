#!/usr/bin/env bash
# Read-only release checks. Start a local static server separately.
set -euo pipefail
cd "$(dirname "$0")/.."
site=${SITE:-http://127.0.0.1:8080/}
git diff --check
git diff --cached --check
if [[ -n ${BASE_REF:-} ]]; then
  base=$(git rev-parse --verify --end-of-options "$BASE_REF^{commit}")
  git diff --check "$base" --
  node _build/build.mjs --check --base "$base"
else
  node _build/build.mjs --check
fi
"${FONT_PYTHON:-python3}" _build/font.py --check
node _build/verify-site.mjs "$site" "$@"
node _build/smoke.mjs "$site"
