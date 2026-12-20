/**
 * Title: Licence in the AI models list: the pill, the community copy and the dimmed row
 *
 * Purpose: Draw the AI models list at each licence level and check what a person sees about licences, in three
 * parts. The pill on a row names the licence it really has. An installed community copy carries the tag
 * "Community copy", is dimmed at the levels that pass it over, and the sentence under the list says why. A model
 * outside the licence setting is dimmed, never hidden. Each block below says what it pins.
 *
 * Used for: PullModelsModal.tsx (the rows, the sentence under the list), PullModelLicenceSlot.tsx and
 * communityCopy.ts.
 *
 * Solves: a row that looks open source when it is not, a community copy nobody can explain, or an installed model
 * that vanishes from the list because the licence setting hid it.
 *
 * Does not: decide which model answers (tests/test_community_copy_policy.py does) or compare the screen's family
 * lists with the back end's (communityCopyLevelsContract.test.ts does).
 */
import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { PullModelsModal } from "./PullModelsModal";
import { pullModelLicencePillText } from "../pullModelLicencePill";
import { PULL_MODEL_CATALOG } from "../pullModelCatalog";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { type ModelPolicyTierId } from "../modelPolicy";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

// Title: The licence pill in the models list says what the licence really is
//
// Purpose: Pin plan 77 (licence labels, round 3). A row whose licence label is not Apache or MIT
// shows that licence's name in the pill instead of a green "FOSS" (found on the Deck, P77-LICENCE-FILTER).
// Both Qwen 3B sizes that used to sit in "Open source only" despite Qwen's Research licence
// (qwen2.5vl:3b and qwen2.5:3b) left that class in plan 93, so "Open source only" draws them dimmed (plan 105:
// a model outside the setting is dimmed, not hidden).
//
// Plan 96 F18: every row that is not open source now carries an amber pill naming why ("Research only"
// for the Qwen 3B sizes, "Open weight", "Not open", "Unknown"); before, those rows had no pill at all
// and the research-only wording sat in a blurb the list hides.
{

  function renderModal() {
    return render(<PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded />);
  }

  function showAllGroups(container: HTMLElement) {
    // The box remembers this pick for the session, so an earlier test may already have switched it off.
    const toggle = container.querySelector('[aria-label^="Fits this Deck"]') as HTMLButtonElement;
    if (toggle.getAttribute("aria-pressed") === "true") fireEvent.click(toggle);
  }

  function pillFor(container: HTMLElement, tag: string): string | null {
    for (const row of Array.from(container.querySelectorAll(".bonsai-pullmodels-table-row--data"))) {
      const name = row.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent?.replace(/\s*!$/, "").trim();
      if (name === tag) return row.querySelector(".bonsai-pullmodels-chip--foss-inline")?.textContent ?? "";
    }
    return null;
  }

  describe("pullModelLicencePillText", () => {
    it("says FOSS for Apache and MIT labels and for a label-less overlay entry", () => {
      expect(pullModelLicencePillText({ license: "Apache 2.0", licenseClass: "foss" })).toBe("FOSS");
      expect(pullModelLicencePillText({ license: "Apache 2.0 (Gemma)", licenseClass: "foss" })).toBe("FOSS");
      expect(pullModelLicencePillText({ license: "MIT", licenseClass: "foss" })).toBe("FOSS");
      expect(pullModelLicencePillText({ license: "", licenseClass: "foss" })).toBe("FOSS");
    });

    it("names the licence, without the size note, for any other open-source-class entry", () => {
      expect(pullModelLicencePillText({ license: "Qwen Research (3B size)", licenseClass: "foss" })).toBe("Qwen Research");
    });

    it("says Research only for the Qwen Research licence, on all three Qwen 3B rows (plan 96 F18)", () => {
      for (const tag of ["qwen2.5vl:3b", "qwen2.5:3b", "qwen2.5-coder:3b"]) {
        const entry = PULL_MODEL_CATALOG.find((e) => e.tag === tag);
        expect(entry, tag).toBeDefined();
        expect(pullModelLicencePillText(entry!), tag).toBe("Research only");
      }
    });

    it("gives every row that is not open source a short pill naming why (plan 96 F18)", () => {
      expect(pullModelLicencePillText({ license: "Llama 3.2", licenseClass: "open_weight" })).toBe("Open weight");
      expect(pullModelLicencePillText({ license: "Gemma Terms", licenseClass: "open_weight" })).toBe("Open weight");
      expect(pullModelLicencePillText({ license: "MIT", licenseClass: "open_weight" })).toBe("Open weight");
      expect(pullModelLicencePillText({ license: "Some paid licence", licenseClass: "non_foss" })).toBe("Not open");
      expect(pullModelLicencePillText({ license: "MiniCPM", licenseClass: "unknown" })).toBe("Unknown");
      expect(pullModelLicencePillText({ license: "", licenseClass: "unknown" })).toBe("Unknown");
    });

    it("keeps every pill short enough for the 48 px slot: at most two words, 8 letters a word", () => {
      for (const entry of PULL_MODEL_CATALOG) {
        const words = (pullModelLicencePillText(entry) ?? "").split(/\s+/);
        expect(words.length, entry.tag).toBeLessThanOrEqual(2);
        for (const w of words) expect(w.length, `${entry.tag}: ${w}`).toBeLessThanOrEqual(8);
      }
    });
  });

  describe("licence pill in the list", () => {
    it("lists the two Qwen Research 3B models dimmed under Open source only, with a Research only pill, and keeps FOSS on the open ones", async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
      const { container } = renderModal();
      await waitFor(() => expect(pillFor(container, "qwen3.5:4b")).not.toBeNull());
      expect(pillFor(container, "qwen2.5vl:3b")).toBe("Research only"); // shown, not hidden (plan 105)
      expect(pillFor(container, "qwen3.5:4b")).toBe("FOSS");
      showAllGroups(container);
      await waitFor(() => expect(pillFor(container, "qwen2.5:7b")).not.toBeNull());
      expect(pillFor(container, "qwen2.5:3b")).toBe("Research only");
      expect(pillFor(container, "qwen2.5:7b")).toBe("FOSS");
    });

    it("draws a Research only pill on the two Qwen 2.5 3B rows once open-weight models are on, in a different colour class from FOSS (plan 96 F18)", async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
      const { container } = render(
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded modelPolicyTier="open_weight" />
      );
      await waitFor(() => expect(pillFor(container, "qwen2.5vl:3b")).not.toBeNull());
      showAllGroups(container);
      await waitFor(() => expect(pillFor(container, "qwen2.5:3b")).not.toBeNull());
      expect(pillFor(container, "qwen2.5vl:3b")).toBe("Research only");
      expect(pillFor(container, "qwen2.5:3b")).toBe("Research only");
      expect(pillFor(container, "qwen3.5:4b")).toBe("FOSS");
      expect(pillFor(container, "llama3.2:3b")).toBe("Open weight");
      const pill = (tag: string) => {
        for (const row of Array.from(container.querySelectorAll(".bonsai-pullmodels-table-row--data"))) {
          const name = row.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent?.replace(/\s*!$/, "").trim();
          if (name === tag) return row.querySelector(".bonsai-pullmodels-chip--foss-inline") as HTMLElement;
        }
        throw new Error(`no row for ${tag}`);
      };
      expect(pill("qwen2.5:3b").className).toContain("bonsai-pullmodels-chip--licence-name");
      expect(pill("qwen3.5:4b").className).not.toContain("bonsai-pullmodels-chip--licence-name");
    });
  });
}

// Title: The AI models list tags a community copy and says why a licence level passes it over (plan 107, lane M1)
//
// Purpose: The maintainer's pick, mock-up board 6, tab 4, B. An installed community copy (a name with a part before
// the slash) used to sit under "Other installed" with an empty tag slot and no hint, so a person could not tell why a
// question never used it. Now its row carries the tag "Community copy", is dimmed at the levels that pass it over, and
// the sentence under the list says why, in plain words. At the level a person sees: the row's tag, its dimming, and
// the words under the list, at each of the three licence levels.
//
// Used for: PullModelsModal.tsx (renderOtherRow, the sentence under the list), PullModelLicenceSlot.tsx, communityCopy.ts.
//
// Does not: decide which model answers (tests/test_community_copy_policy.py does) or check the screen's family lists
// against the back end's (communityCopyLevelsContract.test.ts does).
{

  const COPY = "hf.co/someone/qwen3-4b-gguf:latest";
  const UNKNOWN_COPY = "someone/zzz-made-up:1b";
  const PLAIN_OTHER = "nomic-embed-text:latest";
  // bonsAI goes by the name only: it says a copy is not checked and its licence may differ, then which levels use it.
  const NOT_CHECKED = "bonsAI does not check a community copy, and its licence may differ from the original model's.";
  const KNOWN_WHY = `${NOT_CHECKED} “Open source only” passes it over. “Also try open-weight models” and “Any installed model” use it.`;
  const UNKNOWN_WHY = `${NOT_CHECKED} “Open source only” and “Also try open-weight models” pass it over. Only “Any installed model” uses it.`;

  async function drawList(tier: ModelPolicyTierId, models: string[]) {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models }));
    const view = render(
      <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded modelPolicyTier={tier} />,
    );
    await waitFor(() => expect(view.container.textContent).toContain("Other installed"));
    const row = (tag: string) =>
      Array.from(view.container.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).find(
        (r) => r.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent?.trim() === tag,
      )!;
    const tagOf = (tag: string) => row(tag).querySelector(".bonsai-pullmodels-foss-slot")?.textContent?.trim() ?? "";
    const dim = (tag: string) => row(tag).classList.contains("bonsai-pullmodels-table-row--dim");
    const legend = () => view.container.querySelector(".bonsai-pullmodels-legend")?.textContent ?? "";
    return { ...view, row, tagOf, dim, legend };
  }

  describe("a community copy in the AI models list", () => {
    beforeEach(() => resetPullModelsBoxMemory());

    it("Open source only: tagged, dimmed, and the words under the list say it is passed over and where it is used", async () => {
      const list = await drawList("open_source_only", [COPY, PLAIN_OTHER]);
      expect(list.tagOf(COPY)).toBe("Community copy");
      expect(list.dim(COPY)).toBe(true);
      expect(list.legend()).toContain(KNOWN_WHY);
      expect(list.legend()).toContain("Dimmed: your licence setting would not use it.");
    });

    it("Also try open-weight models: still tagged, no longer dimmed, and the words still say it is not checked", async () => {
      const list = await drawList("open_weight", [COPY, PLAIN_OTHER]);
      expect(list.tagOf(COPY)).toBe("Community copy");
      expect(list.dim(COPY)).toBe(false);
      expect(list.legend()).toContain(KNOWN_WHY);
    });

    it("Any installed model: tagged and not dimmed, and the words still say it is not checked", async () => {
      const list = await drawList("non_foss", [COPY, UNKNOWN_COPY]);
      expect(list.tagOf(COPY)).toBe("Community copy");
      expect(list.dim(COPY)).toBe(false);
      expect(list.dim(UNKNOWN_COPY)).toBe(false);
      expect(list.legend()).toContain(NOT_CHECKED);
    });

    it("a copy of a name the licence list does not know is dimmed until the top level, and says so in its own words", async () => {
      const middle = await drawList("open_weight", [UNKNOWN_COPY]);
      expect(middle.tagOf(UNKNOWN_COPY)).toBe("Community copy");
      expect(middle.dim(UNKNOWN_COPY)).toBe(true);
      expect(middle.legend()).toContain(UNKNOWN_WHY);
      middle.unmount();
      resetPullModelsBoxMemory();
      const lowest = await drawList("open_source_only", [UNKNOWN_COPY]);
      expect(lowest.dim(UNKNOWN_COPY)).toBe(true);
      expect(lowest.legend()).toContain(UNKNOWN_WHY);
    });

    it("an installed model that is not a community copy gets no tag and no new words", async () => {
      const list = await drawList("open_source_only", [COPY, PLAIN_OTHER]);
      expect(list.tagOf(PLAIN_OTHER)).toBe("");
      expect(list.dim(PLAIN_OTHER)).toBe(false);
      const none = await drawList("open_source_only", [PLAIN_OTHER]);
      expect(none.legend()).not.toContain("community copy");
      expect(none.legend()).not.toContain(NOT_CHECKED);
    });
  });
}

// Title: A model outside the licence setting is dimmed, never hidden (plan 105, lane D5)
//
// Purpose: Pin two things the AI models box got wrong. (1) It opened on 2 rows, not the 3 Deck essentials,
// because the licence setting hid the one essential that is not open source. (2) The licence check ran before
// the rule that keeps an installed model on screen, so an installed model could vanish from the list while
// "Installed N" at the top still counted it. Now a row outside the setting is drawn dimmed and an installed
// model is always drawn, even one that "Fits this Deck" would leave out.
{

  function renderModal(tier: "open_source_only" | "open_weight" = "open_source_only") {
    return render(
      <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded modelPolicyTier={tier} />
    );
  }

  function rows(container: HTMLElement) {
    return Array.from(container.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).map((row) => ({
      tag: row.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent?.replace(/\s*!$/, "").trim() ?? "",
      dim: row.classList.contains("bonsai-pullmodels-table-row--dim"),
    }));
  }

  /** Every model that fits a Deck: all but the Expert (large) group, which "Fits this Deck" leaves out. */
  const FITS = PULL_MODEL_CATALOG.filter((e) => e.group !== "stretch");

  describe("the AI models box and the licence setting", () => {
    beforeEach(() => {
      resetPullModelsBoxMemory();
    });

    it("opens on every model that fits a Deck, the three essentials first, the one that is not open source dimmed", async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
      const { container } = renderModal();
      await waitFor(() => expect(rows(container).length).toBeGreaterThan(0));
      const shown = rows(container);
      expect(shown.slice(0, 3)).toEqual([
        { tag: "gemma4:e2b-it-qat", dim: false },
        { tag: "qwen3.5:4b", dim: false },
        { tag: "qwen2.5vl:3b", dim: true },
      ]);
      expect(shown).toHaveLength(FITS.length);
      expect(FITS.length).toBe(30);
      expect(container.querySelector(".bonsai-pullmodels-strip-count")?.textContent).toBe("30 models");
      // A row is dimmed exactly when its licence class is outside "open source only".
      for (const r of shown) {
        expect(r.dim, r.tag).toBe(FITS.find((e) => e.tag === r.tag)!.licenseClass !== "foss");
      }
    });

    it("dims only the models whose licence is neither open source nor open weight once open-weight models are allowed", async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
      const { container } = renderModal("open_weight");
      await waitFor(() => expect(rows(container).length).toBe(FITS.length));
      const dimmed = rows(container).filter((r) => r.dim).map((r) => r.tag).sort();
      expect(dimmed).toEqual(FITS.filter((e) => e.licenseClass === "unknown").map((e) => e.tag).sort());
    });

    it("always shows an installed model, even one outside the licence setting, and the count at the top agrees", async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["llama3.2:3b"] }));
      const { container } = renderModal();
      await waitFor(() => expect(container.textContent).toContain("Installed (1)"));
      const shown = rows(container);
      expect(shown.find((r) => r.tag === "llama3.2:3b")?.dim).toBe(true);
      expect(container.querySelector(".bonsai-pullmodels-strip-count")?.textContent).toBe(`${shown.length} models`);
    });

    it("keeps an installed model that Fits this Deck would leave out, marked, and counts it in the list", async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["qwen3.5:27b"] }));
      const { container } = renderModal();
      await waitFor(() => expect(container.textContent).toContain("Installed (1)"));
      expect(rows(container).map((r) => r.tag)).toContain("qwen3.5:27b");
      expect(rows(container).map((r) => r.tag)).not.toContain("gemma3:27b");
      const row = Array.from(container.querySelectorAll(".bonsai-pullmodels-table-row--data")).find((r) => r.textContent?.includes("qwen3.5:27b"))!;
      expect(row.textContent).toContain("too big for this Deck");
      expect(row.className).toContain("bonsai-pullmodels-table-row--big");
    });
  });
}
