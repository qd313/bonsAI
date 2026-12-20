/**
 * Title: The star and the try order show at the press
 *
 * Purpose: Draw the real Browse models screen, hold the calls that follow a press unanswered, and read the screen
 * straight after the click, in two parts: pressing a model's star puts the star on that row at the press, and
 * pressing a model's up or down button swaps the two place numbers at the press. A failed save puts things back and
 * shows its notice. Each block below says what it pins.
 *
 * Used for: PullModelsModal.tsx (the star and the place buttons) and the hooks behind them (usePullModelPinForAsk,
 * useTryOrderPlaces).
 *
 * Solves: a press that shows nothing until two round trips to the settings have finished.
 *
 * Does not: prove the saved order on disk (PullModelsModal.tryOrder.test.tsx and useTryOrderPlaces.test.tsx do) or
 * the Pictures list or the session note (usePullModelPinForAsk.test.tsx does).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, render, waitFor } from "@testing-library/react";
import { toaster } from "@decky/api";
import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { type TryOrderHost } from "../useTryOrderPlaces";

configure({ asyncUtilTimeout: 5000 });

vi.mock("@decky/ui", async () => ({
  ...(await import("../../../test-harness/fakeDeckyUi")),
  showModal: () => ({ Close: () => {}, Update: () => {} }),
}));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  document.body.innerHTML = "";
});

// Title: The "use for Ask" star shows at the press
//
// Purpose: Pins the 2026-11-18 round: pressing a model's star in Browse models puts the star on that row
// at the press, not only after the settings have been read and written again. The real screen is drawn,
// the calls after the press are held unanswered, and the test reads the star straight after the click.
// A failed save puts the star back on the row it was on, with the "Could not pin model" notice. A press on
// another row while a save is out is not lost: it waits its turn and the last press ends up saved first.
//
// Does not: prove the saved order for the Pictures list or the session note (usePullModelPinForAsk.test.tsx).
{
  const DECK_MODELS = ["qwen3:4b", "gemma4:e2b-it-qat", "qwen3.5:4b"];

  const disk: { order: string[] } = { order: [] };
  let held: Array<() => void> = [];

  const draw = () =>
    render(<PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded />);

  /** Every star of the list that says which model it is for: the row that holds it reads "<tag> is used for Ask". */
  const starredRows = (c: HTMLElement) =>
    Array.from(c.querySelectorAll<HTMLButtonElement>(".bonsai-pullmodels-slot--installed"))
      .map((b) => /^(.+) is used for Ask$/.exec(b.getAttribute("aria-label") ?? "")?.[1])
      .filter(Boolean);
  const star = (c: HTMLElement, tag: string) =>
    c.querySelector<HTMLButtonElement>(`button[aria-label="Use ${tag} for Ask"]`)!;

  /** From now on a call does not answer until the test lets every held call go. */
  function holdCalls() {
    const hold = <T,>(v: () => T) => new Promise<T>((resolve) => held.push(() => resolve(v())));
    setRpcHandler("load_settings", () => hold(() => ({ ...defaultSettingsFixture(), text_model_routing_order: disk.order })));
    setRpcHandler("save_settings", (patch) =>
      hold(() => {
        disk.order = (patch as { text_model_routing_order: string[] }).text_model_routing_order;
        return defaultSettingsFixture();
      }),
    );
  }
  const letGo = async () => {
    for (let i = 0; i < 30; i++) {
      held.splice(0).forEach((r) => r());
      await new Promise((r) => setTimeout(r, 5));
    }
  };

  describe("pressing a model's star", () => {
    beforeEach(() => {
      resetPullModelsBoxMemory();
      resetFakeDeckyRpc();
      vi.mocked(toaster.toast).mockClear();
      disk.order = ["qwen3:4b"];
      held = [];
      setRpcHandler("load_settings", () => ({ ...defaultSettingsFixture(), text_model_routing_order: disk.order }));
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: DECK_MODELS }));
      Element.prototype.scrollIntoView = vi.fn();
    });

    it("puts the star on that row at the press, before any call has answered", async () => {
      const { container } = draw();
      await waitFor(() => expect(starredRows(container)).toEqual(["qwen3:4b"]));
      holdCalls();
      fireEvent.click(star(container, "gemma4:e2b-it-qat"));
      expect(starredRows(container)).toEqual(["gemma4:e2b-it-qat"]);
    });

    it("puts the star back on the row it was on when the save fails, and says so", async () => {
      const { container } = draw();
      await waitFor(() => expect(starredRows(container)).toEqual(["qwen3:4b"]));
      setRpcHandler("save_settings", () => {
        throw new Error("disk full");
      });
      await act(async () => {
        fireEvent.click(star(container, "gemma4:e2b-it-qat"));
      });
      await waitFor(() => expect(toaster.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Could not pin model" })));
      await waitFor(() => expect(starredRows(container)).toEqual(["qwen3:4b"]));
    });

    it("a press on another row while a save is out waits its turn: the star follows the last press and so does the saved order", async () => {
      const { container } = draw();
      await waitFor(() => expect(starredRows(container)).toEqual(["qwen3:4b"]));
      holdCalls();
      fireEvent.click(star(container, "gemma4:e2b-it-qat"));
      fireEvent.click(star(container, "qwen3.5:4b"));
      expect(starredRows(container)).toEqual(["qwen3.5:4b"]);
      await act(async () => {
        await letGo();
      });
      expect(disk.order[0]).toBe("qwen3.5:4b");
      expect(starredRows(container)).toEqual(["qwen3.5:4b"]);
    });
  });
}

// Title: Moving a model in the try order shows at the press
//
// Purpose: Pins the 2026-11-18 round: pressing a model's up or down button in Browse models swaps the two
// place numbers on screen at that press, not only after the saved order has been read and written again
// (two round trips). The real screen is drawn, the saved-order read after the press is held unanswered,
// and the test reads the place numbers straight after the click. A failed save puts the numbers back and
// shows the notice.
//
// Does not: prove the order on disk (PullModelsModal.tryOrder.test.tsx and useTryOrderPlaces.test.tsx do).
{
  const DECK: TryOrderHost = {
    ollamaLocalOnDeck: true,
    ollamaIp: "",
    textModelRoutingOrder: [],
    visionModelRoutingOrder: [],
    modelAllowHighVramFallbacks: true,
  };
  const DECK_MODELS = ["gemma4:e2b-it-qat", "qwen3.5:4b", "qwen2.5vl:3b"];

  const draw = () =>
    render(
      <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded tryOrderHost={DECK} modelPolicyTier="open_weight" />,
    );

  const placeOf = (container: HTMLElement, tag: string) => {
    const row = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).find(
      (r) => r.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent?.trim() === tag,
    );
    return row?.querySelector(".bonsai-pullmodels-place-num")?.textContent ?? null;
  };
  const button = (container: HTMLElement, label: string) =>
    container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

  describe("pressing a place button", () => {
    beforeEach(() => {
      resetPullModelsBoxMemory();
      resetFakeDeckyRpc();
      vi.mocked(toaster.toast).mockClear();
      setRpcHandler("load_settings", () => defaultSettingsFixture());
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: DECK_MODELS }));
      Element.prototype.scrollIntoView = vi.fn();
    });

    it("swaps the two place numbers at the press, before any call has answered", async () => {
      const { container } = draw();
      await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("2"));
      // From here on the saved-order read never answers (it gives up after its own limit, long after this test).
      setRpcHandler("load_settings", () => new Promise(() => {}));
      fireEvent.click(button(container, "Move qwen2.5vl:3b up"));
      expect(placeOf(container, "qwen2.5vl:3b")).toBe("1");
      expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("2");
    });

    it("puts the numbers back when the save fails, and says so", async () => {
      const { container } = draw();
      await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("2"));
      setRpcHandler("save_settings", () => {
        throw new Error("disk full");
      });
      await act(async () => {
        fireEvent.click(button(container, "Move qwen2.5vl:3b up"));
      });
      await waitFor(() => expect(toaster.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Could not save the order" })));
      await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("2"));
      expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1");
    });
  });
}
