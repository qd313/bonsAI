/**
 * Title: The knowledge library section's plain facts
 *
 * Purpose: Check what the library section draws for one library state: the download card and its Cancel, the
 * game count on the installed line, the meaning-search hint when the Ollama address is https, the drawings on
 * the Update and Remove buttons, and the whole button labels at the Large text size. Each block below says
 * what it pins.
 *
 * Used for: KnowledgeBaseSection.tsx, KnowledgeBaseButtonLabel.tsx.
 *
 * Does not: walk the D-pad or prove where the ring lands (the other KnowledgeBaseSection.*.test.tsx files do);
 * run the real back end, which is stood in for.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { KnowledgeBaseSection, resetKbDownloadInFlightForTests } from "./KnowledgeBaseSection";
import {
  getRpcCallLog,
  ragCorpusStatusFixture,
  resetFakeDeckyRpc,
  setRpcHandler,
} from "../../test-harness/fakeDeckyRpc";
import { withTextScale } from "../../shared/text-size/chatTextSize";
import { makeFontSizeReader } from "../../test-harness/settledFontSize";
import { buildScopebaseSection } from "../../styles/sections/scopeBase";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

// Behavior tests for the knowledge-base Cancel path, which sits on the shared job card.
//
// The corpus download is ~5 GB and the backend has always had a cancel event;
// nothing in the UI set it, so a download could only be escaped by closing the
// plugin. These assert what a user can do, not how the row is built: while a
// download runs the job card stands in for the buttons and its Cancel is the one
// stop the row has, a press stops the download once, a Cancel that does not land
// puts the button back, and the card says how far the download is and where it
// comes from.
{
  function renderSection() {
    return render(
      <KnowledgeBaseSection
        useLocalKnowledgeBase={false}
        setUseLocalKnowledgeBase={() => {}}
        ragCorpusVersion=""
        ollamaIp="192.168.1.100"
        ollamaLocalOnDeck={true}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
      />,
    );
  }

  /**
   * Drives the component into its downloading state through the same path a user
   * takes: with a corpus installed the primary button runs an update, and an
   * accepted update is what starts the progress polling. The alternative entry —
   * a first download — goes through a storage-picker modal, which is more setup
   * for the same state.
   */
  const MIB = 1024 * 1024;
  const CANCEL = "Cancel the knowledge base download";
  /** What the back end says once the update's download has started. */
  let running = false;

  async function startDownloadViaUpdate() {
    running = false;
    setRpcHandler("get_rag_corpus_status", () =>
      ragCorpusStatusFixture({
        installed: true,
        corpus_version: "1.0.0",
        ...(running ? { phase: "running", done: false, stage: "download", bytes_downloaded: 62 * MIB, bytes_total: 210 * MIB } : {}),
      }),
    );
    setRpcHandler("update_rag_corpus", () => {
      running = true;
      return { ok: true, updated: true, outcome: "download_started", version: "2026.09.30", accepted: true };
    });
    const view = renderSection();
    const primary = await screen.findByText("Update");
    fireEvent.click(primary);
    await screen.findByLabelText(CANCEL);
    return view;
  }

  const cancelCalls = () => getRpcCallLog().filter((c) => c.method === "cancel_rag_corpus_download");
  /** A Cancel in the first half second after the start is ignored (a double press cannot start and stop at once). */
  const pastTheGuard = () => act(async () => new Promise<void>((r) => setTimeout(r, 520)));

  describe("KnowledgeBaseSection cancel", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
    });

    it("shows the job card with Cancel while a download is running, and no buttons beside it", async () => {
      await startDownloadViaUpdate();

      expect(screen.getByLabelText(CANCEL)).toBeTruthy();
      // The card stands in for the whole row: no Update, no Remove, no disabled "Downloading…".
      expect(screen.getByText("Updating the knowledge base")).toBeTruthy();
      expect(screen.queryByText("Update")).toBeNull();
      expect(screen.queryByText("Remove")).toBeNull();
      expect(screen.queryByText("Downloading…")).toBeNull();
    });

    it("says what it is doing, how far, and where the download comes from", async () => {
      await startDownloadViaUpdate();

      await screen.findByText("Downloading the files");
      expect(screen.getByText("62 of 210 MB")).toBeTruthy();
      expect(screen.getByText("From huggingface.co or github.com")).toBeTruthy();
      expect(document.querySelector<HTMLElement>(".bonsai-job-progress__fill")!.style.width).toBe("29.5%");
    });

    it("asks the backend to stop the download when Cancel is pressed, and the card says it is stopping", async () => {
      await startDownloadViaUpdate();
      await pastTheGuard();

      fireEvent.click(screen.getByLabelText(CANCEL));

      await waitFor(() => expect(cancelCalls()).toHaveLength(1));
      expect(screen.getByText("Stopping the download")).toBeTruthy();
    });

    it("does not stop a download in the first half second, so a double press cannot start and stop it", async () => {
      await startDownloadViaUpdate();

      fireEvent.click(screen.getByLabelText(CANCEL));

      expect(cancelCalls()).toHaveLength(0);
    });

    it("does not fire a second cancel while the first is still pending", async () => {
      await startDownloadViaUpdate();
      await pastTheGuard();

      fireEvent.click(screen.getByLabelText(CANCEL));
      fireEvent.click(screen.getByLabelText(CANCEL));

      await waitFor(() => expect(cancelCalls()).toHaveLength(1));
      expect(cancelCalls()).toHaveLength(1);
    });

    it("puts Cancel back and says so when the stop request is refused", async () => {
      await startDownloadViaUpdate();
      setRpcHandler("cancel_rag_corpus_download", () => {
        throw new Error("could not reach the back end");
      });
      await pastTheGuard();

      fireEvent.click(screen.getByLabelText(CANCEL));

      expect(await screen.findByText("Could not stop. Try again.")).toBeTruthy();
      expect(screen.getByLabelText(CANCEL).textContent).toContain("Cancel");
    });

    it("shows Remove rather than Cancel when no download is running", async () => {
      setRpcHandler("get_rag_corpus_status", () =>
        ragCorpusStatusFixture({ installed: true, corpus_version: "1.0.0" }),
      );
      renderSection();

      await screen.findByText("Remove");
      expect(screen.queryByLabelText(CANCEL)).toBeNull();
    });

    it("reads a cancelled download as cancelled, not as a failure", async () => {
      // The backend records the unwinding exception in `error` even when the user
      // asked for the stop, so the raw text must not surface as a red failure.
      setRpcHandler("get_rag_corpus_status", () =>
        ragCorpusStatusFixture({
          phase: "cancelled",
          done: true,
          error: "Cancelled.",
          installed: false,
        }),
      );
      renderSection();

      await screen.findByText(/Download cancelled/);
      expect(screen.queryByText("Cancelled.")).toBeNull();
    });

    it("still surfaces a real download failure", async () => {
      setRpcHandler("get_rag_corpus_status", () =>
        ragCorpusStatusFixture({
          phase: "failed",
          done: true,
          error: "Manifest unreachable.",
          installed: false,
        }),
      );
      renderSection();

      await screen.findByText("Manifest unreachable.");
      expect(screen.queryByText(/Download cancelled/)).toBeNull();
    });
  });

  /*
   * Closing the storage picker is a Decky modal close, which remounts the tab's content. The download
   * ran on, but the remounted section had forgotten it: no poll, one status read taken before the
   * install finished, and "Not installed" for 37 s and more on the Deck
   * (workshop:test-evidence/plan64-TWO-TAPS-DOWNLOAD-try2.json). A remount is simulated here by unmounting
   * the section and rendering a fresh one while the download is still "running".
   */
  describe("KnowledgeBaseSection after the tab is rebuilt mid-download", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
    });

    function statusThatFinishesOnRead(n: number, before: Record<string, unknown>) {
      let reads = 0;
      return () => {
        reads += 1;
        return reads < n
          ? ragCorpusStatusFixture(before)
          : ragCorpusStatusFixture({ installed: true, done: true, phase: "done", corpus_version: "2026.09.18" });
      };
    }

    it("keeps checking a download started before the rebuild, and shows Installed when it lands", async () => {
      const first = await startDownloadViaUpdate();
      first.unmount();

      // The rebuilt section's first read comes before the install finished, as on the Deck.
      setRpcHandler("get_rag_corpus_status", statusThatFinishesOnRead(2, { installed: false, done: false, phase: "idle" }));
      renderSection();

      await screen.findByText(/Installed/, undefined, { timeout: 4000 });
      expect(screen.queryByText(/Not installed/)).toBeNull();
    });

    it("picks up a download the back end reports as running, with no marker left from before", async () => {
      setRpcHandler("get_rag_corpus_status", statusThatFinishesOnRead(2, { installed: false, done: false, phase: "running" }));
      renderSection();

      await screen.findByText(/Installed/, undefined, { timeout: 4000 });
    });
  });
}

// Title: The installed line, and the gray line under it that says what is inside
// Purpose: Pin this: "Installed — version X", then "Notes on 38 games, and tips for Steam, Linux and Proton."
//          with the real number. No number from the back end: "Notes on games, ...". Not installed: no gray line.
// Used for: KnowledgeBaseSection.tsx (the lines under the use switch) and whatIsInside.ts.
// Does not: Test the counting itself (tests/test_rag_corpus_status.py).
{
  function renderWith(extra: Record<string, unknown>) {
    setRpcHandler("get_rag_corpus_status", () =>
      ragCorpusStatusFixture({ installed: true, corpus_version: "2026.10.17", ...extra }),
    );
    return render(
      <KnowledgeBaseSection
        useLocalKnowledgeBase={true}
        setUseLocalKnowledgeBase={() => {}}
        ragCorpusVersion="2026.10.17"
        ollamaIp="127.0.0.1"
        ollamaLocalOnDeck={true}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
      />,
    );
  }

  describe("the installed line and what is inside", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
    });

    const inside = (words: string) => `Notes on ${words}, and tips for Steam, Linux and Proton.`;

    it("puts the number of games in the gray line, not after the version", async () => {
      renderWith({ game_count: 38, section_count: 414 });
      expect(await screen.findByText(inside("38 games"))).toBeTruthy();
      expect(screen.getByText(/version 2026\.10\.17$/)).toBeTruthy();
    });

    it("says '1 game' for one", async () => {
      renderWith({ game_count: 1 });
      expect(await screen.findByText(inside("1 game"))).toBeTruthy();
    });

    it("says 'games' with no number when the back end sends none", async () => {
      renderWith({});
      expect(await screen.findByText(inside("games"))).toBeTruthy();
    });

    it("has no gray line when nothing is installed", async () => {
      renderWith({ installed: false });
      expect(await screen.findByText(/Not installed/)).toBeTruthy();
      expect(screen.queryByText(/tips for Steam, Linux and Proton/)).toBeNull();
    });
  });
}

// With an https Ollama address in the field, the meaning-search hint does not offer that address
// ("Install nomic-embed-text on https://..."); it says to use an http:// address first. A plain
// address is still named as before (0.6.0 security review, finding 7).
{
  function section(ollamaIp: string) {
    return (
      <KnowledgeBaseSection
        useLocalKnowledgeBase={true}
        setUseLocalKnowledgeBase={() => {}}
        ragCorpusVersion="1.0.0"
        ollamaIp={ollamaIp}
        ollamaLocalOnDeck={false}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
      />
    );
  }

  describe("meaning-search hint and the Ollama address", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
      setRpcHandler("get_rag_corpus_status", () =>
        ragCorpusStatusFixture({
          installed: true,
          corpus_version: "1.0.0",
          embeddings_populated: true,
          embed_model_available: false,
        }),
      );
    });

    it("does not name an https address as somewhere to install the model", async () => {
      render(section("https://127.0.0.1:11434"));
      await screen.findByText(/Use an http:\/\/ Ollama address/);
      expect(screen.queryByText(/on https:\/\/127\.0\.0\.1/)).toBeNull();
    });

    it("still names a plain address", async () => {
      render(section("192.168.1.50:11434"));
      await screen.findByText(/on 192\.168\.1\.50:11434/);
    });
  });
}

// Title: Icons on the knowledge-base action buttons
//
// Purpose: Pin the icons on the "Update" and "Remove" buttons. Both buttons were text only
// while the buttons around them carry a small icon. A person looking at the section should see a drawing beside "Update" and
// beside "Remove", and the words must stay exactly as they were.
//
// Does not: prove the D-pad route (the section's own focus tests do that, unchanged) or how the
// icon looks on the Deck screen.
{
  async function renderInstalled() {
    setRpcHandler("get_rag_corpus_status", () =>
      ragCorpusStatusFixture({ installed: true, corpus_version: "1.0.0" }),
    );
    render(
      <KnowledgeBaseSection
        useLocalKnowledgeBase={true}
        setUseLocalKnowledgeBase={() => {}}
        ragCorpusVersion="1.0.0"
        ollamaIp="127.0.0.1"
        ollamaLocalOnDeck={true}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
      />,
    );
  }

  describe("knowledge base action buttons", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
    });

    it("draws an icon beside the words on Update and on Remove, words unchanged", async () => {
      await renderInstalled();
      for (const label of ["Update", "Remove"]) {
        const text = await screen.findByText(label);
        const button = text.closest("button") ?? text.closest(".bonsai-settings-focus-btn");
        expect(button, label).not.toBeNull();
        expect(button!.querySelector("svg"), `${label} has an icon`).not.toBeNull();
        expect(button!.textContent).toBe(label);
      }
    });
  });
}

// Title: The knowledge-base buttons keep their whole label at Large
// Purpose: On the Deck at Large the Ollama tab's "Update" button showed
//          "Update knowledge bas": the words are one line, cut off by the button. Now the words may wrap to a
//          second line, and two lines of the Large size must fit inside the button's fixed height. jsdom has no
//          layout, so this works the fit out from what the button is told: no `nowrap`, no ellipsis, the words
//          allowed to shrink (min-width 0) with the icon not, and the button's height minus its border and
//          padding at least two lines of the settled Large font size at the label's line height. Checked for the
//          label before the library is installed ("Download", the longer one) and after
//          ("Update"), and for Remove.
// Used for: KnowledgeBaseSection.tsx, KnowledgeBaseButtonLabel.tsx.
// Does not: Measure the label's real width: whether it needs the second line is the Deck check (Ollama tab at
//           Large, the section open).
{
  function renderAtLarge(installed: boolean) {
    setRpcHandler("get_rag_corpus_status", () => ragCorpusStatusFixture({ installed, corpus_version: installed ? "1.0.0" : "" }));
    render(
      <div className="bonsai-scope" style={withTextScale({}, "large")}>
        <KnowledgeBaseSection
          useLocalKnowledgeBase={true}
          setUseLocalKnowledgeBase={() => {}}
          ragCorpusVersion="1.0.0"
          ollamaIp="127.0.0.1"
          ollamaLocalOnDeck={true}
          onBeforeDeckyModal={() => {}}
          onCompleteDeckyModalClose={(close) => close()}
        />
      </div>,
    );
  }

  /** The button around `words`, checked to show every line of them at Large. */
  function expectWholeLabel(words: string) {
    const text = screen.getByText(words);
    const button = text.closest("button") as HTMLButtonElement;
    expect(button, words).toBeTruthy();
    const style = button.style;
    expect(style.whiteSpace, `${words} may wrap`).not.toBe("nowrap");
    expect(style.textOverflow, `${words} is not cut with an ellipsis`).not.toBe("ellipsis");
    expect(parseFloat(text.style.minWidth), `${words} may shrink`).toBe(0);
    expect(text.style.overflowWrap, `${words} never breaks inside a word`).not.toMatch(/anywhere|break-word/);
    expect(text.style.wordBreak).not.toBe("break-all");
    const lineHeight = Number(text.style.lineHeight);
    expect(lineHeight).toBeGreaterThan(0);
    const font = makeFontSizeReader("")(text);
    const [padV] = style.padding.split(" ").map((p) => parseFloat(p));
    const room = parseFloat(style.height) - 2 /* the border */ - 2 * padV!;
    expect(room, `${words}: two lines at Large (${(2 * font * lineHeight).toFixed(1)}) fit in ${room}`).toBeGreaterThanOrEqual(2 * font * lineHeight);
  }

  describe("knowledge base buttons at Large", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
    });

    it("Update knowledge base and Remove show every line of their words", async () => {
      renderAtLarge(true);
      await screen.findByText("Update");
      expectWholeLabel("Update");
      expectWholeLabel("Remove");
    });

    it("Remove stays one whole word in the 93-wide box the Deck measured at Large (not Remov / e)", async () => {
      renderAtLarge(true);
      const text = await screen.findByText("Remove");
      const button = text.closest("button") as HTMLButtonElement;
      // Marked one word: it cannot wrap at all, so it cannot split.
      expect(text.style.whiteSpace).toBe("nowrap");
      // And the word, the 16 icon and the 6 gap fit between the button's border and side padding. The word is
      // estimated generously (0.65 of the font size a letter, bold), since jsdom cannot measure it.
      const font = makeFontSizeReader("")(text);
      const [, padH] = button.style.padding.split(" ").map((p) => parseFloat(p));
      const room = 93 - 2 - 2 * padH! - 16 - 6;
      expect(room, `the word needs about ${(6 * 0.65 * font).toFixed(1)} of ${room}`).toBeGreaterThanOrEqual(6 * 0.65 * font);
    });

    it("the Update / Remove row leaves the highlight its room above and below", async () => {
      renderAtLarge(true);
      const row = (await screen.findByText("Update")).closest(".bonsai-settings-bleed") as HTMLElement;
      /* How far the highlight stands outside its button, read off the rule that draws it. */
      const ring = buildScopebaseSection().match(/focus-btn:focus-visible \{\s*outline: (\d+)px[^}]*?outline-offset: (\d+)px/)!;
      const reach = Number(ring[1]) + Number(ring[2]);
      expect(reach).toBe(4);
      expect(parseFloat(row.style.paddingTop) || 0).toBeGreaterThanOrEqual(reach);
      expect(parseFloat(row.style.paddingBottom) || 0).toBeGreaterThanOrEqual(reach);
    });

    it("Download knowledge base (not installed yet) shows every line of its words", async () => {
      renderAtLarge(false);
      await screen.findByText("Download");
      expectWholeLabel("Download");
    });
  });
}
