/**
 * Title: X stops nothing; only A on a Cancel button stops a long job (plan 107, lane X2; board 6 tab 7, pick C)
 * Purpose: Pin the maintainer's pick at the level the Deck check looks at: with a download running, X pressed
 *          anywhere (inside any tab, on the bar's Cancel, on the job card's Cancel) leaves the download running and
 *          the press unclaimed, so Steam does with it what it does anywhere else; A on the bar's Cancel and on the
 *          card's Cancel stops the job; neither Cancel carries the small X sign any more. Before this, X cancelled
 *          the job from anywhere in every tab but Main, and both Cancels showed an X beside the word.
 * Used for: TabBodyFocusRoot.tsx, JobBar.tsx, JobCard.tsx, runningJobs.ts.
 * Solves: X is pressed the way Steam delivers it: the ringed element's X handler (`onSecondaryButton`), then each
 *         container's around it, until one claims it (steamRing.tsx keeps the handlers on the elements).
 * Does not: Prove what Steam itself does with an X nobody claims: the Deck check reads that nothing stops.
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  return { ...stubs, Focusable: SteamRingFocusable };
});

import type { SteamEl } from "../../test-harness/steamRing";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import type { BonsaiTabId } from "../plugin-shell/tabTitles";
import { JobBar } from "./JobBar";
import { JobCard } from "./JobCard";
import { publishJob, resetRunningJobsForTests, runningJob } from "./runningJobs";

const BAR_CANCEL = "Cancel: Updating AI & models";
const TABS: BonsaiTabId[] = ["search", "ollama", "settings", "permissions", "developer", "about"];
const cancel = vi.fn(() => Promise.resolve({}));
const wait = (ms: number) => act(async () => new Promise<void>((r) => setTimeout(r, ms)));

/** X as Steam delivers it: the element's X handler, then each container's, until one claims the press. */
function pressX(from: Element): { claimed: boolean; prevented: boolean } {
  const out = { claimed: false, prevented: false };
  const evt = { preventDefault: () => void (out.prevented = true), stopPropagation: () => {} };
  act(() => {
    for (let el: Element | null = from; el && !out.claimed; el = el.parentElement) {
      const h = (el as SteamEl).__nav?.onSecondaryButton;
      if (h && h(evt) === true) out.claimed = true;
    }
  });
  return out;
}

/** The tabs box on `tab`: the tab's body (in its tab-body root, as index.tsx draws every tab but Main), then the bar. */
function Tabs({ tab }: { tab: string }) {
  const stop = (
    <button type="button" aria-label="A stop in the tab">
      stop
    </button>
  );
  return (
    <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={tab}>
      <div className="Tabs_TabContentsScroll">{tab === "main" ? stop : <TabBodyFocusRoot id={tab as BonsaiTabId}>{stop}</TabBodyFocusRoot>}</div>
      <JobBar activeTab={tab} />
    </div>
  );
}

beforeEach(() => {
  resetNavFocusRegistry();
  resetRunningJobsForTests();
  cancel.mockClear();
  publishJob("ollama-setup", { title: "Updating AI & models", stoppingTitle: "Stopping the update", line1: "Downloading model 1 of 2", line2: "", sites: "From ollama.com", fraction: 0.4 }, cancel, Date.now() - 2000);
});
afterEach(() => cleanup());

describe("X with a download running", () => {
  for (const tab of ["main", ...TABS]) {
    it(`on ${tab}: X inside the tab and X on the bar's Cancel leave the download running, and the press is Steam's`, async () => {
      render(<Tabs tab={tab} />);
      await wait(520);
      for (const from of [screen.getByLabelText("A stop in the tab"), screen.getByLabelText(BAR_CANCEL)]) {
        expect(pressX(from), `X on "${from.getAttribute("aria-label")}"`).toEqual({ claimed: false, prevented: false });
      }
      expect(cancel).not.toHaveBeenCalled();
      expect(runningJob("ollama-setup")?.stopping).toBe(false);
      expect(screen.getByLabelText(BAR_CANCEL).textContent).toBe("Cancel");
    });
  }

  it("X on the job card's Cancel leaves the download running too", async () => {
    render(<JobCard job={runningJob("ollama-setup")!} cancelLabel="Cancel local Ollama setup" cancelNavRef={{ current: null }} onMoveUp={() => false} onMoveDown={() => false} />);
    await wait(520);
    expect(pressX(screen.getByLabelText("Cancel local Ollama setup"))).toEqual({ claimed: false, prevented: false });
    expect(cancel).not.toHaveBeenCalled();
  });
});

describe("A on a Cancel button still stops the job", () => {
  for (const tab of ["main", ...TABS]) {
    it(`on ${tab}: A on the bar's Cancel stops the download`, async () => {
      render(<Tabs tab={tab} />);
      await wait(520);
      fireEvent.click(screen.getByLabelText(BAR_CANCEL));
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(runningJob("ollama-setup")?.stopping).toBe(true);
    });
  }

  it("A on the job card's Cancel stops the download", () => {
    render(<JobCard job={runningJob("ollama-setup")!} cancelLabel="Cancel local Ollama setup" cancelNavRef={{ current: null }} onMoveUp={() => false} onMoveDown={() => false} />);
    fireEvent.click(screen.getByLabelText("Cancel local Ollama setup"));
    expect(cancel).toHaveBeenCalledTimes(1);
  });
});

describe("no X sign beside Cancel", () => {
  it("not on the bar, on any tab, nor when the bar is not told its tab", () => {
    for (const tab of ["main", ...TABS, undefined]) {
      const view = render(<JobBar activeTab={tab} />);
      expect(screen.getByLabelText(BAR_CANCEL).textContent, String(tab)).toBe("Cancel");
      expect(document.querySelector(".bonsai-job-key"), String(tab)).toBeNull();
      view.unmount();
    }
  });

  it("not on the job card", () => {
    render(<JobCard job={runningJob("ollama-setup")!} cancelLabel="Cancel local Ollama setup" cancelNavRef={{ current: null }} onMoveUp={() => false} onMoveDown={() => false} />);
    expect(screen.getByLabelText("Cancel local Ollama setup").textContent).toBe("Cancel");
    expect(document.querySelector(".bonsai-job-key")).toBeNull();
  });
});
