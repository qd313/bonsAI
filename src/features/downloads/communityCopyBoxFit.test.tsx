/**
 * Title: The community-copy download box fits the Deck's own screen (plan 107, lane M1)
 *
 * Purpose: The box a typed community copy opens (communityCopyDownloadBox: the site line, then the plain words that say
 * the model may not come from its maker, that nothing about it is checked, and which licence levels use it) is drawn as
 * the plugin asks for it, in the Deck's measured numbers with Steam's glide onto the ring's button (deckPopupFit.ts), the
 * same way the starter-models box is (localOllamaStarterSet.boxFit.test.tsx). With Internet downloads on it opens with
 * the title, the site line, the words and the buttons all on screen; with downloads off the "Turn on internet downloads?"
 * paragraph is added and the words scroll, with the site line pinned and no line skipped on the way down and back up.
 * The words' height is worked out from their length at 55 letters a line, a little under what the starter box's own
 * picture showed, so a box that passes here is not taller than it will be on the Deck.
 *
 * Used for: downloadSites.ts (communityCopyDownloadBox), downloadNotice.tsx (the box).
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
import { communityCopyDownloadBox, modelPullNotice } from "./downloadSites";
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

/** Open the box for a typed name, the way usePullModelCustomTagPull asks for it, and lay it out on the Deck's screen. */
async function openBox(name: string, downloadsOn: boolean, rule?: (typeof WALK_RULES)[number]) {
  downloads(downloadsOn);
  const options = communityCopyDownloadBox(name)!;
  const notice = modelPullNotice([name], null);
  void confirmDownload([notice], options);
  const element = hoisted.modal as React.ReactElement;
  const view = render(element);
  const cancel = view.getByText("Cancel");
  await waitFor(() => expect(steamRingHolder()).toBe(cancel));
  const siteLines = lines(downloadNoticeLine(notice));
  const bodyLines = lines(String(options.body));
  const closing = downloadsOn ? 0 : lines(OFF_PARAGRAPH);
  // Gaps: 8 under the pinned site line, and 8 between the words and the paragraph under them when there is one.
  const words = { lines: siteLines + bodyLines + closing, gapsPx: 8 + (closing ? 8 : 0) };
  const title = downloadsOn ? String(options.title) : "Turn on internet downloads?";
  const box = layOutDeckPopup(view.container, title, { words, pinned: { lines: siteLines, gapsPx: 8 }, rule });
  box.glide();
  return { box, cancel, words, view };
}

beforeEach(() => {
  hoisted.modal = null;
  window.localStorage.clear();
  document.body.innerHTML = "";
});

describe.each(["hf.co/someone/model:Q4_K_M", "someone/mistral:7b"])("the box for %s", (name) => {
  it.each(WALK_RULES.map((rule) => [rule ?? "no glide", rule] as const))(
    "with downloads on: title, site line, words and buttons are all on screen at once, nothing to scroll (glide %s)",
    async (_name, rule) => {
      const { box, cancel } = await openBox(name, true, rule);
      expect(box.shows(box.titleBox())).toBe(true);
      expect(box.shows(box.wordsBox())).toBe(true);
      expect(box.shows(box.buttonsBox())).toBe(true);
      expect(box.moreSign()).toBeNull();
      expect(steamRingHolder()).toBe(cancel);
    },
  );

  it.each(WALK_RULES.map((rule) => [rule ?? "no glide", rule] as const))(
    "with downloads off: the site line stays pinned, Down reads to the end with no line skipped, Up comes back (glide %s)",
    async (_name, rule) => {
      const { box } = await openBox(name, false, rule);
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
