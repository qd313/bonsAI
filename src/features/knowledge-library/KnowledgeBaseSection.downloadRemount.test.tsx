/**
 * Title: What the library section shows around a download that finishes or starts after a rebuild
 *
 * Purpose: Check two cases where the screen is rebuilt while a download is in play: the "Use local knowledge
 * base" switch reads on after the download finishes, and the library's status follows a download that starts in
 * a copy of the section that was already replaced. Each block below says what it pins.
 *
 * Used for: KnowledgeBaseSection.tsx, the download notice and the place picker (both stood in for here).
 *
 * Does not: run the real back end or Decky.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { KnowledgeBaseSection, resetKbDownloadInFlightForTests } from "./KnowledgeBaseSection";
import { mountScreen, rebuild, setUpWorld, switchIsOn, world } from "../../test-harness/kbSwitchWorld";
import { ragCorpusStatusFixture, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";

const hoisted = vi.hoisted(() => ({
  releaseNotice: null as null | ((go: boolean) => void),
  picker: null as null | { onPick: (p: string, s: string) => void },
}));

vi.mock("../downloads/downloadNotice", () => ({
  confirmDownload: () => new Promise<boolean>((resolve) => (hoisted.releaseNotice = resolve)),
}));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  return {
    ...stubs,
    showModal: (el: { props: { onPick: (p: string, s: string) => void } }) => {
      hoisted.picker = el.props;
      return { Close: () => {}, Update: () => {} };
    },
  };
});

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

// Title: After a library download finishes, "Use local knowledge base" reads on, as the file does
//
// Purpose: Pin plan 93 block C part 2, round 3 (workshop:test-evidence/plan93-P93-K1-KB-SWITCH-try2.json). On the
// Deck, after Remove and then Download, the back end saved the switch on, but the screen still read OFF, also
// after leaving the tab and returning, until a Text size change a minute later. The mirror of the Remove
// fix: the switch is read from the settings hook, the box that picks the place rebuilds the screen and the
// hook with it, and the hook is refilled from the note taken as the box opened (which says "off"). These
// tests use the real hook, the real note and a stand-in disk, rebuild the screen as the box closes, let the
// download finish afterwards, and read the switch.
//
// Does not: run the real back end or Decky; the notice and the place picker are stood in for.
{
  /** Download, a place chosen, the box closing (the screen is rebuilt), the notice saying yes. */
  async function downloadThroughRebuiltScreen() {
    mountScreen();
    fireEvent.click(await screen.findByText("Download knowledge base"));
    await waitFor(() => expect(hoisted.picker).not.toBeNull());
    act(() => hoisted.picker!.onPick("~/.bonsai/rag", "internal"));
    await waitFor(() => expect(hoisted.releaseNotice).not.toBeNull());
    act(() => rebuild());
    expect(await screen.findByText("Download knowledge base")).toBeTruthy();
    await act(async () => hoisted.releaseNotice!(true));
    await waitFor(() => expect(screen.getByText("Downloading the library")).toBeTruthy());
  }

  describe("after Download, with the switch read from the settings hook and the box rebuilding the screen", () => {
    beforeEach(() => {
      resetKbDownloadInFlightForTests();
      setUpWorld({ installed: false });
      hoisted.releaseNotice = null;
      hoisted.picker = null;
    });

    it("reads on when the download finishes after the rebuild", async () => {
      await downloadThroughRebuiltScreen();
      expect(switchIsOn()).toBe(false);
      act(() => world.finishDownload());
      await waitFor(() => expect(screen.getByText("Update knowledge base")).toBeTruthy(), { timeout: 5000 });
      await waitFor(() => expect(switchIsOn()).toBe(true), { timeout: 3000 });
      await act(() => new Promise<void>((r) => setTimeout(r, 600)));
      expect(switchIsOn()).toBe(true);
      expect(world.disk.use_local_knowledge_base).toBe(true);
    });
  });
}

// Title: The library's status follows a download that starts after the screen was rebuilt
//
// Purpose: Pin plan 76 lane 2 round 3, bug 3 (roadmap: 'After reinstalling the library, its status
// reads "Not installed" for about a minute, then shows a leftover "100% Downloading... Cancel" row';
// workshop:test-evidence/plan76-P76-KB-BOX-RING-RETURN.json). With internet downloads off, the download
// notice first saves the permission and only then says yes -- and closing its box rebuilds the Ollama
// tab before that. The download therefore started in the copy of the section that was already gone;
// the new copy had read "Not installed" a moment earlier and had nothing telling it a download began,
// so it neither showed "Downloading..." nor polled, until something unrelated made it read again. A
// download that starts now tells every section on screen, and each one shows it and follows it to the
// end (where "Installed" appears and the Downloading/Cancel row goes).
//
// Does not: run the real back end; the status reads are stood in for.
{
  const section = () => (
    <KnowledgeBaseSection
      useLocalKnowledgeBase={true}
      setUseLocalKnowledgeBase={() => {}}
      ragCorpusVersion=""
      ollamaIp="127.0.0.1"
      ollamaLocalOnDeck={true}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => close()}
    />
  );

  describe("a download that starts in a section that was already replaced", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
      hoisted.releaseNotice = null;
      hoisted.picker = null;
    });

    it("shows Downloading in the section now on screen, then Installed with no Cancel row", async () => {
      let backend: "idle" | "running" | "done" = "idle";
      setRpcHandler("get_rag_corpus_status", () =>
        backend === "idle"
          ? ragCorpusStatusFixture()
          : backend === "running"
            ? ragCorpusStatusFixture({ phase: "running", done: false, bytes_total: 100, bytes_downloaded: 50, progress_pct: 50 })
            : ragCorpusStatusFixture({ installed: true, corpus_version: "2026.09.26", phase: "done", done: true }),
      );
      setRpcHandler("start_rag_corpus_download", () => {
        backend = "running";
        return { accepted: true };
      });

      // The first copy: Download, the location picker, a place chosen; the notice's box opens.
      const first = render(section());
      fireEvent.click(await screen.findByText("Download knowledge base"));
      await waitFor(() => expect(hoisted.picker).not.toBeNull());
      act(() => hoisted.picker!.onPick("~/.bonsai/rag", "internal"));
      await waitFor(() => expect(hoisted.releaseNotice).not.toBeNull());

      // The box closing rebuilds the tab: a new copy reads "Not installed" while the notice still waits.
      first.unmount();
      render(section());
      expect(await screen.findByText("Download knowledge base")).toBeTruthy();

      // The notice says yes; the download starts (in the old copy's own code).
      await act(async () => hoisted.releaseNotice!(true));
      await waitFor(() => expect(screen.getByText("Downloading the library")).toBeTruthy());
      expect(screen.getByLabelText("Cancel the library download")).toBeTruthy();

      backend = "done";
      await waitFor(() => expect(screen.getByText("Update knowledge base")).toBeTruthy(), { timeout: 5000 });
      expect(screen.queryByLabelText("Cancel the library download")).toBeNull();
      expect(screen.queryByText("Downloading the library")).toBeNull();
      expect(screen.getByText(/Installed/)).toBeTruthy();
    });
  });
}
