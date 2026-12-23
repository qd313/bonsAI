/**
 * Title: A turn of the event loop after every case, for a file whose long walks never wait
 *
 * Purpose: Such a file can work for over 60 seconds on a full PC without its worker hearing from vitest, which then
 * ends the run with "Timeout calling onTaskUpdate" although every case passed. Awaiting a promise is not enough.
 *
 * Used for: a test file that calls it once, at its top. Not for the shared setup: the extra turn also lets animation
 * frames a case left behind run, and in other files they fail on things jsdom lacks.
 *
 * Does not: help a single case that runs over 60 seconds by itself.
 */
import { afterEach } from "vitest";

/* The real one, taken before any test can put a pretend clock in its place. */
const realSetImmediate = setImmediate;

export function yieldAfterEachCase(): void {
  afterEach(() => new Promise<void>((done) => realSetImmediate(done)));
}
