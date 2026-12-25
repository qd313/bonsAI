#!/usr/bin/env bash
# Title: Run every landing check on one copy of the repo
#
# Purpose: Run all the checks a landing needs on the repo copy you name, with the parts that do not depend on
# each other side by side: first the light checks together, then the screen tests alone (they use every core),
# then the back-end tests in groups (scripts/py_parts.py). It says which check failed and keeps every log.
#
# Used for: after helpers' commits are picked onto the working branch (scripts/land_lane.sh with LAND_STAGE=pick
# and LAND_STAGE=regen), and for the baseline at a session's starting commit
# (docs/agents/bug-wave-runbook.md, "Landing").
#
# Solves: running the checks one after the other takes far longer, and running the screen tests beside anything
# else on a busy PC ends in time-outs. A screen run that fails once is tried again on only the files that need
# it (scripts/screen_retry.py), so a slow machine does not send the whole set round again.
#
# Does not: pick, commit or push anything, resolve a conflict, or touch the Deck. It runs the full screen and
# back-end sets, so a helper must not run it before a commit.
#
# Usage: bash scripts/land_checks.sh <folder> [log-folder]
#   <folder>      the repo copy to check
#   [log-folder]  where the logs go; default <folder>/.scratch/land-checks-<short hash>
#   LAND_LIGHT=1  (environment) somebody else is using this PC, a game or other helpers: the same checks with
#                 fewer workers at once, lower priority, and 90 s time-outs for a screen test or its hooks
#                 instead of the ones in vitest.config.ts
# Exit codes: 1 a precondition failed, 3 a check failed.
REPO="${1:?usage: land_checks.sh <folder> [log-folder]}"
# The helper scripts come from beside this one, so a copy that does not have them yet can still be checked.
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
L="${2:-}"
case "$L" in ''|/*|[A-Za-z]:*) ;; *) L="$PWD/$L" ;; esac
cd "$REPO" || exit 1
HASH=$(git rev-parse --short HEAD) || exit 1
L="${L:-$PWD/.scratch/land-checks-$HASH}"; mkdir -p "$L" || exit 1
SW=(); PW=9; if [ "${LAND_LIGHT:-}" = 1 ]; then SW=(-- --maxWorkers=6 --testTimeout=90000 --hookTimeout=90000); PW=4; renice -n 10 -p $$ >/dev/null 2>&1; fi
fail=0
one() { local n=$1; shift; ( "$@" > "$L/$n.log" 2>&1; echo $? > "$L/$n.exit" ) & }
rm -f "$L"/*.exit "$L/screen-first.log"
one tsc npx tsc --noEmit
one build npm run build
one focus node scripts/check-focus-patterns.mjs
one headers python scripts/check_headers.py --level full
one ratchet python scripts/ratchet.py check
one growth python scripts/growth_limit.py
one closed python scripts/closed_rows_check.py
one toc python scripts/docs_toc.py --check
one settings python scripts/settings_list.py --check
wait
# By itself: it writes src/types/rpcMethods.ts, and Windows refuses that while the type check or the build reads the file.
one mcp npm run mcp:validate; wait
one screen npm test "${SW[@]}"; wait
# Red once: only the files that failed (or that may have made vitest's own message time out) run again, by themselves, and all must pass.
# Anything else that is wrong with the first run (screen_retry.py says FULL) means the whole set runs again.
if [ "$(cat "$L/screen.exit")" != 0 ]; then
  cp "$L/screen.log" "$L/screen-first.log"; AGAIN=$(python "$SELF/screen_retry.py" "$L/screen-first.log"); echo "SCREEN TESTS FAILED ONCE, again: $AGAIN"
  if [ "$AGAIN" = FULL ]; then one screen npm test "${SW[@]}"; else one screen npx vitest run $AGAIN --maxWorkers=2 --testTimeout=90000 --hookTimeout=90000; fi; wait
fi
one backend python "$SELF/py_parts.py" --repo . --workers $PW --groups 40 --log "$L/py"; wait
for f in "$L"/*.exit; do n=$(basename "$f" .exit); c=$(cat "$f"); [ "$c" = 0 ] && echo "$n OK" || { echo "$n FAIL ($c), see $L/$n.log"; fail=1; }; done
grep -aE "Tests +[0-9]+|Test Files" "$L"/screen-first.log "$L"/screen.log 2>/dev/null; tail -3 "$L/backend.log"; git status --short | head -5
[ $fail = 0 ] && echo "ALL CHECKS PASSED at $HASH" || { echo "CHECKS FAILED at $HASH"; exit 3; }
