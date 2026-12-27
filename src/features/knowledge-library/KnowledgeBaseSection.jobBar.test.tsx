/**
 * Title: The library download on the card and on the bar
 *
 * Purpose: Check how the knowledge library's download shows while it runs: the card on the tab, the bar at the
 * bottom of the panel when the tab is away, and Cancel on either one, with the result read within a second.
 * Each block below says what it pins.
 *
 * Used for: KnowledgeBaseSection.tsx and the bar that follows the download.
 *
 * Does not: walk the tab with the D-pad (OllamaTab.kbJobWalk.test.tsx does) or move the ring
 * (KnowledgeBaseSection.cardRing.test.tsx does). The fake clock of the second block is started and stopped
 * inside that block's own describe, so the first block never runs on it.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KnowledgeBaseSection, resetKbDownloadInFlightForTests } from "./KnowledgeBaseSection";
import { JobBar } from "../downloads/JobBar";
import {
  getRpcCallLog,
  ragCorpusStatusFixture,
  resetFakeDeckyRpc,
  setRpcHandler,
} from "../../test-harness/fakeDeckyRpc";
import { beginKbLibraryJob, kbLibraryDoneSentence, resetKbLibraryJobForTests } from "./knowledgeLibraryJob";

// Title: The library download follows you: the bar while the card is out of sight, and gone when you are back
//
// Purpose: Pin, for the knowledge library, what the download shows when you leave the tab: a download is pressed and the card shows; leave the tab (the section goes away) and the bar at the
// bottom of the panel shows the download with its Cancel; come back and the bar goes; Cancel from the bar stops the
// download; a download that ends while you are away is read by the job itself (no section is on screen to read it),
// the bar says how it ended and the section, when it is back, says the library is installed.
//
// Does not: walk the tab with the D-pad (OllamaTab.kbJobWalk.test.tsx does).
{
  const MIB = 1024 * 1024;
  const BAR = "[data-bonsai-job-bar]";
  const BAR_CANCEL = "Cancel: Updating the knowledge base";
  let backend: "idle" | "running" | "done" | "cancelled" | "failed" = "idle";

  const section = () => (
    <KnowledgeBaseSection
      useLocalKnowledgeBase={true}
      setUseLocalKnowledgeBase={() => {}}
      ragCorpusVersion="2026.09.26"
      ollamaIp="127.0.0.1"
      ollamaLocalOnDeck={true}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => close()}
    />
  );

  /** The tabs box as index.tsx draws it: the Ollama tab's body (or nothing, on another tab) and the bar after it. */
  function Panel({ onOllama }: { onOllama: boolean }) {
    return (
      <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={onOllama ? "ollama" : "settings"}>
        {onOllama ? section() : <div>another tab</div>}
        <JobBar />
      </div>
    );
  }

  const bar = () => document.querySelector<HTMLElement>(BAR);
  const cancelCalls = () => getRpcCallLog().filter((c) => c.method === "cancel_rag_corpus_download");
  const wait = (ms: number) => act(async () => new Promise<void>((r) => setTimeout(r, ms)));

  async function pressUpdate() {
    fireEvent.click(await screen.findByText("Update"));
    await screen.findByLabelText("Cancel the knowledge base download");
  }

  describe("the library download on the card and the bar", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
      backend = "idle";
      setRpcHandler("get_rag_corpus_status", () => {
        if (backend === "running") {
          return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26", phase: "running", done: false, stage: "download", bytes_downloaded: 62 * MIB, bytes_total: 210 * MIB });
        }
        if (backend === "done") return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.30", phase: "done", done: true, use_local_knowledge_base: true, corpus_path: "/x" });
        if (backend === "cancelled") return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26", phase: "cancelled", done: true, error: "Cancelled." });
        if (backend === "failed") return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26", phase: "failed", done: true, error: "HTTP Error 503" });
        return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26" });
      });
      setRpcHandler("update_rag_corpus", () => {
        backend = "running";
        return { ok: true, updated: true, outcome: "download_started", version: "2026.09.30", accepted: true };
      });
    });
    afterEach(() => cleanup());

    it("shows the card while you are on the tab, and no bar", async () => {
      render(<Panel onOllama />);
      await pressUpdate();
      expect(screen.getByText("Updating the knowledge base")).toBeTruthy();
      expect(bar()).toBeNull();
    });

    it("leaving the tab brings the bar with the download and its Cancel; coming back takes it away", async () => {
      const view = render(<Panel onOllama />);
      await pressUpdate();
      view.rerender(<Panel onOllama={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      expect(bar()!.textContent).toContain("Updating the knowledge base");
      // The drawing's one line: how far, then how much.
      expect(bar()!.textContent).toContain("30% · 62 of 210 MB");
      expect(screen.getByLabelText(BAR_CANCEL)).toBeTruthy();
      view.rerender(<Panel onOllama />);
      await waitFor(() => expect(bar()).toBeNull());
      expect(screen.getByText("Updating the knowledge base")).toBeTruthy();
    });

    it("the done sentence is the same after a first download as after an update", () => {
      resetKbLibraryJobForTests();
      beginKbLibraryJob(false);
      const firstDownload = kbLibraryDoneSentence();
      resetKbLibraryJobForTests();
      beginKbLibraryJob(true);
      const update = kbLibraryDoneSentence();
      resetKbLibraryJobForTests();
      expect(update).toBe(firstDownload);
      expect(firstDownload).toBe("Knowledge base ready.");
    });

    it("Cancel from the bar stops the download, and the bar reads stopping", async () => {
      const view = render(<Panel onOllama />);
      await pressUpdate();
      view.rerender(<Panel onOllama={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      await wait(520);
      fireEvent.click(screen.getByLabelText(BAR_CANCEL));
      await waitFor(() => expect(cancelCalls()).toHaveLength(1));
      expect(bar()!.textContent).toContain("Stopping the download");
    });

    it("a download that ends while you are away is seen by the job itself: the bar says how it ended, and the tab is right when you return", async () => {
      const view = render(<Panel onOllama />);
      await pressUpdate();
      view.rerender(<Panel onOllama={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      backend = "done";
      await waitFor(() => expect(bar()?.textContent).toContain("Knowledge base download finished"), { timeout: 4000 });
      expect(bar()!.textContent).toContain("Knowledge base ready.");
      expect(screen.queryByLabelText(BAR_CANCEL)).toBeNull();
      view.rerender(<Panel onOllama />);
      expect(await screen.findByText(/version 2026\.09\.30/)).toBeTruthy();
      expect(screen.queryByLabelText("Cancel the knowledge base download")).toBeNull();
      expect(screen.getByText("Update")).toBeTruthy();
    });

    it("an update that fails while you are away is called an update on the bar, in plain words and with the error", async () => {
      const view = render(<Panel onOllama />);
      await pressUpdate();
      view.rerender(<Panel onOllama={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      backend = "failed";
      await waitFor(() => expect(bar()?.textContent).toContain("Knowledge base update failed"), { timeout: 4000 });
      expect(bar()!.textContent).toContain("The knowledge base could not be updated. HTTP Error 503");
    });

    it("a cancelled download that ends while you are away says so on the bar, without the red failure look", async () => {
      const view = render(<Panel onOllama />);
      await pressUpdate();
      view.rerender(<Panel onOllama={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      backend = "cancelled";
      await waitFor(() => expect(bar()?.textContent).toContain("Knowledge base download cancelled"), { timeout: 4000 });
      expect(bar()!.dataset.tone).toBe("quiet");
      expect(bar()!.textContent).toContain("Nothing was installed");
    });
  });
}

// Title: Cancel on the library download: the card shows the result within a second, on the tab and on the bar
//
// Purpose: Pin, at the level the Deck check reads, that a Cancel on the knowledge library's download is followed by
// fast reads of its status. The back end is faked as "running" until the Cancel and "cancelled" straight after; the
// card leaves "Stopping the download" within 400 ms of the press (not the 1.5 seconds of the routine read) and the
// Update button is back. Once with the section on screen (its own poll reads fast) and once with the tab away (the
// bar's Cancel; the follower reads fast).
//
// Does not: move the ring (KnowledgeBaseSection.cardRing.test.tsx pins where it goes when the card ends).
{
  const MIB = 1024 * 1024;
  const CANCEL = "Cancel the knowledge base download";
  const BAR_CANCEL = "Cancel: Updating the knowledge base";
  const BAR = "[data-bonsai-job-bar]";
  let backend: "idle" | "running" | "cancelled" = "idle";

  const section = () => (
    <KnowledgeBaseSection
      useLocalKnowledgeBase={true}
      setUseLocalKnowledgeBase={() => {}}
      ragCorpusVersion="2026.09.26"
      ollamaIp="127.0.0.1"
      ollamaLocalOnDeck={true}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => close()}
    />
  );
  function Panel({ onTab }: { onTab: boolean }) {
    return (
      <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={onTab ? "ollama" : "settings"}>
        {onTab ? section() : <div>another tab</div>}
        <JobBar />
      </div>
    );
  }

  const statusReads = () => getRpcCallLog().filter((c) => c.method === "get_rag_corpus_status").length;
  const advance = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  /** Moves the clock until the status has just been read, so the next routine read is a full 1.5 seconds away. */
  async function justAfterARead() {
    const before = statusReads();
    while (statusReads() === before) await advance(50);
  }

  async function startUpdate(view: ReturnType<typeof render>) {
    fireEvent.click(await screen.findByText("Update"));
    await screen.findByLabelText(CANCEL);
    await advance(600);
    return view;
  }

  describe("Cancel on the library download shows its result within a second", () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
      backend = "idle";
      setRpcHandler("get_rag_corpus_status", () => {
        if (backend === "running") {
          return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26", phase: "running", done: false, stage: "download", bytes_downloaded: 62 * MIB, bytes_total: 210 * MIB });
        }
        if (backend === "cancelled") return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26", phase: "cancelled", done: true, error: "Cancelled." });
        return ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26" });
      });
      setRpcHandler("update_rag_corpus", () => {
        backend = "running";
        return { ok: true, updated: true, outcome: "download_started", version: "2026.09.30", accepted: true };
      });
      // The back end stops the download at once: the next status read says so.
      setRpcHandler("cancel_rag_corpus_download", () => {
        backend = "cancelled";
        return { cancel_requested: true };
      });
    });
    afterEach(() => {
      cleanup();
      vi.useRealTimers();
    });

    it("on the tab: the card leaves Stopping within 400 ms and Update is back", async () => {
      await startUpdate(render(<Panel onTab />));
      await justAfterARead();
      fireEvent.click(screen.getByLabelText(CANCEL));
      expect(screen.getByText("Stopping the download")).toBeTruthy();
      await advance(400);
      expect(screen.queryByText("Stopping the download")).toBeNull();
      expect(screen.queryByLabelText(CANCEL)).toBeNull();
      expect(screen.getByText("Update")).toBeTruthy();
    });

    it("away from the tab: the bar leaves Stopping within 400 ms and says it was cancelled", async () => {
      const view = await startUpdate(render(<Panel onTab />));
      view.rerender(<Panel onTab={false} />);
      await advance(600);
      expect(document.querySelector(BAR)).not.toBeNull();
      await justAfterARead();
      fireEvent.click(screen.getByLabelText(BAR_CANCEL));
      expect(document.querySelector(BAR)!.textContent).toContain("Stopping the download");
      await advance(400);
      expect(document.querySelector(BAR)!.textContent).not.toContain("Stopping");
      expect(document.querySelector(BAR)!.textContent).toContain("Knowledge base download cancelled");
    });
  });
}
