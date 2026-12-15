/**
 * Title: The bar comes and goes with the tab itself, not when the old tab's card leaves the page
 *
 * Purpose: Pin plan 111's pick (board 10 tab 3, h1-A, "The bar is there from Main's first moment"). On the Deck the old
 * tab stays on the page about five frames while it slides away (plan111-P111-M10-CARD-UNMOUNT-FRAMES.json), and the bar
 * waited for its card to go, so the question box jumped up 56 points. Here the old tab is kept drawn after the switch:
 * the bar must be in the very same drawing as the new tab, and gone in the same drawing as the way back. Drawings are
 * caught by a watcher that looks after each one is put on the page, before React's follow-up drawings. Also: the cards of
 * the Ollama tab and of the Settings tab, a card folded away, a job that ends while its old card is still sliding off,
 * and an old tab leaving after the person has come straight back.
 *
 * Used for: JobBar.tsx, JobCard.tsx (`useJobFaceInSight`), runningJobs.ts.
 *
 * Does not: know Steam's slide or the Deck's heights; the Deck row reads the question box frame by frame.
 */
import React, { useLayoutEffect } from "react";
import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { JobBar } from "./JobBar";
import { JobCard } from "./JobCard";
import { endJob, publishJob, resetRunningJobsForTests, runningJob, type JobFace } from "./runningJobs";

const FACE: JobFace = { title: "Updating AI & models", stoppingTitle: "Stopping the update", line1: "Working", line2: "", sites: "From ollama.com", fraction: 0.2 };
const bar = () => document.querySelector<HTMLElement>("[data-bonsai-job-bar]");

/** What was on the page at the end of each switch's own drawing. */
let drawn: { tab: string; bar: boolean }[] = [];
function Watcher({ tab }: { tab: string }): null {
  useLayoutEffect(() => {
    drawn.push({ tab, bar: bar() !== null });
  }, [tab]);
  return null;
}

/** The tabs box as index.tsx draws it, with `pages` the tabs on the page: the current one and any still sliding away. */
function Panel({ tab, pages, folded = false }: { tab: string; pages: string[]; folded?: boolean }): React.ReactElement {
  return (
    <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={tab}>
      {pages.map((page) => (
        <div key={page} data-bonsai-tab-panel={page.split("#")[0]}>
          {page === "main" || folded || !runningJob("job") ? null : (
            <JobCard job={runningJob("job")!} cancelLabel="Cancel the job" cancelNavRef={{ current: null }} onMoveUp={() => true} onMoveDown={() => true} />
          )}
        </div>
      ))}
      <JobBar activeTab={tab} />
      <Watcher tab={tab} />
    </div>
  );
}

beforeEach(() => {
  resetRunningJobsForTests();
  drawn = [];
  publishJob("job", FACE, vi.fn(), Date.now() - 5000);
});

describe("switching tabs during a download", () => {
  for (const home of ["ollama", "settings"]) {
    it(`from the card's tab (${home}) to Main: the bar is in Main's first drawing, with the old card still on the page`, () => {
      const view = render(<Panel tab={home} pages={[home]} />);
      expect(bar()).toBeNull();
      view.rerender(<Panel tab="main" pages={[home, "main"]} />);
      expect(document.querySelector("[data-bonsai-job-card]")).not.toBeNull();
      expect(drawn.at(-1)).toEqual({ tab: "main", bar: true });
      // The old tab has slid away: nothing changes.
      view.rerender(<Panel tab="main" pages={["main"]} />);
      expect(bar()).not.toBeNull();
    });
  }

  it("straight back while the old card is still there: the bar is gone in that first drawing, and stays gone when the old page leaves", () => {
    const view = render(<Panel tab="ollama" pages={["ollama#1"]} />);
    view.rerender(<Panel tab="main" pages={["ollama#1", "main"]} />);
    expect(bar()).not.toBeNull();
    view.rerender(<Panel tab="ollama" pages={["ollama#1", "main", "ollama#2"]} />);
    expect(drawn.at(-1)).toEqual({ tab: "ollama", bar: false });
    view.rerender(<Panel tab="ollama" pages={["ollama#2"]} />);
    expect(document.querySelector("[data-bonsai-job-card]")).not.toBeNull();
    expect(bar()).toBeNull();
  });

  it("back on a freshly built tab: never left with both the card and the bar, nor with neither", () => {
    const view = render(<Panel tab="main" pages={["main"]} />);
    expect(bar()).not.toBeNull();
    view.rerender(<Panel tab="ollama" pages={["main", "ollama"]} />);
    expect(document.querySelector("[data-bonsai-job-card]")).not.toBeNull();
    expect(bar()).toBeNull();
  });

  it("the card's section folded shut: its tab is the current one, but the bar shows", () => {
    const view = render(<Panel tab="main" pages={["main"]} />);
    view.rerender(<Panel tab="ollama" pages={["ollama"]} folded />);
    expect(bar()).not.toBeNull();
  });

  it("a job ending while its old card is still sliding away says how it ended on the bar", () => {
    const view = render(<Panel tab="ollama" pages={["ollama"]} />);
    view.rerender(<Panel tab="main" pages={["ollama", "main"]} />);
    act(() => endJob("job", { tone: "ok", title: "Update finished", sentence: "Updated." }));
    expect(bar()?.textContent).toContain("Update finished");
  });
});
