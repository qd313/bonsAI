#!/usr/bin/env node
// The film command (plan 108e, lane F1): films one Deck check while the controller rig presses.
// Run by hand:
//   node scripts/deck_film_check.mjs --plan 108e --row P108E-FILM-WALK --seconds 60
//   node scripts/deck_film_check.mjs --plan 108e --row <ROW> --seconds <N> [--quality compressed|full] [--ledger <file>]
//
// It starts scripts/record-deck.sh (game mode) as a child, asks the Deck once a second, for at most 30
// seconds, whether the recorder is running, and prints exactly one line on standard output when it is:
//   READY <time>
// The one who presses starts on that line. Everything else it says goes to standard error. When the take
// ends, the film moves from recordings/ to the workshop's test-evidence/ folder as plan<plan>-<ROW>.mkv,
// with plan<plan>-<ROW>-film.json beside it (the READY time, the end time, seconds, quality, bytes, the
// recorder's result line, and with --ledger the rig calls made inside the window, read from the rig's own
// run-log file, which the rig tools write under runs/ledger/ in their project).
//
// Limits: --seconds at most 180 at compressed quality and 30 at full (the Deck keeps the film in memory
// until it is copied off), at least 5. --plan and --row hold only letters, digits and dashes. The Deck's
// address is DECK_IP (and DECK_USER) from .env, the way scripts/record-deck.sh takes it.
//
// Exit codes: 0 filmed, 1 something went wrong after the start, 2 did not start (a refused option, no
// workshop folder, no Deck address), 3 the recorder never started on the Deck, 4 nothing on the screen
// moved so no frames came (no film is made; that is an answer, not a break).
//
// After any take that does not end in a filed film (Ctrl-C, no recorder, a still screen, a failure) it waits
// for the Deck's recorder to end (at most 200 seconds; a second Ctrl-C skips the wait) and then removes the
// unfinished recording and its two small notes files from the Deck's memory disk, saying what it cleaned.
// This command never presses anything. Tests: scripts/deck_film_check.test.mjs (stand-ins, never the Deck).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, runFilm, makeDefaultDeps, USAGE, EXIT_DID_NOT_START } from "./lib/deckFilm.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");

export async function main(argv, { repoRoot = REPO_ROOT, env = process.env, deps = null } = {}) {
  // A refused option must end the run before the Deck's address is read or anything is started.
  const parsed = parseArgs(argv);
  if (!parsed.ok) {
    console.error(`${parsed.message} Nothing was started.`);
    console.error(`Usage: ${USAGE}`);
    return EXIT_DID_NOT_START;
  }
  let realDeps = deps;
  if (!realDeps) {
    try {
      realDeps = makeDefaultDeps({ repoRoot, env });
    } catch (err) {
      console.error(`${err.message} Nothing was started.`);
      return EXIT_DID_NOT_START;
    }
  }
  return runFilm(argv, realDeps);
}

if (path.resolve(process.argv[1] ?? "") === __filename) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code ?? 0),
    (err) => {
      console.error(err);
      process.exit(1);
    },
  );
}
