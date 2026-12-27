/**
 * Title: The first-time setup's card and the download bar, as the panel turns between tabs
 *
 * Purpose: Plan 111, the bar's first moment (board 10 tab 3, h1-A). A card counts only on its own tab, so on the way
 * from the Ollama tab to Main this card must say it is there before the page paints, or the bar would flash beside it;
 * and on the way from Main to another tab it must stop counting at once, while Main is still sliding away.
 *
 * Used for: FirstRunSetupCard.tsx (the effect that tells downloads/runningJobs.ts), JobBar.tsx.
 *
 * Does not: share a file with FirstRunSetupCard.test.tsx, whose stopped clock upsets React's own pauses between a
 * drawing and what follows it; this file runs on the real clock.
 */
import { useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FirstRunSetupCardOrEmpty } from "./FirstRunSetupCard";
import { beginFirstRunSetup, resetFirstRunSetupForTests } from "./firstRunSetupStore";
import { setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { JobBar } from "../downloads/JobBar";
import { JobCard } from "../downloads/JobCard";
import { runningJob } from "../downloads/runningJobs";
import { noteOllamaSetupStatus, OLLAMA_SETUP_JOB } from "../ai-connection/ollamaSetupJob";

const running = () => ({ phase: "running", stage: "pull", profile: "tier1_essentials", accepted: true, pull_step: 1, total_pull_steps: 2, current_tag: "gemma4:e2b-it-qat" });
const card = () => document.querySelector("[data-bonsai-first-run-card]")?.textContent ?? "";

beforeEach(() => {
  resetFirstRunSetupForTests();
  setRpcHandler("get_local_ollama_setup_status", running);
});
afterEach(() => act(() => resetFirstRunSetupForTests()));

describe("the first-time setup's card and the bar, turning tabs", () => {
  /** The tabs box on `tab`: Main with this card, and the Ollama tab's own card while that tab is still on the page. */
  function Panel({ tab, ollama, slow = false }: { tab: string; ollama: boolean; slow?: boolean }) {
    return (
      <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={tab}>
        {ollama ? (
          <div data-bonsai-tab-panel="ollama">
            <JobCard job={runningJob(OLLAMA_SETUP_JOB)!} cancelLabel="Cancel it" cancelNavRef={{ current: null }} onMoveUp={() => true} onMoveDown={() => true} />
          </div>
        ) : null}
        {tab === "ollama" ? null : (
          <div key="main" data-bonsai-tab-panel="main">
            <FirstRunSetupCardOrEmpty>{null}</FirstRunSetupCardOrEmpty>
          </div>
        )}
        <JobBar activeTab={tab} />
        {slow ? <SlowDrawing /> : null}
      </div>
    );
  }

  /** A drawing that takes 20 ms, as one can on the Deck: React then lets the page paint before its plain effects run. */
  function SlowDrawing() {
    useLayoutEffect(() => {
      for (const from = performance.now(); performance.now() - from < 20; );
    });
    return null;
  }

  it("from the Ollama tab to Main during the setup: the bar is never on the page beside this card, not for one drawing", async () => {
    noteOllamaSetupStatus(running() as never, "ready");
    beginFirstRunSetup(["voice"]);
    // Drawn without act(), which would run every follow-up at once: the watcher sees the page as each drawing leaves it.
    const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
    const was = env.IS_REACT_ACT_ENVIRONMENT;
    env.IS_REACT_ACT_ENVIRONMENT = false;
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host);
    const barDrawn: boolean[] = [];
    const watch = new MutationObserver(() => barDrawn.push(host.querySelector("[data-bonsai-job-bar]") !== null));
    try {
      root.render(<Panel tab="ollama" ollama slow />);
      await vi.waitFor(() => expect(host.querySelector("[data-bonsai-job-card]")).not.toBeNull());
      watch.observe(host, { childList: true, subtree: true });
      root.render(<Panel tab="main" ollama slow />);
      await vi.waitFor(() => expect(card()).toContain("Setting up the AI on this Deck"));
      await new Promise((done) => setTimeout(done, 50));
      expect(barDrawn.length).toBeGreaterThan(0);
      expect(barDrawn).not.toContain(true);
    } finally {
      watch.disconnect();
      root.unmount();
      await new Promise((done) => setTimeout(done, 50));
      host.remove();
      env.IS_REACT_ACT_ENVIRONMENT = was;
    }
  });

  it("from Main to another tab during the setup: the bar is there while Main is still sliding away", () => {
    noteOllamaSetupStatus(running() as never, "ready");
    beginFirstRunSetup(["voice"]);
    const view = render(<Panel tab="main" ollama={false} />);
    expect(document.querySelector("[data-bonsai-job-bar]")).toBeNull();
    view.rerender(<Panel tab="settings" ollama={false} />);
    expect(card()).toContain("Setting up the AI on this Deck");
    expect(document.querySelector("[data-bonsai-job-bar]")).not.toBeNull();
  });
});
