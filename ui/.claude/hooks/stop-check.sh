#!/usr/bin/env bash
# Stop hook: before Claude finishes, run kit checks when design/src has uncommitted changes.
# Generated files (src/index.ts, custom-elements.json) are refreshed first, so only real failures
# are reported. Exit 2 returns the failures to Claude; a repeated stop is allowed to avoid loops.

input=$(cat)
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR" || exit 0
[ -z "$(git status --porcelain -- design/src)" ] && exit 0

npm --prefix design run --silent exports >/dev/null 2>&1
npm --prefix design run --silent manifest >/dev/null 2>&1

if ! output=$(npm --prefix design run --silent check 2>&1); then
  printf 'npm run check failed in design/:\n%s\n' "$(printf '%s' "$output" | tail -n 40)" >&2
  exit 2
fi
