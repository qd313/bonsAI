/**
 * Title: Where the highlight is when the library's removal ends
 *
 * Purpose: When "Removing the library…" ends, Remove goes and "Update knowledge base" turns into "Download knowledge
 * base". With the highlight on Remove nothing held it afterwards until one Down (on the Deck,
 * plan114-B46-LIBRARY-REMOVE.json). Read Steam's own ring (the `gpfocus` marker the stand-in moves only on Steam's
 * transfer) for each place the highlight may stand at that moment: on Remove it goes to Download; anywhere else it
 * stays; with the panel closed or the section gone nothing moves.
 *
 * Does not: know Steam's real timing, or run the real back end; the Deck row reads the ring after a real removal.
 */
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing({ toggleField: true }),
);

import { KnowledgeBaseSection, resetKbDownloadInFlightForTests } from "./KnowledgeBaseSection";
import { removeKbLibrary, resetKbRemovalForTests } from "./kbRemoval";
import { ragCorpusStatusFixture, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { putSteamRingOn, steamRingHolder } from "../../test-harness/steamRing";

const DOWNLOAD = "Download knowledge base";
let installed = true;
let finish: () => void = () => {};
let fail: () => void = () => {};

const view = () =>
  render(
    <>
      <button>Another control of the tab</button>
      <KnowledgeBaseSection
        useLocalKnowledgeBase={true}
        setUseLocalKnowledgeBase={() => {}}
        ragCorpusVersion="1.0.0"
        ollamaIp="127.0.0.1"
        ollamaLocalOnDeck={true}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
      />
    </>,
  );

const buttonOf = (words: string) => screen.getByText(words).closest("button") as HTMLButtonElement;
const ringText = () => {
  const el = steamRingHolder();
  return el ? (el.getAttribute("aria-label") ?? el.textContent ?? "").trim() : "(no ring)";
};
/** Past both of the hand-over's looks (0 ms and 150 ms). */
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 220)));

/** The library installed, the delete out and unanswered, "Removing the library…" on screen, the ring on `el`. */
async function removingWithRingOn(el: () => HTMLElement) {
  const out = view();
  await screen.findByText("Remove");
  await act(async () => removeKbLibrary());
  await screen.findByText("Removing the library…");
  act(() => putSteamRingOn(el()));
  return out;
}

async function end() {
  await act(async () => finish());
  await waitFor(() => expect(screen.queryByText("Remove")).toBeNull());
  await settle();
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetKbDownloadInFlightForTests();
  resetKbRemovalForTests();
  resetModalReturnFocusRegistry();
  resetNavFocusRegistry();
  installed = true;
  setRpcHandler("get_rag_corpus_status", () =>
    ragCorpusStatusFixture({ installed, corpus_version: installed ? "1.0.0" : "" }),
  );
  setRpcHandler(
    "remove_rag_corpus",
    () =>
      new Promise((resolve, reject) => {
        finish = () => {
          installed = false;
          resolve({ ok: true });
        };
        fail = () => reject(new Error("disk is read-only"));
      }),
  );
});
afterEach(() => {
  cleanup();
  delete (document as { visibilityState?: string }).visibilityState;
});

describe("the highlight when the library's removal ends", () => {
  it("on Remove, which goes away: it is on Download knowledge base, never on nothing", async () => {
    await removingWithRingOn(() => buttonOf("Remove"));
    await end();
    expect(steamRingHolder()).not.toBeNull();
    expect(buttonOf(DOWNLOAD).closest(".bonsai-settings-focus-btn-host")!.contains(steamRingHolder())).toBe(true);
  });

  it("on Update, which only changes its words: it stays on that button", async () => {
    await removingWithRingOn(() => buttonOf("Update knowledge base"));
    const update = buttonOf("Update knowledge base");
    await end();
    expect(steamRingHolder()).toBe(update);
    expect(update.textContent).toContain(DOWNLOAD);
  });

  it("on the switch above: it stays", async () => {
    await removingWithRingOn(() => screen.getByLabelText("Use local knowledge base"));
    await end();
    expect(ringText()).toBe("Use local knowledge base");
  });

  it("on a control outside the section: it stays", async () => {
    await removingWithRingOn(() => buttonOf("Another control of the tab"));
    await end();
    expect(ringText()).toBe("Another control of the tab");
  });

  it("the panel closed with the highlight left on Remove: nothing moves", async () => {
    await removingWithRingOn(() => buttonOf("Remove"));
    Object.defineProperty(document, "visibilityState", { get: () => "hidden", configurable: true });
    await end();
    expect(ringText()).toBe("(no ring)");
  });

  it("the person has left the tab, so the section is gone: nothing moves", async () => {
    const out = await removingWithRingOn(() => buttonOf("Remove"));
    out.rerender(<button>Another tab</button>);
    act(() => putSteamRingOn(screen.getByText("Another tab")));
    await act(async () => finish());
    await settle();
    expect(ringText()).toBe("Another tab");
  });

  it("the removal fails: the highlight stays on Remove", async () => {
    await removingWithRingOn(() => buttonOf("Remove"));
    const remove = buttonOf("Remove");
    await act(async () => fail());
    await settle();
    expect(steamRingHolder()).toBe(remove);
  });
});

/* The other way round: a first download ends, the card goes, and Update and Remove come. */
describe("the highlight when a first download ends", () => {
  it("on the card's Cancel, which goes away: it is on Update knowledge base", async () => {
    installed = false;
    let running = true;
    setRpcHandler("get_rag_corpus_status", () =>
      running
        ? ragCorpusStatusFixture({ phase: "running", done: false, stage: "download", bytes_downloaded: 1, bytes_total: 2 })
        : ragCorpusStatusFixture({ installed: true, corpus_version: "1.0.0", phase: "done", done: true }),
    );
    view();
    const cancel = await screen.findByLabelText("Cancel the library download");
    act(() => putSteamRingOn(cancel));
    running = false;
    await screen.findByText("Remove", {}, { timeout: 8000 });
    await waitFor(() => expect(ringText()).toContain("Update knowledge base"));
  }, 20000);
});
