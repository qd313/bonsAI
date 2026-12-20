/**
 * Title: The model list's last row and its scroll under the column-header row
 *
 * Purpose: Draw the AI models list and check its two ends, in two parts. The last row hands Down back to Steam, and a
 * model kept under "Deck essentials only" is reached by the walk Down. Going down to the bottom and back up never
 * leaves a row partly behind the sticky column-header row. Each block below says what it pins.
 *
 * Used for: PullModelsModal.tsx (the list, the row handlers) and the table rules in pullModelsStylesheet.ts.
 *
 * Solves: Down stopping on the last row with the Done button below it, and a first row half hidden by the header.
 *
 * Does not: paint pixels (the Deck's look check does); prove the ring's look (PullModelsModal.listLook.test.tsx does).
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";
import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { LIST_HEIGHT, LIST_TOP, layOutList, steamNearest } from "../../../test-harness/pullModelsListLayout";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({
  buttonProps: [] as Array<Record<string, unknown>>,
}));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const RealButton = stubs.Button;
  const CapturingButton = React.forwardRef<HTMLButtonElement, Record<string, unknown>>(
    function CapturingButton(props, ref) {
      React.useLayoutEffect(() => {
        hoisted.buttonProps.push(props);
      });
      return <RealButton {...props} ref={ref} />;
    }
  );
  return { ...stubs, Button: CapturingButton };
});

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

// Title: The model list's last row hands Down on, and reaches a model kept under Deck essentials only
//
// Purpose: Moved out of the old Filters panel's test file when plan 91 replaced the panel with the
// filters column (lane M1 of plan 92); these two pin the list's own bottom edge, which the column did
// not change. The last row hands Down back to Steam, which carries the ring to the dialog's Done / Pull
// selected footer (plan64-MODELS-HUB-RETURN-01.json: Down used to stop on the last row with Done on
// screen below it); and a model already on the Deck keeps its row under Deck essentials only, and the
// walk Down reaches it (plan 64 flow G).
//
// The move handlers are read off the props each button was drawn with, as Steam calls them.
{
  function renderModal() {
    return render(<PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded />);
  }

  /** The latest props a button with this label was drawn with: what Steam would call. */
  function latestByAriaLabel(label: string): Record<string, unknown> | undefined {
    const matches = hoisted.buttonProps.filter((p) => p["aria-label"] === label);
    return matches[matches.length - 1];
  }

  describe("the model list's last row", () => {
    beforeEach(() => {
      hoisted.buttonProps = [];
      resetPullModelsBoxMemory();
    });

    it("hands Down back to Steam so the ring can reach the dialog's Done / Pull selected footer", async () => {
      // Nothing installed, so the three essentials' "Select … to pull" rows are the whole list. (The
      // harness's default installs qwen2.5:1.5b, which now keeps a row of its own under Essentials
      // only -- that row is the last one then; see the next test.)
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
      const { container } = renderModal();
      let labels: string[] = [];
      await waitFor(() => {
        labels = Array.from(container.querySelectorAll(".bonsai-pullmodels-slot")).map(
          (el) => el.getAttribute("aria-label") ?? ""
        );
        expect(labels.length).toBeGreaterThan(1);
      });

      const lastRow = latestByAriaLabel(labels[labels.length - 1]);
      expect((lastRow!.onMoveDown as () => boolean)()).toBe(false);
    });

    it("walks Down from the last row before it onto an installed Expert model's row shown while Fits this Deck is on", async () => {
      // Deck, plan 64 flow G: a model pulled by typed name had no row in this view. It keeps its row now (plan 105:
      // the Expert group is left out under Fits this Deck, unless the model is installed), and the D-pad has to reach it.
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["qwen2.5:14b"] }));
      const scrollIntoView = vi.fn();
      const original = Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView = scrollIntoView;
      try {
        const { container } = renderModal();
        await waitFor(() => {
          expect(container.querySelector('.bonsai-pullmodels-slot--installed[aria-label*="qwen2.5:14b"]')).not.toBeNull();
        });
        // The last row of the group before the Expert one is the oldest "More models" row, llava:7b.
        const lastBefore = latestByAriaLabel("Select llava:7b to pull");
        expect((lastBefore!.onMoveDown as () => boolean)()).toBe(true);
        expect(container.contains(document.activeElement)).toBe(true);
        expect(document.activeElement?.closest("[class*='row']")?.textContent ?? "").toContain("qwen2.5:14b");
      } finally {
        Element.prototype.scrollIntoView = original;
      }
    });
  });
}

// Title: The model list's rows never hide behind its column-header row, going down or back up
//
// Purpose: Pins the Deck bug found 2026-10-02 (workshop:test-evidence/plan79-P79-M9-MODELS-BOX-TOP.json):
// in the AI models box, walking Down to the bottom and back Up left the list scrolled 41 px, so the
// first model's row had 16 of its 35 px behind the sticky "PULL MODEL SIZE ..." header row. The
// browser's scroll-into-view treats the sticky header as free space, so a row just under it counts as
// "already visible" and nothing scrolls it out.
//
// Used for: `PullModelsModal.tsx` (the list, the row handlers) and the table rules in
// `src/features/models/pull-box/pullModelsStylesheet.ts`.
//
// How it models the Deck: every row and the sticky header get the box the Deck measured (header 26 px,
// rows 35 px, a list too short for all its rows) and follow the list's scrollTop. `scrollIntoView`
// does what the Deck's did: the sticky header counts as free space, scroll-margin-top changed
// nothing, and a row already partly inside the list is not scrolled at all (so the plugin itself
// has to clear the header). The same scroll also runs after every press on whatever took the
// ring, as Steam does. The walk is bounded: each stop is visited once going down and once coming back up.
{
  function latestByAriaLabel(label: string): Record<string, unknown> | undefined {
    const matches = hoisted.buttonProps.filter((p) => p["aria-label"] === label);
    return matches[matches.length - 1];
  }

  const original = Element.prototype.scrollIntoView;

  describe("the model list under its sticky header row", () => {
    beforeEach(() => {
      hoisted.buttonProps = [];
    });

    afterEach(() => {
      Element.prototype.scrollIntoView = original;
      document.body.innerHTML = "";
    });

    it("shows every row whole below the header on the way down, and is back at the top after the way up", async () => {
      setRpcHandler("test_ollama_connection", () => ({
        reachable: true,
        version: "0.5.0",
        models: ["gemma4:e2b-it-qat", "qwen3.5:4b", "qwen2.5vl:3b", "nomic-embed-text"],
      }));
      const upToAdvanced = vi.fn(() => true);
      const { container } = render(
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded onMoveUpFromTop={upToAdvanced} modelPolicyTier="open_weight" />
      );
      await waitFor(() => {
        expect(container.querySelectorAll(".bonsai-pullmodels-slot--installed").length).toBeGreaterThanOrEqual(4);
      });
      const list = container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
      const { header } = layOutList(list);
      expect(list.querySelectorAll(".bonsai-pullmodels-table-row--data").length).toBeGreaterThanOrEqual(4);

      Element.prototype.scrollIntoView = function (this: Element) {
        if (list.contains(this)) steamNearest(list, this as HTMLElement);
      };
      // Steam also scrolls whatever took the ring, after the press that moved it.
      const steamScrollsFocused = () => {
        const el = document.activeElement as HTMLElement | null;
        if (el && list.contains(el)) steamNearest(list, el);
      };

      const rowOf = (el: Element) => el.closest<HTMLElement>(".bonsai-pullmodels-table-row--data")!;
      const assertRowBelowHeader = (el: Element, where: string) => {
        const row = rowOf(el).getBoundingClientRect();
        const headerBottom = header.getBoundingClientRect().bottom;
        expect(row.top, `${where}: row top ${row.top} vs header bottom ${headerBottom}`).toBeGreaterThanOrEqual(headerBottom);
        // The scroll keeps the button the ring is on in view (its row's padding may still sit below the edge).
        const slotBottom = el.getBoundingClientRect().bottom;
        expect(slotBottom, `${where}: button bottom`).toBeLessThanOrEqual(LIST_TOP + LIST_HEIGHT);
      };
      const labelOf = (el: Element) => el.getAttribute("aria-label") ?? "";

      // Down: the ring starts on the first row (where Right from the filters column lands); every row hands it on.
      list.querySelector<HTMLElement>(".bonsai-pullmodels-slot")!.focus();
      steamScrollsFocused();
      const visited: string[] = [];
      for (let guard = 0; guard < 40; guard++) {
        const el = document.activeElement as HTMLElement;
        expect(visited, `stop visited twice: ${labelOf(el)}`).not.toContain(labelOf(el));
        visited.push(labelOf(el));
        assertRowBelowHeader(el, `down at ${labelOf(el)}`);
        const moved = (latestByAriaLabel(labelOf(el))!.onMoveDown as () => boolean)();
        if (!moved) break;
        steamScrollsFocused();
      }
      expect(visited.length).toBeGreaterThanOrEqual(4);
      // The list really did scroll on the way down (otherwise the walk proves nothing).
      expect(list.scrollTop).toBeGreaterThan(0);

      // Up: every stop back to the first row, then out of the top of the box (the Advanced link, plan 91).
      const up: string[] = [];
      for (let guard = 0; guard < 40; guard++) {
        const el = document.activeElement as HTMLElement;
        expect(up, `stop visited twice on the way up: ${labelOf(el)}`).not.toContain(labelOf(el));
        up.push(labelOf(el));
        assertRowBelowHeader(el, `up at ${labelOf(el)}`);
        const moved = (latestByAriaLabel(labelOf(el))!.onMoveUp as () => boolean)();
        expect(moved).toBe(true);
        if (upToAdvanced.mock.calls.length) break;
        steamScrollsFocused();
      }
      expect(upToAdvanced).toHaveBeenCalledTimes(1);
      expect(up.length).toBe(visited.length);
      expect(list.scrollTop).toBe(0);
    });
    it("puts the first model back under the header when Steam scrolls the list again just after the press", async () => {
      setRpcHandler("test_ollama_connection", () => ({
        reachable: true,
        version: "0.5.0",
        models: ["gemma4:e2b-it-qat", "qwen3.5:4b", "qwen2.5vl:3b", "nomic-embed-text"],
      }));
      const { container } = render(
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded modelPolicyTier="open_weight" />
      );
      await waitFor(() => {
        expect(container.querySelectorAll(".bonsai-pullmodels-slot--installed").length).toBeGreaterThanOrEqual(4);
      });
      const list = container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
      const { header } = layOutList(list);
      Element.prototype.scrollIntoView = function () {};
      list.scrollTop = 41.3; // the list as the walk down left it

      const second = latestByAriaLabel("Use qwen3.5:4b for Ask")!;
      const first = latestByAriaLabel("gemma4:e2b-it-qat is used for Ask")!;
      expect((first.onMoveDown as () => boolean)()).toBe(true); // ring on the second model
      expect((second.onMoveUp as () => boolean)()).toBe(true); // Up onto the first model
      const firstRow = () =>
        (document.activeElement as HTMLElement).closest<HTMLElement>(".bonsai-pullmodels-table-row--data")!.getBoundingClientRect();
      expect(firstRow().top).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom);

      list.scrollTop = 41.3; // Steam puts its own scroll back a moment after the press
      expect(firstRow().top).toBeLessThan(header.getBoundingClientRect().bottom);
      await waitFor(() => {
        expect(firstRow().top).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom);
      });
    });
  });
}
