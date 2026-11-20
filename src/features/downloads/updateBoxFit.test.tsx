/**
 * Title: The "Update Ollama?" box fits the Deck's own screen (plan 107, lane X1)
 *
 * Purpose: The box A on "Update AI & models" opens (updateOllamaBox: the two site lines with the size, then the words that
 * say what is downloaded and, when community copies are installed, that they will not be updated) is drawn as the plugin
 * asks for it, in the Deck's measured numbers with Steam's glide onto the ring's button (deckPopupFit.ts), the same way
 * the community-copy and starter boxes are. With Internet downloads on it opens with the title, the site lines, the words
 * and the buttons all on screen and the ring on Cancel, with no community copy installed and with three; with downloads
 * off it is the "Turn on internet downloads?" box with the same words and the closing paragraph, the words scroll with
 * the site lines pinned, and Down reads to the end with no line skipped and Up comes back. The words' height is worked
 * out from their length at 55 letters a line, a little under what the starter box's own picture showed, so a box that
 * passes here is not taller than it will be on the Deck.
 *
 * Used for: downloadSites.ts (updateOllamaBox, UPDATE_AI_NOTICES), downloadNotice.tsx (the box).
 *
 * Does not: open a real Steam box or wrap lines; the look on the Deck is the maintainer's check.
 */
import type React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";

const hoisted = vi.hoisted(() => ({ modal: null as unknown }));

vi.mock("@decky/ui", async () => {
  const fake = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const showModal = (element: unknown) => {
    hoisted.modal = element;
    return { Close: () => {} };
  };
  return { ...fake, Focusable: SteamRingFocusable, showModal };
});
vi.mock("@decky/api", () => ({ toaster: { toast: () => {} } }));
vi.mock("../../shared/deckyCall", () => ({
  DECKY_RPC_TIMEOUT_MS: 1000,
  callDeckyWithTimeout: async () => ({}),
  formatDeckyRpcError: (e: unknown) => String(e),
}));
vi.mock("../plugin-shell/bonsaiSessionSurvival", () => ({ patchPendingSessionSettingsSnapshot: () => {} }));

import { confirmDownload, downloadNoticeLine, setDownloadPermissionBridge } from "./downloadNotice";
import { UPDATE_AI_NOTICES, updateOllamaBox } from "./downloadSites";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { steamRingHolder } from "../../test-harness/steamRing";
import { WALK_RULES } from "../../test-harness/deckAnswerWalk";
import { layOutDeckPopup, walkWords } from "../../test-harness/deckPopupFit";

const PER_LINE = 55;
const OFF_PARAGRAPH =
  "Internet downloads are off. Turning them on lets bonsAI download only when you press a download button. You can turn them off in Permissions.";
const lines = (text: string) => Math.ceil(text.length / PER_LINE);

function downloads(on: boolean) {
  setDownloadPermissionBridge({
    enabled: on,
    kidsLockActive: false,
    capabilities: { ...DEFAULT_CAPABILITIES, internet_downloads: on },
    setCapabilities: vi.fn(),
    onBeforeDeckyModal: vi.fn(),
    onCompleteDeckyModalClose: (close: () => void) => close(),
  });
}

/** Open the box the way useLocalOllamaSetupFlow asks for it, and lay it out on the Deck's screen. */
async function openBox(installed: string[], downloadsOn: boolean, rule?: (typeof WALK_RULES)[number]) {
  downloads(downloadsOn);
  const options = updateOllamaBox(installed, !downloadsOn);
  void confirmDownload(UPDATE_AI_NOTICES, options);
  const element = hoisted.modal as React.ReactElement;
  const view = render(element);
  const cancel = view.getByText("Cancel");
  await waitFor(() => expect(steamRingHolder()).toBe(cancel));
  const siteLines = UPDATE_AI_NOTICES.reduce((sum, n) => sum + lines(downloadNoticeLine(n)), 0);
  const bodyLines = lines(String(options.body));
  const closing = downloadsOn ? 0 : lines(OFF_PARAGRAPH);
  // Gaps: 8 between the two site lines and 8 under them, and 8 between the words and the paragraph under them when there is one.
  const sitesGaps = 8 + 8;
  const words = { lines: siteLines + bodyLines + closing, gapsPx: sitesGaps + 8 + (closing ? 8 : 0) };
  const title = downloadsOn ? String(options.title) : "Turn on internet downloads?";
  const box = layOutDeckPopup(view.container, title, { words, pinned: { lines: siteLines, gapsPx: sitesGaps }, rule });
  box.glide();
  return { box, cancel, words, view };
}

beforeEach(() => {
  hoisted.modal = null;
  window.localStorage.clear();
  document.body.innerHTML = "";
});

const NONE = ["a:1", "gemma3:4b"];
const COPIES = ["a:1", "someone/qwen3:8b", "hf.co/someone/model-gguf:Q4_K_M", "huggingface.co/x/y:Q4"];

describe.each([
  ["no community copy installed", NONE],
  ["three community copies installed", COPIES],
] as const)("the Update box with %s", (_label, installed) => {
  it.each(WALK_RULES.map((rule) => [rule ?? "no glide", rule] as const))(
    "with downloads on: title, site lines, words and buttons are all on screen at once, nothing to scroll, the ring on Cancel (glide %s)",
    async (_name, rule) => {
      const { box, cancel } = await openBox([...installed], true, rule);
      expect(box.shows(box.titleBox())).toBe(true);
      expect(box.shows(box.wordsBox())).toBe(true);
      expect(box.shows(box.buttonsBox())).toBe(true);
      expect(box.moreSign()).toBeNull();
      expect(steamRingHolder()).toBe(cancel);
    },
  );

  it.each(WALK_RULES.map((rule) => [rule ?? "no glide", rule] as const))(
    "with downloads off: the title, the pinned site lines and the buttons show, Down reads to the end with no line skipped, Up comes back (glide %s)",
    async (_name, rule) => {
      const { box } = await openBox([...installed], false, rule);
      expect(box.shows(box.titleBox())).toBe(true);
      expect(box.shows(box.pinnedBox())).toBe(true);
      expect(box.shows(box.buttonsBox())).toBe(true);
      const down = walkWords(box, "onMoveDown");
      expect(down.problems).toEqual([]);
      expect(down.ended).toBe(true);
      const up = walkWords(box, "onMoveUp");
      expect(up.problems).toEqual([]);
      expect(box.words.scrollTop).toBe(0);
    },
  );
});
