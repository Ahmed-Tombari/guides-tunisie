#!/usr/bin/env bash
# Runs every automated check in about a minute. No database, no internet and no real email account needed:
#   1. compiles the API (and one browser helper) into tests/.build
#   2. runs the unit suites against an in-memory stand-in for the database
#   3. boots the REAL NestJS application and exercises it over HTTP (login cookies, CSRF, roles, visitor journey…)
# Requires `pnpm install` first. Ports used: 4000 (API) and 4010 (fake email service).
set -u
cd "$(dirname "$0")/.."
ROOT=$PWD; T=$ROOT/tests; BUILD=$T/.build; API=$ROOT/apps/api
export SENT_FILE="$BUILD/sent.jsonl" FAIL_FLAG="$BUILD/FAIL"
rm -rf "$BUILD"; mkdir -p "$BUILD/web"

echo "▶ compiling…"
# Type errors about the not-yet-generated database client don't stop TypeScript from emitting, so they are ignored here;
# `pnpm --filter @gt/api build` is the strict type check.
(cd "$API" && pnpm exec tsc -p tsconfig.json --outDir "$BUILD" --rootDir src --noEmit false --declaration false >/dev/null 2>&1) || true
(cd "$ROOT/apps/web" && pnpm exec tsc src/lib/shrinkImage.ts --outDir "$BUILD/web" --module commonjs --target ES2021 --lib es2021,dom --skipLibCheck >/dev/null 2>&1) || true
[ -f "$BUILD/main.js" ] && [ -f "$BUILD/web/shrinkImage.js" ] || { echo "compilation failed (did you run pnpm install?)"; exit 1; }

node "$T/fixtures/email-provider.js" & PROV=$!
APP=""
trap 'kill $PROV $APP 2>/dev/null' EXIT
sleep 1

fail=0
run() { # name command...
  local name=$1; shift
  local out; out=$("$@" 2>&1); local code=$?
  printf "  %-14s %s\n" "$name" "$(echo "$out" | tail -1)"
  if [ $code -ne 0 ]; then echo "$out" | grep -E "FAIL|CRASH|Error" | sed 's/^/      /'; fail=1; fi
}
if command -v cygpath >/dev/null 2>&1; then
  MIN="$(cygpath -w "$T/fixtures/stub-min");$(cygpath -w "$API/node_modules")"
  FULL="$(cygpath -w "$T/fixtures/stub-full");$(cygpath -w "$API/node_modules")"
else
  MIN="$T/fixtures/stub-min:$API/node_modules"
  FULL="$T/fixtures/stub-full:$API/node_modules"
fi

echo "▶ unit suites"
for s in security accounts email validation analytics slugs; do
  rm -f "$SENT_FILE" "$FAIL_FLAG"
  NODE_PATH="$MIN" run "$s" node "$T/suites/$s.test.js"
done
run shrink node "$T/suites/shrink.test.js"

echo "▶ real API over HTTP"
rm -f "$SENT_FILE" "$FAIL_FLAG"
NODE_PATH="$FULL" \
JWT_SECRET=test-jwt ANALYTICS_SECRET=asecret CRON_SECRET=csecret REVALIDATION_SECRET=rsecret WEB_URL=http://localhost:3999 \
EMAIL_API_KEY=k EMAIL_FROM="W <w@x.tn>" EMAIL_API_URL=http://127.0.0.1:4010/send NOTIFY_EMAIL=walid@owner.tn PORT=4000 \
  node "$BUILD/main.js" >"$BUILD/app.log" 2>&1 & APP=$!
for i in $(seq 1 40); do curl -s -o /dev/null localhost:4000/api/v1/health && break; sleep 0.5; done
NODE_PATH="$MIN" run http node "$T/suites/http.test.js"

echo
[ $fail -eq 0 ] && echo "✔ all checks passed" || echo "✘ some checks failed"
exit $fail
