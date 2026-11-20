/**
 * Title: The starter-models box says it in about 80 words and fits the Deck's own screen with nothing to scroll
 *
 * Purpose: The box before the first downloads, drawn exactly as its two openers ask for it (starterSetBox): "Also install
 * the starter models?" after a first "Install Ollama", "Install the starter set?" from Browse models, and the same words as
 * "Turn on internet downloads?" while Internet downloads are off, as on every fresh install. On 2026-10-25 the old box (238
 * words, the site lines pinned, the words scrolling) was taller than the Deck's screen and its title sat above the top edge
 * (workshop:test-evidence/readme-STARTER-BOX-TOO-TALL.md). Plan 107 (board 6 tab 9, the maintainer's pick "Short: 80 words in
 * place of 238, with nothing to scroll"): the closing paragraph first, the size, one line a site, the line that the voice
 * engine downloads even with the microphone permission off, one line on time. Laid out here in the Deck's measured numbers with
 * Steam's glide onto the ring's button (deckPopupFit.ts): in every case the title, all the words and the buttons show at once,
 * there is no "More below" row, and the ring is on Cancel. Every site the downloads reach is named; the sentences the pick left
 * out are gone.
 *
 * Does not: open a real Steam box or wrap lines. The words' height is worked out from each block's length at 75 letters a line,
 * a quarter under the 100 or so the old box's own picture works out to (14 lines for about 1,000 letters), so a box that fits
 * here is not taller than it will be on the Deck. The look on a PC stand-in and the maintainer's check (P103-STARTER-BOX-01)
 * do the rest.
 */
import type React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, renderHook, waitFor } from "@testing-library/react";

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

import { askThenInstallStarterSet, starterSetBox, starterSetNotices } from "./localOllamaStarterSet";
import { STARTER_LEFT_OUT_STORAGE_KEY } from "./starterSetLeftOut";
import { confirmDownload, setDownloadPermissionBridge } from "../downloads/downloadNotice";
import { MEANING_SEARCH_MODEL_NOTICE, OLLAMA_PROGRAM_NOTICE } from "../downloads/downloadSites";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { steamRingHolder } from "../../test-harness/steamRing";
import { WALK_RULES } from "../../test-harness/deckAnswerWalk";
import { layOutDeckPopup } from "../../test-harness/deckPopupFit";
import { TEXT_SCALE_VAR } from "../../shared/text-size/chatTextSize";
import { usePublishTextScale } from "../../shared/text-size/usePublishTextScale";

const OFF_TITLE = "Turn on internet downloads?";
/** Letters a line holds at the Deck's width, worked out low (see the header). */
const PER_LINE = 75;

/** Every site the starter downloads reach, written out here on purpose rather than read from the code under test. */
const SITES_WITHOUT_OLLAMA = ["registry.ollama.ai", "cloudflarestorage.com", "huggingface.co", "ghcr.io", "archive.ubuntu.com", "security.ubuntu.com"];
const SITES_WITH_OLLAMA = ["ollama.com", "github.com", "githubusercontent.com", ...SITES_WITHOUT_OLLAMA];

/** The old box's sentences the pick left out, and the names it spelled out. */
const LEFT_OUT_WORDS = [
  "already have",
  "one download fails",
  "the others still go ahead",
  "Default model folder",
  "/home/deck/.ollama/models",
  "OLLAMA_MODELS",
  "Plug in",
  "Keep Ollama running",
  "gemma4",
  "nomic-embed-text",
  "tiny.en",
  "base.en",
  "Rough download",
];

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

/** The box useLocalOllamaSetupFlow opens after a first "Install Ollama", asked for the same way. */
function askStarterAfterInstall(downloadsOff: boolean): Promise<boolean> {
  return confirmDownload(starterSetNotices({ withOllama: true }), starterSetBox(true, downloadsOff));
}

/** Draw the box the plugin handed to Steam, with the ring where it opens. */
async function drawHandedBox() {
  const element = hoisted.modal as React.ReactElement<{ onCancel: () => void }>;
  const view = render(element);
  const cancel = view.getByText("Cancel");
  await waitFor(() => expect(steamRingHolder()).toBe(cancel));
  return { view, cancel, pressB: () => element.props.onCancel() };
}

beforeEach(() => {
  hoisted.modal = null;
  window.localStorage.clear();
  document.body.innerHTML = "";
  document.documentElement.style.removeProperty(TEXT_SCALE_VAR);
});

/** The three boxes: what each asks, with downloads on or off, the title it opens under and the sites it must name. */
const BOXES = [
  { name: "after Install Ollama, downloads on", title: "Also install the starter models?", on: true, sites: SITES_WITH_OLLAMA, maxWords: 75, ask: () => askStarterAfterInstall(false) },
  { name: "after Install Ollama, downloads off", title: OFF_TITLE, on: false, sites: SITES_WITH_OLLAMA, maxWords: 98, ask: () => askStarterAfterInstall(true) },
  { name: "Browse models, downloads on", title: "Install the starter set?", on: true, sites: SITES_WITHOUT_OLLAMA, maxWords: 65, ask: () => askThenInstallStarterSet() },
  { name: "Browse models, downloads off", title: OFF_TITLE, on: false, sites: SITES_WITHOUT_OLLAMA, maxWords: 90, ask: () => askThenInstallStarterSet() },
] as const;

/** The words a person reads: the blocks of the box's words that hold a letter or a digit (a "·" is not a word). */
function wordsIn(text: string): number {
  return text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
}

/** The words' own height with no limit: each block's lines at PER_LINE letters, and the gaps written between the blocks. */
function naturalWords(words: HTMLElement, perLine = PER_LINE) {
  const blocks = Array.from((words.querySelector("div") as HTMLElement).children) as HTMLElement[];
  const gapPx = (el: HTMLElement) => Number(/^([\d.]+)px$/.exec(el.style.marginBottom)?.[1] ?? 0);
  return {
    lines: blocks.reduce((sum, b) => sum + Math.ceil((b.textContent ?? "").length / perLine), 0),
    gapsPx: blocks.slice(0, -1).reduce((sum, b) => sum + gapPx(b), 0),
  };
}

/** Open one box on the Deck's screen with the ring on Cancel. */
async function open(box: (typeof BOXES)[number], rule?: (typeof WALK_RULES)[number], perLine = PER_LINE) {
  downloads(box.on);
  const answer = box.ask();
  const drawn = await drawHandedBox();
  const title = Array.from(drawn.view.container.querySelectorAll<HTMLElement>("div")).find((d) => d.textContent === box.title)!;
  const popup = layOutDeckPopup(drawn.view.container, box.title, { words: naturalWords(title.nextElementSibling as HTMLElement, perLine), rule });
  popup.glide();
  return { ...drawn, popup, answer, text: popup.words.textContent ?? "" };
}

describe.each(BOXES)("the starter-models box, $name", (box) => {
  it.each(WALK_RULES.map((rule) => [rule ?? "no glide", rule] as const))(
    "shows its title, all its words and its buttons at once, with nothing to scroll, the ring on Cancel (glide %s)",
    async (_name, rule) => {
      const { popup, cancel } = await open(box, rule);
      expect(popup.shows(popup.titleBox())).toBe(true);
      expect(popup.shows(popup.wordsBox())).toBe(true);
      expect(popup.shows(popup.buttonsBox())).toBe(true);
      // Nothing to scroll: no "More below" row, the words as tall as they are, and no pinned block.
      expect(popup.moreSign()).toBeNull();
      expect(popup.words.scrollHeight).toBeLessThanOrEqual(240);
      expect(popup.pinnedPx).toBe(0);
      expect(steamRingHolder()).toBe(cancel);
    },
  );

  it("says it in a few words: the old box had 238", async () => {
    const { text } = await open(box);
    expect(wordsIn(text)).toBeLessThanOrEqual(box.maxWords);
    expect(wordsIn(text)).toBeLessThan(238);
  });

  it("names every site its downloads reach, and the closing paragraph comes first while downloads are off", async () => {
    const { text } = await open(box);
    for (const site of box.sites) expect(text, site).toContain(site);
    // And every site the box's own notices carry is in its words, read from the notices themselves.
    for (const notice of starterSetNotices({ withOllama: box.sites === SITES_WITH_OLLAMA })) {
      for (const host of (notice.short?.sites ?? notice.site).replace("https://", "").split(/, | and /)) {
        if (host !== "the sites they hand off to") expect(text, host).toContain(host);
      }
    }
    if (box.sites === SITES_WITHOUT_OLLAMA) for (const site of ["ollama.com", "github.com"]) expect(text).not.toContain(site);
    expect(text).toContain("and the sites they hand off to");
    expect(text).toContain("The voice engine downloads even with the microphone permission off.");
    if (box.on) expect(text).not.toContain("Internet downloads are off");
    else expect(text.startsWith("Internet downloads are off. Turning them on lets bonsAI download only when you press a download button. You can turn them off in Permissions.")).toBe(true);
  });

  it("leaves out what the pick left out", async () => {
    const { text } = await open(box);
    for (const gone of LEFT_OUT_WORDS) expect(text, gone).not.toContain(gone);
  });

  it("B installs nothing here", async () => {
    const { pressB, answer } = await open(box);
    pressB();
    await expect(answer).resolves.toBe(false);
  });
});

describe("the short box's lines", () => {
  it("reads closing, size, one line a site, the microphone line, then time, in that order, with Cancel's meaning at the end", async () => {
    const { text } = await open(BOXES[1]);
    const at = (words: string) => text.indexOf(words);
    const order = [
      "Internet downloads are off.",
      "Ollama and the starter set are about 6.9 GB:",
      "ollama.com, github.com, githubusercontent.com · Ollama · about 1.5 GB",
      "registry.ollama.ai, cloudflarestorage.com · the models · about 4.6 GB",
      "huggingface.co · the speech models · about 230 MB",
      "ghcr.io, archive.ubuntu.com, security.ubuntu.com and the sites they hand off to · the voice engine, plus the compilers it builds with · about 500 MB",
      "The voice engine downloads even with the microphone permission off.",
      "It can take a while. Keep the Deck awake and online. Cancel or B installs nothing.",
    ].map(at);
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("what the person left out on the first-time setup stays out of the lines and the size, and the box says so", async () => {
    window.localStorage.setItem(STARTER_LEFT_OUT_STORAGE_KEY, JSON.stringify(["note_search", "voice"]));
    const { text } = await open(BOXES[2]);
    expect(text).toContain("The starter set is about 4.3 GB:");
    expect(text).toContain("registry.ollama.ai, cloudflarestorage.com · the answer model · about 4.3 GB");
    for (const gone of ["huggingface.co", "ghcr.io", "ubuntu.com", "The voice engine downloads"]) expect(text, gone).not.toContain(gone);
    expect(text).toContain("Left out, as you chose at first setup: the note-search model, the speech models and the voice engine.");
  });

  it("on Large text, the largest (a line holds a seventh fewer letters), the title and the buttons still show, and the plainest box still has nothing to scroll", async () => {
    const published = renderHook(() => usePublishTextScale("large"));
    const perLine = PER_LINE / 1.15;
    // The longest box (after Install Ollama, downloads off) may need the scroll here: it still fits the screen.
    const longest = await open(BOXES[1], "top", perLine);
    expect(longest.popup.shows(longest.popup.titleBox())).toBe(true);
    expect(longest.popup.shows(longest.popup.buttonsBox())).toBe(true);
    document.body.innerHTML = "";
    const plainest = await open(BOXES[2], "top", perLine);
    expect(plainest.popup.shows(plainest.popup.titleBox())).toBe(true);
    expect(plainest.popup.shows(plainest.popup.buttonsBox())).toBe(true);
    expect(plainest.popup.moreSign()).toBeNull();
    published.unmount();
  });

  it("every download box keeps its 10-point gap above the buttons", async () => {
    const gapOf = async (title: string, ask: () => Promise<unknown>) => {
      document.body.innerHTML = "";
      void ask();
      const { view } = await drawHandedBox();
      return layOutDeckPopup(view.container, title, { words: 100 }).parts.wordsGap;
    };
    downloads(false);
    expect(await gapOf(OFF_TITLE, () => askStarterAfterInstall(true))).toBe(10);
    downloads(true);
    expect(await gapOf("Also install the starter models?", () => askStarterAfterInstall(false))).toBe(10);
    expect(await gapOf("Install the starter set?", askThenInstallStarterSet)).toBe(10);
    const meaning = `Also download the meaning-search model (${MEANING_SEARCH_MODEL_NOTICE.size})?`;
    const askMeaning = () =>
      confirmDownload([MEANING_SEARCH_MODEL_NOTICE], { always: true, title: meaning, body: "Better note matching.", actionLabel: "Download" });
    expect(await gapOf(meaning, askMeaning)).toBe(10);
    expect(await gapOf("Download from the internet?", () => confirmDownload([OLLAMA_PROGRAM_NOTICE]))).toBe(10);
  });
});
