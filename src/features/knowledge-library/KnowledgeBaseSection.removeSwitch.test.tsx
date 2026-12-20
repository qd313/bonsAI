/**
 * Title: Removing the library turns "Use local knowledge base" off
 *
 * Purpose: Check that the switch reads off after Remove, on the screen that is there afterwards, both when the
 * section holds its own copy of the switch and when the value comes from the plugin's settings hook. Each block
 * below says what it pins.
 *
 * Used for: KnowledgeBaseSection.tsx and the settings hook that holds the switch.
 *
 * Does not: run the real back end or Decky (tests/test_remove_rag_corpus_settings.py pins what the back end
 * writes); the box and its rebuild are stood in for.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { KnowledgeBaseSection, resetKbDownloadInFlightForTests } from "./KnowledgeBaseSection";
import { drawConfirmBox } from "../../test-harness/confirmBoxProbe";
import { ragCorpusStatusFixture, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { mountScreen, rebuild, setUpWorld, settle, switchIsOn, world } from "../../test-harness/kbSwitchWorld";

const hoisted = vi.hoisted(() => ({ box: null as unknown }));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  return {
    ...stubs,
    showModal: (el: unknown) => {
      hoisted.box = el;
      return { Close: () => {}, Update: () => {} };
    },
  };
});

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

// Title: Removing the library turns "Use local knowledge base" off on the screen that is there afterwards
//
// Purpose: Pin plan 93 block C part 2 (workshop:test-evidence/plan93-P90-SEARCH-KB.json). The Remove box says
// Remove turns the switch off, and the back end does write it off in settings.json, but on the Deck the
// switch read "on" before and after. Closing the box rebuilds the Ollama tab (lessons-learned.md,
// 'Closing a Decky popup rebuilds the tab behind it'), and the delete takes a few seconds, so the answer
// comes back to a copy of the section that is already gone; its setter reached nothing the person can see.
// These tests remove through the real box with the section thrown away and rebuilt as the box closes, with
// the delete finishing afterwards, and read the switch of the copy on screen.
//
// Does not: run the real back end (tests/test_remove_rag_corpus_settings.py pins what it writes).
{
  /** The plugin's settings state, as the tab above the section holds it; the section only gets the setter. */
  function Screen({ startOn }: { startOn: boolean }) {
    const [on, setOn] = useState(startOn);
    return (
      <KnowledgeBaseSection
        useLocalKnowledgeBase={on}
        setUseLocalKnowledgeBase={setOn}
        ragCorpusVersion="1.0.0"
        ollamaIp="127.0.0.1"
        ollamaLocalOnDeck={true}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
      />
    );
  }

  /** What the switch reads, off the page (the stub switch keeps `checked` as a property, not an attribute). */
  const switchIsOn = () =>
    Boolean((document.querySelector('[label="Use local knowledge base"]') as unknown as { checked?: boolean })?.checked);

  const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));

  /** Open the Remove box on a first copy; the delete is held until the test lets it finish. */
  async function removeWithCopyThrownAway(mountReplacementWhen: "before" | "after") {
    let finishDelete: () => void = () => {};
    setRpcHandler("get_rag_corpus_status", () => ragCorpusStatusFixture({ installed: true, corpus_version: "1.0.0" }));
    setRpcHandler("remove_rag_corpus", () => new Promise((resolve) => (finishDelete = () => resolve({ ok: true }))));
    const first = render(<KnowledgeBaseSection
      useLocalKnowledgeBase={true}
      setUseLocalKnowledgeBase={() => {}}
      ragCorpusVersion="1.0.0"
      ollamaIp="127.0.0.1"
      ollamaLocalOnDeck={true}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => {
        // Decky closing the box: the tab is thrown away and built again (a copy that is told nothing).
        first.unmount();
        if (mountReplacementWhen === "before") render(<Screen startOn={true} />);
        close();
      }}
    />);
    fireEvent.click(await screen.findByText("Remove"));
    await waitFor(() => expect(hoisted.box).not.toBeNull());
    drawConfirmBox(hoisted.box).pressAction();
    await settle();
    return {
      finish: async () => {
        finishDelete();
        await settle();
        await settle();
      },
    };
  }

  describe("after Remove, the switch on screen", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetKbDownloadInFlightForTests();
      hoisted.box = null;
    });

    it("reads off when the tab was rebuilt before the delete finished", async () => {
      const removal = await removeWithCopyThrownAway("before");
      expect(switchIsOn()).toBe(true);
      await removal.finish();
      await waitFor(() => expect(switchIsOn()).toBe(false));
    });

    it("reads off when the tab is built only after the delete finished", async () => {
      const removal = await removeWithCopyThrownAway("after");
      await removal.finish();
      render(<Screen startOn={true} />);
      await waitFor(() => expect(switchIsOn()).toBe(false));
    });

    it("is left alone when nothing was removed", async () => {
      setRpcHandler("get_rag_corpus_status", () => ragCorpusStatusFixture({ installed: true, corpus_version: "1.0.0" }));
      render(<Screen startOn={true} />);
      await screen.findByText("Remove");
      await settle();
      expect(switchIsOn()).toBe(true);
    });
  });
}

// Title: After Remove, the switch reads off when its value comes from the plugin's settings hook
//
// Purpose: Pin plan 93 block C part 2, round 2 (workshop:test-evidence/plan93-P93-K1-KB-SWITCH.json). The first
// fix told the section on screen, and the Deck still showed the switch ON for 30 s and after leaving the tab,
// while settings.json said off. The switch does not live in the section: it is read from the settings hook
// above the tab, and a box rebuilds that hook too. The hook that comes back is filled from the note taken as
// the box opened (bonsaiSessionSurvival.ts), and that note still says "on". So these tests use the real hook,
// the real note, and a back end stand-in with a "disk", and read the switch the section draws.
//
// Does not: run the real back end or Decky; the box and its rebuild are stood in for (as afterBoxHarness does).
{
  async function pressRemove() {
    fireEvent.click(await screen.findByText("Remove"));
    await waitFor(() => expect(hoisted.box).not.toBeNull());
    drawConfirmBox(hoisted.box).pressAction();
    await settle();
  }

  async function finishRemoval() {
    world.finishDelete();
    await settle();
    await settle();
  }

  describe("after Remove, with the switch read from the settings hook and the box rebuilding the screen", () => {
    beforeEach(() => {
      resetKbDownloadInFlightForTests();
      setUpWorld({ installed: true });
      hoisted.box = null;
    });

    it("reads off when the delete finishes first and the screen is rebuilt from the note afterwards", async () => {
      mountScreen();
      await waitFor(() => expect(switchIsOn()).toBe(true));
      await pressRemove();
      await finishRemoval();
      act(() => rebuild());
      await settle();
      await waitFor(() => expect(switchIsOn()).toBe(false));
      await act(() => new Promise<void>((r) => setTimeout(r, 600)));
      expect(switchIsOn()).toBe(false);
      expect(world.disk.use_local_knowledge_base).toBe(false);
    });

    it("reads off when the screen is rebuilt first and the delete finishes afterwards", async () => {
      mountScreen();
      await waitFor(() => expect(switchIsOn()).toBe(true));
      await pressRemove();
      act(() => rebuild());
      await waitFor(() => expect(switchIsOn()).toBe(true));
      await finishRemoval();
      await waitFor(() => expect(switchIsOn()).toBe(false));
      await act(() => new Promise<void>((r) => setTimeout(r, 600)));
      expect(switchIsOn()).toBe(false);
      expect(world.disk.use_local_knowledge_base).toBe(false);
    });

    it("reads off when the delete finishes while the rebuilt screen is still loading its settings", async () => {
      mountScreen();
      await waitFor(() => expect(switchIsOn()).toBe(true));
      await pressRemove();
      let release: () => void = () => {};
      const held = new Promise<void>((r) => (release = r));
      setRpcHandler("load_settings", async () => {
        await held;
        return { ...world.disk };
      });
      act(() => rebuild());
      await finishRemoval();
      await act(async () => {
        release();
      });
      await settle();
      await waitFor(() => expect(switchIsOn()).toBe(false));
      expect(world.disk.use_local_knowledge_base).toBe(false);
    });
  });
}
