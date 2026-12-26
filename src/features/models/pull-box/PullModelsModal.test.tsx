/**
 * Title: The AI models picker's basics: custom tag, pin, New badge, registry tags, form submit, installed size
 *
 * Purpose: Draw the models picker (PullModelsModal) and check its everyday behaviour, in three parts. The
 * original picker tests: a typed custom tag, the "Use for Ask" pin, the "New" badge and the tags the registry
 * does not have. A tick on a model never submits the Pull/Done form around it. An installed model outside the
 * built-in catalog gets its real size. Each block below says what it pins.
 *
 * Used for: PullModelsModal.tsx (the picker, its pure helpers) and the live size lookup for models outside the
 * catalog.
 *
 * Solves: a picker that quietly starts a download on a tick, shows the wrong "New" label, or counts a big model as
 * "< 0.1 GB".
 *
 * Does not: type into the custom-tag field (the Decky text field stand-in cannot take typing; the Deck check does);
 * draw the look of the list (the other PullModelsModal.*.test.tsx files do).
 */
import { isGreyedDeckyButton } from "../../../test-harness/fakeDeckyUi";
import { openModelWords } from "../../../test-harness/openModelWords";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { toaster } from "@decky/api";
import {
  PULL_MODEL_NEW_BADGE_STORAGE_KEY,
  PULL_MODEL_NEW_BADGE_WINDOW_MS,
  PullModelsModal,
  computeUpdatedPullRecord,
  findUnavailableRegistryTags,
  isRecentPullModelTag,
  type PullModelPullRecord,
} from "./PullModelsModal";
import { isEmbeddingOnlyTag, PULL_MODEL_CATALOG } from "../pullModelCatalog";
import { isCatalogModelTagInList } from "./mergePullModelCatalog";
import { getRpcCallLog, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import React, { type FormEvent } from "react";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

// Covers the three parts added to the picker: a typed custom-tag pull, the "Use for Ask"
// pin, and the 30-day "New" badge. The TextField Decky stub renders as a plain `<div>`
// (fakeDeckyUi.tsx), and React's ChangeEventPlugin only synthesizes `onChange` for real form
// elements, so a DOM-dispatched "change"/"input" event on it never reaches the component (checked
// directly, not assumed) -- the same reason `ChatSlotRenameModal.test.tsx` never simulates typing
// either. Coverage for the custom-tag *input itself* is therefore: the pure validity check
// (isPlausibleOllamaPullTag, in mergePullModelCatalog.test.ts) plus the button's driven-by-state
// disabled/enabled behaviour here; the on-Deck row covers actually typing a tag.
{
  function renderModal(overrides: Partial<React.ComponentProps<typeof PullModelsModal>> = {}) {
    return render(
      <PullModelsModal
        activeRoutingTag={null}
        onCancel={() => {}}
        onPullAccepted={() => {}}
        embedded
        {...overrides}
      />
    );
  }

  function setInstalledModels(models: string[]) {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models }));
  }

  /**
   * The box opens with "Fits this Deck" on, which leaves out the Expert (large) group; every other model is listed
   * (plan 105). Turning the switch off adds the Expert group. A no-op when an earlier test already turned it off.
   */
  function showAllGroups(container: HTMLElement) {
    const toggle = container.querySelector('[aria-label^="Fits this Deck"]') as HTMLButtonElement;
    if (toggle.getAttribute("aria-pressed") === "true") fireEvent.click(toggle);
  }

  describe("isEmbeddingOnlyTag", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    it("spots the embedding model the knowledge base installs", () => {
      // Found on the Deck 2026-09-05 (PULL-PIN-01): nomic-embed-text is installed to serve the
      // knowledge base and carried the same "Use for Ask" star as a chat model, so one press
      // would have pointed Ask at something that cannot reply.
      expect(isEmbeddingOnlyTag("nomic-embed-text:latest")).toBe(true);
      expect(isEmbeddingOnlyTag("mxbai-embed-large")).toBe(true);
    });

    it("does not catch a chat model", () => {
      expect(isEmbeddingOnlyTag("qwen2.5:1.5b")).toBe(false);
      expect(isEmbeddingOnlyTag("gemma4:e2b-it-qat")).toBe(false);
    });
  });

  describe("computeUpdatedPullRecord", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    const now = 1_000_000_000_000;

    it("seeds every already-installed tag as already-old on the very first run (no prior record)", () => {
      const record = computeUpdatedPullRecord(new Set(["qwen2.5:1.5b"]), null, now);
      expect(isRecentPullModelTag(record, "qwen2.5:1.5b", now)).toBe(false);
    });

    it("records a tag installed for the first time on a later run as new", () => {
      // A later run is a record that already holds at least one tag. It used to be written as {}
      // here, but an empty record now counts as a first run -- see the two-pass case below.
      const stored: PullModelPullRecord = { "gemma4:e2b-it-qat": now - 10_000 };
      const record = computeUpdatedPullRecord(new Set(["gemma4:e2b-it-qat", "qwen2.5:1.5b"]), stored, now);
      expect(isRecentPullModelTag(record, "qwen2.5:1.5b", now)).toBe(true);
      expect(record["qwen2.5:1.5b"]).toBe(now);
    });

    it("does not badge already-installed models New when the first pass ran before the model list loaded", () => {
      // The Deck failure, 2026-09-05 (PULL-NEW-BADGE-01). The modal renders once before the
      // connection test answers, so pass one sees an empty installed set. If that pass persists a
      // record, pass two -- the one that actually has the models -- reads a non-null record,
      // concludes it is not a first run, and stamps every pre-existing model as pulled today. All
      // four models on the device wore a "New" label they had not earned.
      const passOne = computeUpdatedPullRecord(new Set(), null, now);
      expect(Object.keys(passOne)).toHaveLength(0);

      const installed = new Set(["qwen2.5:1.5b", "qwen3.5:4b", "gemma4:e2b-it-qat", "nomic-embed-text:latest"]);
      const passTwo = computeUpdatedPullRecord(installed, passOne, now);
      for (const tag of installed) {
        expect(isRecentPullModelTag(passTwo, tag, now)).toBe(false);
      }
    });

    it("keeps an existing timestamp rather than overwriting it on a later observation", () => {
      const stored: PullModelPullRecord = { "qwen2.5:1.5b": now - 1000 };
      const record = computeUpdatedPullRecord(new Set(["qwen2.5:1.5b"]), stored, now);
      expect(record["qwen2.5:1.5b"]).toBe(now - 1000);
    });

    it("does not invent a timestamp for a tag that is not installed", () => {
      const record = computeUpdatedPullRecord(new Set(), {}, now);
      expect(Object.keys(record)).toHaveLength(0);
    });
  });

  describe("isRecentPullModelTag", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    const now = 1_000_000_000_000;

    it("is true right at the moment it was recorded", () => {
      expect(isRecentPullModelTag({ tag: now }, "tag", now)).toBe(true);
    });

    it("is true just inside the 30-day window", () => {
      expect(isRecentPullModelTag({ tag: now - PULL_MODEL_NEW_BADGE_WINDOW_MS }, "tag", now)).toBe(true);
    });

    it("is false just past the 30-day window", () => {
      expect(isRecentPullModelTag({ tag: now - PULL_MODEL_NEW_BADGE_WINDOW_MS - 1 }, "tag", now)).toBe(false);
    });

    it("is false for a tag with no recorded timestamp", () => {
      expect(isRecentPullModelTag({}, "tag", now)).toBe(false);
    });

    it("is false for a timestamp in the future (clock skew) rather than throwing", () => {
      expect(isRecentPullModelTag({ tag: now + 10_000 }, "tag", now)).toBe(false);
    });
  });

  describe("PullModelsModal custom tag entry", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    it("renders the custom tag field and starts the Pull button disabled with nothing typed", () => {
      const { container } = openModelWords(renderModal());
      // "Type a model name" is a chip among the folded words (plan 62, § 3e #4; plan 111) -- pressing it is
      // what reveals the field and its Pull button, rather than either being shown by default.
      const chip = container.querySelector('[aria-label="Type a model name by hand"]') as HTMLButtonElement;
      expect(chip).not.toBeNull();
      fireEvent.click(chip);

      const field = container.querySelector('[data-decky-ui="TextField"]');
      expect(field).not.toBeNull();
      const btn = container.querySelector('[aria-label="Pull custom model tag"]') as HTMLButtonElement;
      expect(btn).not.toBeNull();
      expect(isGreyedDeckyButton(btn)).toBe(true);
    });
  });

  describe("findUnavailableRegistryTags", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    it("flags nothing when the check could not reach the registry (offline)", () => {
      expect(findUnavailableRegistryTags(["qwen2.5vl:3b"], { source: "offline", tags: {} })).toEqual([]);
      expect(findUnavailableRegistryTags(["qwen2.5vl:3b"], null)).toEqual([]);
    });

    it("flags a live-checked tag the registry does not publish", () => {
      const meta = { source: "live" as const, tags: { "made-up-model:latest": { exists: false } } };
      expect(findUnavailableRegistryTags(["made-up-model:latest"], meta)).toEqual(["made-up-model:latest"]);
    });

    it("does not flag a live-checked tag the registry confirms exists", () => {
      const meta = { source: "live" as const, tags: { "qwen2.5vl:3b": { exists: true, size_bytes: 3_200_000_000 } } };
      expect(findUnavailableRegistryTags(["qwen2.5vl:3b"], meta)).toEqual([]);
    });

    it("flags a tag missing from the live response entirely, same as the back end's own check", () => {
      const meta = { source: "live" as const, tags: {} };
      expect(findUnavailableRegistryTags(["untested-tag"], meta)).toEqual(["untested-tag"]);
    });
  });

  describe("PullModelsModal 'Pull selected' names a tag the registry does not have", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    function selectByLabel(container: HTMLElement, label: string) {
      const btn = container.querySelector(`[aria-label="${label}"]`) as HTMLButtonElement;
      expect(btn).not.toBeNull();
      fireEvent.click(btn);
    }

    it("starts the pull without the missing name and says which one it could not find", async () => {
      setRpcHandler("fetch_ollama_catalog_metadata", () => ({
        source: "live",
        tags: {
          "gemma4:e2b-it-qat": { exists: true, size_bytes: 4_300_000_000 },
          "qwen3.5:4b": { exists: false },
        },
      }));

      let footerState: { okText: string; onOk: () => void; okDisabled: boolean } | null = null;
      const { container } = renderModal({
        onFooterStateChange: (state) => {
          footerState = state;
        },
      });

      await waitFor(() => expect(container.querySelector('[aria-label="Select qwen3.5:4b to pull"]')).not.toBeNull()); // once the Deck has answered
      selectByLabel(container, "Select gemma4:e2b-it-qat to pull");
      selectByLabel(container, "Select qwen3.5:4b to pull");

      await waitFor(() => {
        expect(footerState?.okDisabled).toBe(false);
      });

      footerState!.onOk();

      await waitFor(() => {
        const pullCall = getRpcCallLog().find((c) => c.method === "pull_ollama_models");
        expect(pullCall).toBeTruthy();
        expect(pullCall?.args[0]).toEqual(["gemma4:e2b-it-qat"]);
      });

      expect(toaster.toast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Pull started",
          body: expect.stringContaining("Could not find: qwen3.5:4b"),
        })
      );
    });

    it("pulls every selected tag with no mention of a missing one when the registry confirms them all", async () => {
      setRpcHandler("fetch_ollama_catalog_metadata", () => ({
        source: "live",
        tags: {
          "gemma4:e2b-it-qat": { exists: true, size_bytes: 4_300_000_000 },
          "qwen3.5:4b": { exists: true, size_bytes: 3_400_000_000 },
        },
      }));

      let footerState: { okText: string; onOk: () => void; okDisabled: boolean } | null = null;
      const { container } = renderModal({
        onFooterStateChange: (state) => {
          footerState = state;
        },
      });

      await waitFor(() => expect(container.querySelector('[aria-label="Select qwen3.5:4b to pull"]')).not.toBeNull()); // once the Deck has answered
      selectByLabel(container, "Select gemma4:e2b-it-qat to pull");
      selectByLabel(container, "Select qwen3.5:4b to pull");

      await waitFor(() => {
        expect(footerState?.okDisabled).toBe(false);
      });

      footerState!.onOk();

      await waitFor(() => {
        const pullCall = getRpcCallLog().find((c) => c.method === "pull_ollama_models");
        expect(pullCall).toBeTruthy();
        expect(pullCall?.args[0]).toEqual(["gemma4:e2b-it-qat", "qwen3.5:4b"]);
      });

      expect(toaster.toast).not.toHaveBeenCalledWith(
        expect.objectContaining({ body: expect.stringContaining("Could not find") })
      );
    });
  });

  describe("PullModelsModal 'Use for Ask' pin", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    /*
     * Deck, plan 64 flow G (plan64-PRELOAD-01-try2.json): qwen2.5:1.5b pulled by typed name had no
     * row in the default Essentials-only view -- no star, no Remove -- while the header counted it.
     */
    it("gives an installed model its row whatever the switches say", async () => {
      setInstalledModels(["qwen2.5:1.5b"]);
      const { container } = renderModal();
      await waitFor(() => {
        expect(container.querySelector('.bonsai-pullmodels-slot--installed[aria-label*="qwen2.5:1.5b"]')).not.toBeNull();
      });
    });

    it("leaves out an Expert (large) model that is not installed while Fits this Deck is on, and keeps one that is", async () => {
      setInstalledModels(["gemma4:e2b-it-qat", "qwen2.5:14b"]);
      const { container } = renderModal();
      await waitFor(() => {
        expect(container.querySelector('.bonsai-pullmodels-slot--installed[aria-label*="gemma4:e2b-it-qat"]')).not.toBeNull();
      });
      expect(container.querySelector('[aria-label="Use qwen2.5:14b for Ask"]')).not.toBeNull();
      expect(container.querySelector('[aria-label="Select gemma4:12b-it-qat to pull"]')).toBeNull();
    });

    it("with no saved try-order yet the star is full on the model the automatic order tries first", async () => {
      setInstalledModels(["qwen2.5:1.5b"]);
      const { container } = renderModal();
      showAllGroups(container);
      await waitFor(() => {
        expect(container.querySelector('[aria-label="qwen2.5:1.5b is used for Ask"]')).not.toBeNull();
      });
    });

    it("shows the filled star immediately for whichever tag is already first in the saved text try-order", async () => {
      setInstalledModels(["qwen2.5:1.5b"]);
      setRpcHandler("load_settings", () => ({
        ...defaultSettingsFixture(),
        text_model_routing_order: ["qwen2.5:1.5b"],
      }));
      const { container } = renderModal();
      showAllGroups(container);
      await waitFor(() => {
        expect(container.querySelector('[aria-label="qwen2.5:1.5b is used for Ask"]')).not.toBeNull();
      });
    });

    it("pressing the pin button saves this tag to the front of the text try-order and shows a confirmation", async () => {
      setInstalledModels(["qwen2.5:1.5b", "llama3.2:3b"]);
      setRpcHandler("load_settings", () => ({
        ...defaultSettingsFixture(),
        text_model_routing_order: ["llama3.2:3b"],
      }));
      const { container } = renderModal();
      showAllGroups(container);

      const pinBtn = await waitFor(() => {
        const el = container.querySelector('.bonsai-pullmodels-slot--installed[aria-label*="qwen2.5:1.5b"]');
        expect(el).not.toBeNull();
        return el as HTMLButtonElement;
      });

      fireEvent.click(pinBtn);

      await waitFor(() => {
        expect(container.querySelector('[aria-label="qwen2.5:1.5b is used for Ask"]')).not.toBeNull();
      });

      const saveCall = getRpcCallLog().find((c) => c.method === "save_settings");
      expect(saveCall).toBeTruthy();
      const payload = saveCall?.args[0] as { text_model_routing_order?: string[]; vision_model_routing_order?: unknown };
      expect(payload.text_model_routing_order).toEqual(["qwen2.5:1.5b", "llama3.2:3b"]);
      expect(payload.vision_model_routing_order).toBeUndefined();

      expect(toaster.toast).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Now used for Ask", body: "qwen2.5:1.5b" })
      );
    });

    it("also pins the vision try-order when the model is a catalog vision entry", async () => {
      // qwen3.5:4b carries the "vision" tag in the bundled catalog.
      setInstalledModels(["qwen3.5:4b"]);
      const { container } = renderModal();

      const pinBtn = await waitFor(() => {
        const el = container.querySelector('.bonsai-pullmodels-slot--installed[aria-label*="qwen3.5:4b"]');
        expect(el).not.toBeNull();
        return el as HTMLButtonElement;
      });

      fireEvent.click(pinBtn);

      await waitFor(() => {
        const saveCall = getRpcCallLog().find((c) => c.method === "save_settings");
        expect(saveCall).toBeTruthy();
      });

      const saveCall = getRpcCallLog().find((c) => c.method === "save_settings");
      const payload = saveCall?.args[0] as { text_model_routing_order?: string[]; vision_model_routing_order?: string[] };
      expect(payload.text_model_routing_order).toEqual(["qwen3.5:4b"]);
      expect(payload.vision_model_routing_order).toEqual(["qwen3.5:4b"]);
    });

    it("pins a custom (uncatalogued) installed tag to text order only, not vision", async () => {
      setInstalledModels(["some-custom-tag:latest"]);
      const { container } = renderModal();

      const pinBtn = await waitFor(() => {
        const el = container.querySelector('[aria-label="Use some-custom-tag:latest for Ask"]');
        expect(el).not.toBeNull();
        return el as HTMLButtonElement;
      });

      fireEvent.click(pinBtn);

      await waitFor(() => {
        const saveCall = getRpcCallLog().find((c) => c.method === "save_settings");
        expect(saveCall).toBeTruthy();
      });

      const saveCall = getRpcCallLog().find((c) => c.method === "save_settings");
      const payload = saveCall?.args[0] as { text_model_routing_order?: string[]; vision_model_routing_order?: unknown };
      expect(payload.text_model_routing_order).toEqual(["some-custom-tag:latest"]);
      expect(payload.vision_model_routing_order).toBeUndefined();
    });
  });

  describe("PullModelsModal 'New' badge", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    it("does not badge an already-installed model the very first time the picker has ever opened", async () => {
      window.localStorage.removeItem(PULL_MODEL_NEW_BADGE_STORAGE_KEY);
      setInstalledModels(["qwen2.5:1.5b"]);
      const { container, rerender } = renderModal();
      await waitFor(() => {
        expect(window.localStorage.getItem(PULL_MODEL_NEW_BADGE_STORAGE_KEY)).not.toBeNull();
      });
      rerender(<PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded />);
      expect(container.querySelector(".bonsai-pullmodels-new-badge")).toBeNull();
    });

    it("badges a tag recorded within the last 30 days", async () => {
      setInstalledModels(["qwen2.5:1.5b"]);
      window.localStorage.setItem(
        PULL_MODEL_NEW_BADGE_STORAGE_KEY,
        JSON.stringify({ "qwen2.5:1.5b": Date.now() - 1000 })
      );
      const { container } = renderModal();
      showAllGroups(container);
      await waitFor(() => {
        expect(container.querySelector(".bonsai-pullmodels-new-badge")?.textContent).toBe("New");
      });
    });

    it("does not badge a tag recorded more than 30 days ago", async () => {
      setInstalledModels(["qwen2.5:1.5b"]);
      window.localStorage.setItem(
        PULL_MODEL_NEW_BADGE_STORAGE_KEY,
        JSON.stringify({ "qwen2.5:1.5b": Date.now() - PULL_MODEL_NEW_BADGE_WINDOW_MS - 5000 })
      );
      const { container } = renderModal();
      showAllGroups(container);
      await waitFor(() => {
        expect(container.querySelector('.bonsai-pullmodels-slot--installed[aria-label*="qwen2.5:1.5b"]')).not.toBeNull();
      });
      expect(container.querySelector(".bonsai-pullmodels-new-badge")).toBeNull();
    });
  });

  describe("PullModelsModal Expert (large) group visibility", () => {
    // The Good for and Show picks last for the session (plan 91): each test starts from a fresh plugin.
    beforeEach(() => resetPullModelsBoxMemory());

    it("shows the Expert (large) group, stretch entries included, once Fits this Deck is off", async () => {
      // Found while wiring the Expert group's bake-off order (workshop:planning/41-deck-model-survey.md
      // § 9, D73): filteredCatalog dropped every "stretch" entry no matter how the Essentials-only
      // toggle was set -- toggle on excluded anything that was not "essentials", toggle off excluded
      // anything that was not "daily", and "daily" itself meant "not stretch". No setting could ever
      // show the group at all.
      setInstalledModels([]);
      const { container } = renderModal();
      await waitFor(() => {
        expect(container.querySelector('[aria-label="Select qwen3.5:4b to pull"]')).not.toBeNull();
      });
      expect(container.querySelector('[aria-label="Select gemma4:12b-it-qat to pull"]')).toBeNull();
      showAllGroups(container);

      await waitFor(() => {
        expect(container.querySelector('[aria-label="Select gemma4:12b-it-qat to pull"]')).not.toBeNull();
      });
      expect(container.querySelector('[aria-label="Select qwen2.5:14b to pull"]')).not.toBeNull();
    });
  });
}

// Title: Ticking a model does not submit the enclosing Pull/Done form
//
// Purpose: Pins the fix for the "first tick downloads immediately" bug (one sighting on the Deck, whose notes,
// workshop:test-evidence/plan61-PULL-MISSING-NAME-01.json, read: "selecting the very first catalog model in a fresh picker session ... downloaded it immediately
// with no Pull selected press and no confirmation, unlike every later selection in the same session which
// correctly just queued").
//
// Root cause (same mechanism this codebase already found and fixed once before, in
// another box): Decky's `Button` renders a plain
// `<button>` with no `type` attribute, which defaults to "submit". PullModelsModal is always
// rendered inside Steam's own `ConfirmModal`, which renders a real `<form>` (embedded, inside
// OllamaModelsHubModal's ConfirmModal; standalone, inside its own). A click on a Button whose
// handler calls only `stopPropagation()` -- as every button here did except the custom-tag Pull
// button, which already had `preventDefault()` -- still runs the browser's native default action
// for a submit button: it submits the enclosing form, taking the modal's own OK/Done/Pull-selected
// path instead of, or in addition to, the button's own effect. That is a plausible, previously-
// proven way for ticking one model to also fire the form's real OK path on the very same press.
//
// Does not: prove this was the *only* contributor to the exact device sequence recorded in the
// evidence file (the open-weight Tier 2 confirm dialog nested inside that one press adds real
// complexity this test does not attempt to reconstruct) -- it proves the concrete, fixable defect
// this codebase has already hit once before is also present here, and is now fixed the same way.
{
  function renderInForm(onSubmit: (e: FormEvent<HTMLFormElement>) => void) {
    return render(
      <form onSubmit={onSubmit}>
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded />
      </form>
    );
  }

  describe("PullModelsModal buttons do not submit an enclosing form", () => {
    beforeEach(() => resetPullModelsBoxMemory());

    it("ticking an uninstalled model's checkbox does not submit the form", async () => {
      const onSubmit = vi.fn((e: FormEvent<HTMLFormElement>) => e.preventDefault());
      const { container } = renderInForm(onSubmit);

      const tick = await waitFor(() => {
        const el = container.querySelector<HTMLButtonElement>('[aria-label="Select qwen3.5:4b to pull"]');
        expect(el).not.toBeNull();
        return el!;
      });
      fireEvent.click(tick);

      expect(onSubmit).not.toHaveBeenCalled();
      // The tick itself still ran -- preventDefault on the click stops the browser's default submit
      // action, not the handler's own effect.
      expect(container.querySelector('[aria-label="Deselect qwen3.5:4b"]')).not.toBeNull();
    });

    it("pressing a word in the filter strip does not submit the form", () => {
      const onSubmit = vi.fn((e: FormEvent<HTMLFormElement>) => e.preventDefault());
      const { container } = renderInForm(onSubmit);

      openModelWords({ container });
      const vision = Array.from(container.querySelectorAll(".bonsai-pullmodels-word")).find((b) => b.textContent === "pictures") as HTMLButtonElement;
      fireEvent.click(vision);

      expect(onSubmit).not.toHaveBeenCalled();
      expect(vision.getAttribute("aria-pressed")).toBe("true");
    });
  });
}

// Title: An installed model outside the curated catalog gets its real size
//
// Covers: docs/roadmap.md "The remove box and the models list undercount a big model's size".
// Removing a 17 GB model
// (gemma3:27b, which the catalog did not carry then) showed "< 0.1 GB" in the confirm box, and the
// header's own "Installed N · X GB" total did not count it either.
//
// Root cause: the screen only ever asked `fetch_ollama_catalog_metadata` for tags already in the
// merged catalog, so a model installed outside it never got a live size and fell back to 0.
{

  function renderModal(overrides: Partial<React.ComponentProps<typeof PullModelsModal>> = {}) {
    return render(
      <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded {...overrides} />
    );
  }

  /* Not in the catalog. The catalog has since gained gemma3:27b, and with it these passed without the fix. */
  const OUTSIDE = "dolphin-mixtral:8x7b";

  describe("an installed tag outside the curated catalog", () => {
    it("is really outside it, or the two below prove nothing", () => {
      expect(isCatalogModelTagInList(PULL_MODEL_CATALOG, OUTSIDE)).toBe(false);
    });

    beforeEach(() => resetPullModelsBoxMemory());
    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("asks fetch_ollama_catalog_metadata for it too, not just the catalog's own tags", async () => {
      setRpcHandler("test_ollama_connection", () => ({
        reachable: true,
        version: "0.5.0",
        models: [OUTSIDE],
      }));
      setRpcHandler("fetch_ollama_catalog_metadata", () => ({
        source: "live",
        tags: { [OUTSIDE]: { exists: true, size_bytes: 17_179_869_184 } },
      }));

      renderModal();

      await waitFor(() => {
        const call = getRpcCallLog().find((c) => c.method === "fetch_ollama_catalog_metadata");
        expect(call).toBeTruthy();
        expect(call?.args[0]).toContain(OUTSIDE);
      });
    });

    it("counts its real size in the header total instead of falling back to 0", async () => {
      setRpcHandler("test_ollama_connection", () => ({
        reachable: true,
        version: "0.5.0",
        models: [OUTSIDE],
      }));
      // The real backend only ever reports metadata for the tags it was actually asked about
      // (ollama_catalog_service.fetch_catalog_metadata loops over the request's own tag list) --
      // mirror that here instead of answering regardless of what was requested, or this test would
      // pass even with the old bug (the response would still carry the size, just unrequested).
      setRpcHandler("fetch_ollama_catalog_metadata", (...args: unknown[]) => {
        const requested = Array.isArray(args[0]) ? (args[0] as string[]) : [];
        const tags: Record<string, unknown> = {};
        if (requested.includes(OUTSIDE)) {
          tags[OUTSIDE] = { exists: true, size_bytes: 17_179_869_184 };
        }
        return { source: "live", tags };
      });

      const { container } = renderModal();

      await waitFor(() => {
        const installedLine = container.querySelector(".bonsai-pullmodels-header span")?.textContent ?? "";
        expect(installedLine).toBe("Installed (1) · 16 GB");
        // Never the undercount seen on the Deck ("Installed 3 · 4.3 GB" while a 17 GB model was
        // installed, plan64-ROUTING-MERGE-01-top-try2.json).
        expect(installedLine).not.toContain("< 0.1 GB");
      });
    });
  });
}
