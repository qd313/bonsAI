/**
 * Title: How long the bar says how a download ended: 2 seconds for a cancel, 4 for a finished one
 *
 * Purpose: Pin plan 111's pick (board 10 tab 3, h2-A, "The bar stays about 2 seconds"). Read on the drawn bar with the
 * clock moved by hand: the cancelled words are there at 1.7 seconds and gone by 2.4 (the Deck check's own window); a
 * finished job's words keep their 4 seconds; a failed one's stay until its card is seen.
 *
 * Used for: JobBar.tsx, runningJobs.ts (`endJob`).
 *
 * Does not: press Cancel or ask a back end; each job's own tests pin that its cancel ends in the quiet tone.
 */
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { JobBar } from "./JobBar";
import { endJob, publishJob, type JobResult } from "./runningJobs";

const bar = () => document.querySelector<HTMLElement>("[data-bonsai-job-bar]");
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

/** The bar on Main as a running job ends with `tone`. */
function end(tone: JobResult["tone"]): void {
  publishJob("job", { title: "Downloading the knowledge base", stoppingTitle: "Stopping the download", line1: "", line2: "", sites: "", fraction: 0.4 }, () => {});
  render(<JobBar activeTab="main" />);
  act(() => endJob("job", { tone, title: "How it ended", sentence: "The reason." }));
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("how long the bar says how a job ended", () => {
  it("a cancel: still there at 1.7 seconds, the bar gone by 2.4", () => {
    end("quiet");
    pass(1700);
    expect(bar()?.textContent).toContain("How it ended");
    pass(700);
    expect(bar()).toBeNull();
  });

  it("a finished job: still there at 3.9 seconds, gone just after 4", () => {
    end("ok");
    pass(3900);
    expect(bar()?.textContent).toContain("How it ended");
    pass(200);
    expect(bar()).toBeNull();
  });

  it("a failed job stays", () => {
    end("bad");
    pass(60_000);
    expect(bar()?.textContent).toContain("How it ended");
  });
});
