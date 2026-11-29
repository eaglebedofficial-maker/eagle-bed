#!/usr/bin/env bash
# Prepares the vendored Claude SEO plugin (.claude/skills/seo) in a fresh container:
# builds its private Python venv and points Playwright at the pre-installed Chromium
# (cdn.playwright.dev is blocked by the network policy, so it cannot download its own).
# Usage: bash tools/seo/bootstrap.sh
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SEO="$ROOT/.claude/skills/seo"
CLI="$SEO/scripts/claude-seo"
[ -x "$CLI" ] || { echo "claude-seo not found at $CLI"; exit 1; }
if ! "$CLI" doctor 2>/dev/null | grep -q "Runtime: ready"; then
  "$CLI" setup --skip-browser || true
fi
PY="$SEO/.venv/bin/python"
[ -x "$PY" ] || { echo "venv missing"; exit 1; }
mkdir -p "$SEO/ms-playwright"
for loc in $(PLAYWRIGHT_BROWSERS_PATH="$SEO/ms-playwright" "$PY" -m playwright install --dry-run chromium 2>/dev/null \
    | awk '/Install location/{print $3}'); do
  name=$(basename "$loc"); base=${name%-*}
  src=$(ls -d /opt/pw-browsers/${base}-[0-9]* 2>/dev/null | sort -V | tail -1)
  if [ -n "$src" ] && [ ! -e "$loc" ]; then ln -sfn "$src" "$loc"; fi
done
"$PY" -I -c 'import json,sys;p=sys.argv[1];s=json.load(open(p));s["browser_ready"]=True;json.dump(s,open(p,"w"),indent=2)' "$SEO/runtime-state.json" || true
"$CLI" doctor
