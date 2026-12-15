/**
 * Title: The screenshot just taken, offered in the suggestion chips' place (plan 108f, option C)
 * Purpose: Pin what a person sees and presses when they open bonsAI on Main right after taking a screenshot:
 *          one full-width chip, "Attach the screenshot you just took" with the picture at its left, in the row
 *          the two suggestion chips hold (board 7, tab 6, card C). Up from the question box reaches it, A
 *          attaches the picture and puts the ring back on the question box, and the chips come back. With the
 *          Media library permission off (the value MainTab is handed is the one after the Kids lock) nothing
 *          is asked of the back end and nothing is offered. The help chip still owns the row before it.
 * Used for: FreshScreenshotChip.tsx, MainTabPresetRow.tsx (the third branch), MainTab.tsx (what it hands the
 *           row), useMainTabAskBarFocus.ts (Up from the box). The route is in docs/focus-graph.md, "The
 *           screenshot offer in the chips' place (plan 108f)".
 *          The row never changes under the ring by itself: an offer that arrives while the ring is on the
 *          chips waits until the ring leaves the row, and an offer that goes while the ring is on it hands the
 *          ring to the question box first. A bounded walk through the dock, with Steam's own step and scroll
 *          modelled, visits no stop twice.
 *          And the one exception (plan 111): on the reopening right after bonsAI's own capture, with nothing
 *          pressed, the offer takes the row at once and Steam's transfer carries the ring onto it, once.
 * Does not: Prove the pad on a real screen: Steam's transfer is the stand-in's TakeFocus, recorded, as in
 *           MainTabInjectChipFocus.test.tsx. Measure the row's real sizes or how long the look for the newest
 *           picture takes on the Deck (rows P108F-OFFER-01 to 04).
 */
import React, { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { toaster } from "@decky/api";

import { MainTab } from "../main-tab/MainTab";
import type { MainTabProps } from "../main-tab/MainTab";
import type { AskAttachment, ScreenshotItem } from "../../types/bonsaiUi";
import { stubReducedMotion } from "../../test-harness/reducedMotion";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { pressLeft } from "../../test-harness/steamLeftPress";
import { resetUiDocument } from "../../shared/dpad/uiDocument";
import { registerNavFocus, resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { resetDetailsSlotStore, takeChipSlotFocus } from "../answer/details/detailsSlotStore";
import { useScreenshotBrowser } from "../media/useScreenshotBrowser";
import { endOwnCaptureReopening } from "../media/ownCaptureReopening";
import { refreshFreshScreenshot, resetFreshScreenshotForTests } from "../media/freshScreenshot";
import { steamGlide, WALK_RULES, type SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import { buildSection4Section } from "../../styles/sections/section-4";

type Handlers = Partial<Record<"onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight", (e?: unknown) => unknown>>;
type NavEl = HTMLElement & { __nav?: Handlers };

const hoisted = vi.hoisted(() => ({ transfers: [] as HTMLElement[], boxDeclines: 0, offerDeclines: 0 }));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  /* Keeps the move handlers on the element, and gives `navRef` Steam's TakeFocus: the ring goes to the
     container's first live child. Every transfer is recorded. `boxDeclines` makes Steam decline that many
     transfers to the question box first (the stand-in's box has no field for the plain hop to land on). */
  const withNav = (Base: React.ElementType, isBox = false) =>
    React.forwardRef<HTMLElement, Record<string, unknown>>(function NavStub(props, ref) {
      const { navRef, ...rest } = props as Record<string, unknown> & { navRef?: { current: unknown } };
      const setRef = (el: HTMLElement | null) => {
        if (el) {
          const p = props as Handlers;
          (el as NavEl).__nav = {
            onMoveUp: p.onMoveUp, onMoveDown: p.onMoveDown, onMoveLeft: p.onMoveLeft, onMoveRight: p.onMoveRight,
          };
          if (navRef) {
            navRef.current = {
              TakeFocus: () => {
                if (isBox && hoisted.boxDeclines > 0) {
                  hoisted.boxDeclines -= 1;
                  return false;
                }
                if (hoisted.offerDeclines > 0 && el.querySelector(".bonsai-fresh-shot-chip")) {
                  hoisted.offerDeclines -= 1;
                  return false;
                }
                const target = el.querySelector<HTMLElement>("button:not([disabled]), [tabindex]") ?? el;
                target.focus();
                hoisted.transfers.push(target);
                return true;
              },
            };
          }
        }
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
      };
      return <Base {...rest} ref={setRef} />;
    });
  return {
    ...stubs,
    Navigation: { ...stubs.Navigation, CloseSideMenus: () => {} },
    Focusable: withNav(stubs.Focusable),
    TextField: withNav(stubs.TextField, true),
    Button: withNav(stubs.Button),
  };
});

const OFFER_WORDS = "Attach the screenshot you just took";
const PREVIEW = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

function freshItem(over: Partial<ScreenshotItem> = {}): ScreenshotItem {
  return {
    path: "/home/deck/.local/share/Steam/userdata/<user>/760/remote/367520/screenshots/20261129154512_1.jpg",
    name: "20261129154512_1.jpg",
    mtime: Date.now() / 1000 - 10,
    source: "steam_recent",
    app_id: "367520",
    size_bytes: 412_000,
    preview_data_uri: PREVIEW,
    ...over,
  };
}

type Knobs = { allowed?: boolean; isAsking?: boolean; helpChip?: boolean; aiChip?: boolean };
const attached: Array<AskAttachment | null> = [];

/** The capture's own press, as the paperclip menu calls it on the screen that is showing. */
let takeOwnScreenshot: () => Promise<void> = async () => {};

function Harness({ allowed = true, isAsking = false, helpChip = false, aiChip = false }: Knobs) {
  const [selected, setSelected] = useState<AskAttachment | null>(null);
  takeOwnScreenshot = useScreenshotBrowser({
    getIsAsking: () => isAsking, mediaLibraryAccess: allowed, filesystemWrite: false,
  }).onTakeScreenshot;
  const props = {
    fullBleedRowStyle: {}, isAsking, selectedAttachment: selected, ollamaContext: {}, unifiedInput: "",
    showSlowWarning: false, latencyWarningSeconds: 30, ollamaResponse: "", elapsedSeconds: null,
    lastApplied: null, canSaveDesktopNote: false, onOpenDesktopNoteSave: () => {}, askMode: "strategy",
    askThreadCollapsed: [], expandedTurnKey: null, askThreadDisplayQuestion: "",
    lastExchange: null, transparencySnapshot: null,
    liveReplyFeedbackRating: null, onReplyFeedback: () => {}, onReplyMicroAction: () => {},
    onAskOllama: async () => {}, onTurnActivate: () => {}, onRetryLastResponse: () => {},
    suggestedPrompts: [{ text: "How can I optimize for battery life?" }, { text: "Which Ollama model fits my Deck?" }],
    showPluginHelpChip: helpChip, presetCarouselInject: aiChip ? { text: "Try the flamethrower on the boss" } : null,
    onOpenPluginHelp: () => {},
    recentScreenshots: [], mediaLibraryEnabled: allowed,
    setUnifiedInput: () => {}, setIsUnifiedInputFocused: () => {},
    isUnifiedInputFocused: false, ollamaIp: "127.0.0.1",
    onOpenScreenshotBrowser: () => {}, onTakeScreenshot: () => {}, onCancelAsk: () => {}, onMicInput: () => {},
    setSelectedAttachment: (next: AskAttachment | null) => {
      attached.push(next);
      setSelected(next);
    },
    clearUnifiedInput: () => {}, showSearchClearButton: false, mediaError: "",
    onAskModeChange: () => {}, unifiedInputSurfacePx: 60, usesNativeMultilineField: true,
    unifiedInputHostRef: { current: null }, unifiedInputFieldLayerRef: { current: null },
    unifiedInputMeasureRef: { current: null }, attachActionHostRef: { current: null },
    askBarHostRef: { current: null }, screenshotBrowserHostRef: { current: null },
  } as unknown as MainTabProps;
  return <MainTab {...props} />;
}

let root: HTMLDivElement;
let view: ReturnType<typeof render>;
const aboveTheChat: string[] = [];

function listCalls() {
  return getRpcCallLog().filter((c) => c.method === "list_recent_screenshots");
}
/** Lets the back end's answer arrive and the screen catch up. */
async function settle() {
  for (let i = 0; i < 4; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
  }
}
async function openMain(knobs: Knobs = {}) {
  root = document.createElement("div");
  root.className = "bonsai-scope";
  document.body.appendChild(root);
  view = render(<Harness {...knobs} />, { container: root });
  root.querySelectorAll<HTMLElement>('[data-decky-ui="TextField"]').forEach((el) => el.setAttribute("tabindex", "0"));
  act(() => questionBox().focus());
  await settle();
}
function questionBox(): HTMLElement {
  return root.querySelector<HTMLElement>('[data-decky-ui="TextField"]')!;
}
function offerChip(): HTMLButtonElement | null {
  return root.querySelector<HTMLButtonElement>(`button[aria-label="${OFFER_WORDS}"]`);
}
function suggestionChips(): HTMLElement | null {
  return root.querySelector<HTMLElement>(".bonsai-preset-carousel-focus-root");
}
function ring(): HTMLElement | null {
  return document.activeElement as HTMLElement | null;
}
function nameOf(el: Element | null): string {
  if (!el || el === document.body) return "nothing";
  if (el.closest(`[aria-label="${OFFER_WORDS}"]`)) return "screenshot offer";
  if (el.closest(".bonsai-preset-help-chip")) return "help chip";
  if (el.closest(".bonsai-pyro-inject-chip")) return "suggestion from the AI";
  if (el.closest(".bonsai-preset-carousel-focus-root")) return "suggestion chips";
  if (el === questionBox()) return "question box";
  return (el as HTMLElement).getAttribute("aria-label") ?? el.className;
}
/** One press, as Steam delivers it: the ring's own handler first, then each container's. */
function press(key: keyof Handlers): boolean {
  let el = ring() as NavEl | null;
  let claimed = false;
  act(() => {
    while (el) {
      const h = el.__nav?.[key];
      if (h && h({ preventDefault: () => {} }) === true) {
        claimed = true;
        return;
      }
      el = el.parentElement as NavEl | null;
    }
  });
  return claimed;
}

beforeEach(() => {
  stubReducedMotion(true);
  resetUiDocument();
  resetNavFocusRegistry();
  resetDetailsSlotStore();
  resetFakeDeckyRpc();
  resetFreshScreenshotForTests();
  endOwnCaptureReopening();
  vi.mocked(toaster.toast).mockClear();
  setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
  hoisted.transfers = [];
  hoisted.boxDeclines = 0;
  hoisted.offerDeclines = 0;
  attached.length = 0;
  aboveTheChat.length = 0;
  /* The stops above the chat, as Steam's graph holds them: a press that reaches one is recorded. */
  for (const id of ["chat-name", "tab-bar"] as const) {
    registerNavFocus(id, { current: { TakeFocus: () => { aboveTheChat.push(id); return true; } } });
  }
});
afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
  document.body.innerHTML = "";
});

describe("permission off means no work at all (the pair)", () => {
  it("off: no look at the screenshots, no offer, and the suggestion chips as today", async () => {
    await openMain({ allowed: false });
    expect(listCalls()).toEqual([]);
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
  });

  it("on: one look for the single newest picture of any game, and the offer in the chips' place", async () => {
    await openMain({ allowed: true });
    expect(listCalls()).toEqual([{ method: "list_recent_screenshots", args: ["", 1] }]);
    expect(offerChip()).not.toBeNull();
    expect(suggestionChips()).toBeNull();
  });

  it("switching the permission off while the offer waits takes it away and asks nothing more", async () => {
    await openMain({ allowed: true });
    view.rerender(<Harness allowed={false} />);
    await settle();
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
    expect(listCalls()).toHaveLength(1);
  });

  it("a picture older than two minutes is not offered", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem({ mtime: Date.now() / 1000 - 180 })] }));
    await openMain({ allowed: true });
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
  });
});

describe("what the offer looks like (board 7, tab 6, card C)", () => {
  it("one full-width chip in the chip look, with the picture at its left and the words after it", async () => {
    await openMain();
    const chip = offerChip()!;
    expect(chip.classList.contains("bonsai-preset-glass")).toBe(true);
    expect(chip.style.width).toBe("100%");
    expect(chip.style.minHeight).toBe("26px");
    expect(chip.textContent).toBe(OFFER_WORDS);
    const kids = Array.from(chip.children) as HTMLElement[];
    expect(kids.map((k) => k.tagName)).toEqual(["IMG", "SPAN"]);
    const [picture, words] = kids;
    expect(picture.getAttribute("src")).toBe(PREVIEW);
    expect(picture.getAttribute("alt")).toBe("");
    expect([picture.style.width, picture.style.height, picture.style.borderRadius, picture.style.objectFit]).toEqual([
      "34px",
      "21px",
      "2px",
      "cover",
    ]);
    /* The drawing's 3 px on the left, from the chip look's 8 px (a stylesheet rule this file cannot change). */
    expect(picture.style.marginLeft).toBe("-5px");
    expect(chip.style.gap).toBe("7px");
    /* Long words are cut with "…", never wrapped onto a second line. */
    expect([words.style.whiteSpace, words.style.textOverflow, words.style.overflow]).toEqual(["nowrap", "ellipsis", "hidden"]);
  });

  it("its words brighten to the chips' ringed colour while the ring is on it, the way the chips' labels do", () => {
    const css = buildSection4Section();
    const chip = "button.bonsai-preset-glass.bonsai-fresh-shot-chip";
    const rule = new RegExp(
      `\\.bonsai-scope ${chip.replace(/\./g, "\\.")}\\.gpfocus,\\s*` +
        `:root:not\\(:has\\(\\.gpfocus\\)\\) \\.bonsai-scope ${chip.replace(/\./g, "\\.")}:focus-visible\\s*\\{([^}]*)\\}`,
    );
    const body = css.match(rule)?.[1] ?? "";
    expect(body, "no ringed rule for the offer chip").toMatch(/color:\s*#eef7fd\s*!important/);
    /* Only the words' colour: the pale blue fill is the chips' own ringed rule, already matching this chip. */
    expect(body.replace(/\/\*[\s\S]*?\*\//g, "").trim()).toBe("color: #eef7fd !important;");
  });

  it("the Show details line is not drawn while the offer owns the row, as with the help chip", async () => {
    await openMain();
    expect(root.querySelector(".bonsai-details-slot")).toBeNull();
    expect(root.querySelectorAll(".bonsai-preset-row-host button.bonsai-preset-glass")).toHaveLength(1);
  });

  it("without a small picture from the back end, a blank of the same size holds its place", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem({ preview_data_uri: "" })] }));
    await openMain();
    const chip = offerChip()!;
    expect(chip.querySelector("img")).toBeNull();
    const blank = chip.firstElementChild as HTMLElement;
    expect([blank.style.width, blank.style.height]).toEqual(["34px", "21px"]);
    expect(chip.textContent).toBe(OFFER_WORDS);
  });
});

describe("the D-pad (option C: Up from the box reaches the offer)", () => {
  it("Up from the question box carries the ring to the offer by Steam's transfer", async () => {
    await openMain();
    expect(nameOf(ring())).toBe("question box");
    expect(press("onMoveUp")).toBe(true);
    expect(nameOf(ring())).toBe("screenshot offer");
    expect(hoisted.transfers.map(nameOf)).toEqual(["screenshot offer"]);
  });

  it("Up from the offer leaves the row upward the way the chips do; Down comes back to the box", async () => {
    await openMain();
    press("onMoveUp");
    expect(press("onMoveUp")).toBe(true);
    expect(aboveTheChat).toHaveLength(1);
    expect(nameOf(ring())).toBe("screenshot offer");
    expect(press("onMoveDown")).toBe(true);
    expect(nameOf(ring())).toBe("question box");
  });

  it("with the AI's own chip under it: Up is box, AI chip, offer; Down retraces it", async () => {
    await openMain({ aiChip: true });
    const stops = [nameOf(ring())];
    for (const key of ["onMoveUp", "onMoveUp", "onMoveDown", "onMoveDown"] as const) {
      press(key);
      stops.push(nameOf(ring()));
    }
    expect(stops).toEqual(["question box", "suggestion from the AI", "screenshot offer", "suggestion from the AI", "question box"]);
    expect(aboveTheChat).toEqual([]);
  });

  it("Down into the row from above (the answer's last stop, the first-time card) lands on the offer, as on the chips", async () => {
    await openMain();
    expect(takeChipSlotFocus()).toBe(true);
    expect(nameOf(ring())).toBe("screenshot offer");
  });

  it("Right holds; two Lefts in a row hold and the third reaches Steam's menu", async () => {
    await openMain();
    press("onMoveUp");
    expect(press("onMoveRight")).toBe(true);
    expect(nameOf(ring())).toBe("screenshot offer");
    const world = { ring: () => ring(), move: (el: HTMLElement) => el.focus() };
    const out: string[] = [];
    for (let i = 0; i < 3; i++) act(() => void out.push(pressLeft(world).result));
    expect(out).toEqual(["held", "held", "out"]);
  });
});

describe("A on the offer", () => {
  it("attaches the picture the back end listed, says so once, and puts the ring on the question box", async () => {
    await openMain();
    press("onMoveUp");
    const chip = offerChip()!;
    act(() => {
      fireEvent.click(chip);
    });
    await settle();

    expect(attached).toEqual([
      {
        path: freshItem().path,
        name: "20261129154512_1.jpg",
        source: "recent",
        preview_data_uri: PREVIEW,
        size_bytes: 412_000,
        app_id: "367520",
      },
    ]);
    expect(vi.mocked(toaster.toast)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(toaster.toast).mock.calls[0][0]).toMatchObject({ title: "Screenshot attached" });
    expect(nameOf(ring())).toBe("question box");
    /* The offer goes, the suggestion chips come back, and the picture's row shows under the box. */
    expect(offerChip()).toBeNull();
    expect(chip.isConnected).toBe(false);
    expect(suggestionChips()).not.toBeNull();
    expect(root.querySelector('[aria-label="Attached screenshot 20261129154512_1.jpg"]')).not.toBeNull();
  });

  it("opening the panel again after that offers nothing: the same picture is never offered twice", async () => {
    await openMain();
    act(() => {
      fireEvent.click(offerChip()!);
    });
    await settle();
    cleanup();
    document.body.innerHTML = "";
    await openMain();
    expect(offerChip()).toBeNull();
  });
});

describe("who owns the row", () => {
  it("the help chip wins the row over an offer", async () => {
    await openMain({ helpChip: true });
    expect(root.querySelector(".bonsai-preset-help-chip")).not.toBeNull();
    expect(offerChip()).toBeNull();
  });

  it("while an answer is being written the offer is not drawn and the suggestion chips show", async () => {
    await openMain({ isAsking: true });
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
  });
});

/** The back end's answer held back, so the offer can arrive while the ring is already somewhere. */
function answerLater(): (items: ScreenshotItem[]) => Promise<void> {
  let answer: ((v: unknown) => void) | null = null;
  setRpcHandler("list_recent_screenshots", () => new Promise((r) => (answer = r)));
  return async (items) => {
    answer?.({ success: true, items });
    await settle();
  };
}

describe("the row never changes under the ring by itself", () => {
  it("an offer arriving while the ring is on a suggestion chip waits until the ring leaves the row", async () => {
    const arrive = answerLater();
    await openMain();
    press("onMoveUp");
    expect(nameOf(ring())).toBe("suggestion chips");
    const chipUnderRing = ring();

    await arrive([freshItem()]);
    expect(offerChip(), "the offer replaced the chips under the ring").toBeNull();
    expect(suggestionChips()).not.toBeNull();
    expect(ring()).toBe(chipUnderRing);

    press("onMoveDown");
    await settle();
    expect(nameOf(ring())).toBe("question box");
    expect(offerChip()).not.toBeNull();
    expect(suggestionChips()).toBeNull();
  });

  it("an offer arriving while the ring is on the question box shows at once", async () => {
    const arrive = answerLater();
    await openMain();
    await arrive([freshItem()]);
    expect(offerChip()).not.toBeNull();
    expect(nameOf(ring())).toBe("question box");
  });

  it("the offer going while the ring is on it (the permission switched off) hands the ring to the question box first", async () => {
    await openMain();
    press("onMoveUp");
    expect(nameOf(ring())).toBe("screenshot offer");
    hoisted.transfers = [];

    view.rerender(<Harness allowed={false} />);
    await settle();
    expect(nameOf(ring())).toBe("question box");
    expect(hoisted.transfers.map(nameOf)).toEqual(["question box"]);
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
  });

  it("the same when an answer starts being written with the ring on the offer", async () => {
    await openMain();
    press("onMoveUp");
    view.rerender(<Harness isAsking />);
    await settle();
    expect(nameOf(ring())).toBe("question box");
    expect(offerChip()).toBeNull();
  });

  it("the offer going while the ring is elsewhere moves nothing", async () => {
    await openMain();
    hoisted.transfers = [];
    view.rerender(<Harness allowed={false} />);
    await settle();
    expect(hoisted.transfers).toEqual([]);
    expect(nameOf(ring())).toBe("question box");
    expect(suggestionChips()).not.toBeNull();
  });

  it("if Steam declines that hand-over, the chip goes anyway and the ring is handed on once it is gone", async () => {
    await openMain();
    press("onMoveUp");
    hoisted.transfers = [];
    hoisted.boxDeclines = 1;
    view.rerender(<Harness allowed={false} />);
    await settle();
    expect(hoisted.boxDeclines).toBe(0);
    expect(offerChip()).toBeNull();
    expect(nameOf(ring()), "the ring was left on nothing").toBe("question box");
    expect(hoisted.transfers.map(nameOf)).toEqual(["question box"]);
  });

  it("a second look that finds the same picture (a new object) has neither left nor arrived: nothing moves", async () => {
    await openMain();
    press("onMoveUp");
    hoisted.transfers = [];
    await act(async () => {
      await refreshFreshScreenshot({ allowed: true, now: Date.now() + 6_000 });
    });
    view.rerender(<Harness />);
    await settle();
    expect(hoisted.transfers).toEqual([]);
    expect(nameOf(ring())).toBe("screenshot offer");
    expect(offerChip()).not.toBeNull();
  });
});

describe("the one exception: the reopening right after bonsAI's own capture (plan 111, board 10, tab 7, card B)", () => {
  function closePanel() {
    cleanup();
    document.body.innerHTML = "";
  }
  /** Any button, where every gamepad press arrives: the panel's own page. */
  function gamepadButton(button: number) {
    act(() => void (ring() ?? document.body).dispatchEvent(new CustomEvent("vgp_onbuttondown", { detail: { button }, bubbles: true })));
  }
  function setPage(state: "visible" | "hidden") {
    vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
  }
  async function capture() {
    await act(async () => {
      await takeOwnScreenshot();
    });
  }
  /**
   * bonsAI's own capture, the panel gone, then opened again as the Deck does it: the saved permission arrives
   * a moment after the first drawing, Steam puts the ring on the first suggestion chip, and the picture is
   * still being looked for. The answer is what `arrive` hands over.
   */
  async function ownCaptureThenReopen(): Promise<(items?: ScreenshotItem[]) => Promise<void>> {
    await openMain();
    await capture();
    closePanel();
    return reopen();
  }
  async function reopen(knobs: Knobs = {}) {
    await act(async () => {
      await refreshFreshScreenshot({ allowed: false });
    });
    const arrive = answerLater();
    await openMain(knobs);
    act(() => suggestionChips()?.querySelector<HTMLElement>("button")!.focus());
    if (!knobs.helpChip) expect(nameOf(ring())).toBe("suggestion chips");
    hoisted.transfers = [];
    return (items = [freshItem()]) => arrive(items);
  }
  /** In short steps: the screen catches up only at the end of each one, as it does all the time on the Deck. */
  async function wait(ms: number) {
    for (let gone = 0; gone < ms; gone += 25) {
      await act(async () => void (await new Promise((r) => setTimeout(r, 25))));
    }
  }

  beforeEach(() => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [] }));
    setRpcHandler("take_steam_screenshot", () => ({ success: true, item: freshItem() }));
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("nothing pressed: the offer replaces the chips at once, Steam's transfer puts the ring on it, and one A attaches", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive();
    expect(offerChip(), "the offer still waits for a press").not.toBeNull();
    expect(suggestionChips()).toBeNull();
    expect(hoisted.transfers.map(nameOf)).toEqual(["screenshot offer"]);
    expect(nameOf(ring())).toBe("screenshot offer");

    gamepadButton(1);
    act(() => void fireEvent.click(offerChip()!));
    await settle();
    expect(attached.map((a) => a?.path)).toEqual([freshItem().path]);
    expect(nameOf(ring())).toBe("question box");
    expect(suggestionChips()).not.toBeNull();
  });

  it("the same when the plugin's screen was never rebuilt and only its page was hidden and shown", async () => {
    await openMain();
    setPage("hidden");
    act(() => suggestionChips()!.querySelector<HTMLElement>("button")!.focus());
    hoisted.transfers = [];
    await capture();
    await settle();
    expect(offerChip(), "changed while the panel was closed").toBeNull();
    setPage("visible");
    await settle();
    expect(hoisted.transfers.map(nameOf)).toEqual(["screenshot offer"]);
    expect(suggestionChips()).toBeNull();
  });

  it("the chip under the ring is still there when the ring leaves it, so the ring is never on nothing", async () => {
    const arrive = await ownCaptureThenReopen();
    hoisted.offerDeclines = 2;
    const chipUnderRing = ring();
    await arrive();
    expect(offerChip()).not.toBeNull();
    expect(ring()).toBe(chipUnderRing);
    expect(chipUnderRing!.isConnected).toBe(true);
    await wait(200);
    expect(hoisted.transfers.map(nameOf)).toEqual(["screenshot offer"]);
    expect(suggestionChips()).toBeNull();
  });

  it("Steam refuses the offer to the end: the offer shows and the ring is on the question box", async () => {
    const arrive = await ownCaptureThenReopen();
    hoisted.offerDeclines = 1000;
    await arrive();
    await wait(700);
    expect(offerChip()).not.toBeNull();
    expect(suggestionChips()).toBeNull();
    expect(hoisted.transfers.map(nameOf)).toEqual(["question box"]);
    expect(nameOf(ring())).toBe("question box");
  });

  it("the question box refused as well: the ring is handed on once the chips are gone", async () => {
    const arrive = await ownCaptureThenReopen();
    hoisted.offerDeclines = 1000;
    hoisted.boxDeclines = 1;
    await arrive();
    await wait(700);
    expect(offerChip()).not.toBeNull();
    expect(nameOf(ring())).toBe("question box");
  });

  it("an ordinary reopening, no capture of bonsAI's: the offer waits and the ring stays", async () => {
    const arrive = await reopen();
    await arrive();
    expect(offerChip()).toBeNull();
    expect(hoisted.transfers).toEqual([]);
    expect(nameOf(ring())).toBe("suggestion chips");
  });

  it("a newer picture taken with Steam's own button waits too", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive([freshItem({ path: "/shots/20261129154530_1.jpg", name: "20261129154530_1.jpg" })]);
    expect(offerChip()).toBeNull();
    expect(hoisted.transfers).toEqual([]);
  });

  it.each([["a D-pad press", () => gamepadButton(12)], ["a touch", () => fireEvent.pointerDown(document.body)]])(
    "%s before the picture arrives: the offer waits until the ring leaves the row",
    async (_what, pressSomething) => {
      const arrive = await ownCaptureThenReopen();
      pressSomething();
      await arrive();
      expect(offerChip()).toBeNull();
      expect(hoisted.transfers).toEqual([]);
      expect(nameOf(ring())).toBe("suggestion chips");
      press("onMoveDown");
      await settle();
      expect(offerChip()).not.toBeNull();
      expect(nameOf(ring())).toBe("question box");
    },
  );

  it("a press while Steam is still refusing gives the chips back and moves nothing", async () => {
    const arrive = await ownCaptureThenReopen();
    hoisted.offerDeclines = 1000;
    const chipUnderRing = ring();
    await arrive();
    gamepadButton(12);
    await wait(700);
    expect(offerChip()).toBeNull();
    expect(ring()).toBe(chipUnderRing);
    expect(hoisted.transfers).toEqual([]);
  });

  it("a thumb resting on the stick, or the Quick Access button that opened the panel, is not a press", async () => {
    const arrive = await ownCaptureThenReopen();
    gamepadButton(17);
    gamepadButton(28);
    await arrive();
    expect(hoisted.transfers.map(nameOf)).toEqual(["screenshot offer"]);
  });

  it("once: the reopening after that waits as today", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive();
    expect(nameOf(ring())).toBe("screenshot offer");
    closePanel();
    const arriveAgain = await reopen();
    await arriveAgain();
    expect(offerChip()).toBeNull();
    expect(hoisted.transfers).toEqual([]);
  });

  it("once: closed again before the picture arrived, the next reopening waits as today", async () => {
    await ownCaptureThenReopen();
    closePanel();
    const arriveAgain = await reopen();
    await arriveAgain();
    expect(offerChip()).toBeNull();
    expect(hoisted.transfers).toEqual([]);
  });

  it("the capture failed: nothing changes, even with another fresh picture found", async () => {
    setRpcHandler("take_steam_screenshot", () => ({ success: false, error: "No game is running." }));
    const arrive = await ownCaptureThenReopen();
    await arrive();
    expect(offerChip()).toBeNull();
    expect(hoisted.transfers).toEqual([]);
  });

  it("no picture found: the chips and the ring stay", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive([]);
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
    expect(nameOf(ring())).toBe("suggestion chips");
    expect(hoisted.transfers).toEqual([]);
  });

  it("the help chip owns the row: the offer is not drawn and the ring is left alone", async () => {
    await openMain();
    await capture();
    closePanel();
    const arrive = await reopen({ helpChip: true });
    await arrive();
    await wait(700);
    expect(offerChip()).toBeNull();
    expect(hoisted.transfers).toEqual([]);
  });
});

describe("the clock never moves the ring", () => {
  /** Two minutes and a little: the listed picture was saved ten seconds before the panel opened. */
  const PAST_THE_WINDOW_MS = 115_000;

  async function openOnTheClock() {
    root = document.createElement("div");
    root.className = "bonsai-scope";
    document.body.appendChild(root);
    view = render(<Harness />, { container: root });
    root.querySelectorAll<HTMLElement>('[data-decky-ui="TextField"]').forEach((el) => el.setAttribute("tabindex", "0"));
    act(() => questionBox().focus());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(offerChip()).not.toBeNull();
  }
  function wait(ms: number) {
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  }

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("the two minutes run out with the ring on the offer: chip and ring stay; Down, and the chip is gone, the chips back", async () => {
    await openOnTheClock();
    press("onMoveUp");
    expect(nameOf(ring())).toBe("screenshot offer");
    hoisted.transfers = [];

    wait(PAST_THE_WINDOW_MS);
    expect(offerChip(), "the clock took the chip from under the ring").not.toBeNull();
    expect(nameOf(ring())).toBe("screenshot offer");
    expect(hoisted.transfers).toEqual([]);

    press("onMoveDown");
    wait(10);
    expect(nameOf(ring())).toBe("question box");
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
  });

  it("A on the offer after the two minutes, the ring having stayed on it, still attaches it", async () => {
    await openOnTheClock();
    press("onMoveUp");
    wait(PAST_THE_WINDOW_MS);
    act(() => {
      fireEvent.click(offerChip()!);
    });
    wait(600);
    expect(attached).toHaveLength(1);
    expect(attached[0]?.path).toBe(freshItem().path);
    expect(nameOf(ring())).toBe("question box");
    expect(offerChip()).toBeNull();
  });

  it("the two minutes run out with the ring elsewhere: the chip goes and nothing else moves", async () => {
    await openOnTheClock();
    hoisted.transfers = [];
    wait(PAST_THE_WINDOW_MS);
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
    expect(nameOf(ring())).toBe("question box");
    expect(hoisted.transfers).toEqual([]);
  });
});

describe("a bounded walk through the dock with the offer showing, under Steam's own step and scroll", () => {
  /* The Deck's own screen in points (MainTab.askStrip.deck.test.tsx's numbers): the pane, and the dock fixed at its
     foot holding the offer, the AI's own chip 8 under it, then the question box and its strip. */
  const PANE_TOP = 88;
  const PANE_BOTTOM = 454;
  const DOCK_TOP = PANE_BOTTOM - 135;
  type Box = [number, number];
  const OFFER: Box = [DOCK_TOP, DOCK_TOP + 26];
  const AI_CHIP: Box = [DOCK_TOP + 34, DOCK_TOP + 60];
  const BOX: Box = [DOCK_TOP + 62, PANE_BOTTOM - 29];
  const STRIP: Box = [PANE_BOTTOM - 27, PANE_BOTTOM - 5];
  let pane: HTMLElement;
  const realRect = Element.prototype.getBoundingClientRect;
  const realScroll = Element.prototype.scrollIntoView;

  function screenBox(el: Element): Box {
    if (el.closest(".bonsai-main-tab-dock")) {
      if (el.closest(".bonsai-pyro-inject-chip")) return AI_CHIP;
      if (el.closest(".bonsai-preset-row-host")) return OFFER;
      if (el.closest(".bonsai-unified-input-bottom-actions")) return STRIP;
      return BOX;
    }
    return [PANE_TOP - pane.scrollTop, PANE_TOP + 20 - pane.scrollTop];
  }
  /** Steam's own Up or Down when no handler claims the press: the nearest stop that way, if any. */
  function steamOwnStep(dir: "up" | "down") {
    const from = ring();
    if (!from || from === document.body) return;
    const [fromTop, fromBottom] = screenBox(from);
    const next = Array.from(root.querySelectorAll<HTMLElement>("button:not([disabled]), [tabindex]"))
      .filter((el) => el !== from && !from.contains(el) && !el.contains(from))
      .map((el) => ({ el, box: screenBox(el) }))
      .filter(({ box }) => (dir === "up" ? box[1] <= fromTop : box[0] >= fromBottom))
      .sort((a, b) => (dir === "up" ? b.box[1] - a.box[1] : a.box[0] - b.box[0]))[0]?.el;
    if (next) act(() => next.focus());
  }
  /** Steam's glide after a landing, by the stand-in's own rules (deckAnswerWalk.ts), for anything outside the fixed dock. */
  function glide(el: Element | null, rule: SteamScrollRule | undefined) {
    if (!el || !pane.contains(el) || el.closest(".bonsai-main-tab-dock")) return;
    steamGlide(el as HTMLElement, pane, rule, { paneTop: PANE_TOP, dockTop: DOCK_TOP });
  }
  function stepAndScroll(key: "onMoveUp" | "onMoveDown", rule: SteamScrollRule | undefined) {
    const claimed = press(key);
    if (!claimed) steamOwnStep(key === "onMoveUp" ? "up" : "down");
    glide(ring(), rule);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
  }
  function walk(key: "onMoveUp" | "onMoveDown", rule: SteamScrollRule | undefined, limit = 8): string[] {
    const seen = [nameOf(ring())];
    for (let i = 0; i < limit; i++) {
      const before = ring();
      const left = aboveTheChat.length;
      stepAndScroll(key, rule);
      expect(pane.scrollTop, "the page moved while the ring walked the dock").toBe(0);
      if (aboveTheChat.length > left) return [...seen, "above the chat"];
      if (ring() === before) return seen;
      const name = nameOf(ring());
      expect(seen, `"${name}" visited twice walking ${key}`).not.toContain(name);
      seen.push(name);
    }
    throw new Error(`walk ${key} did not stop within ${limit} presses: ${seen.join(" -> ")}`);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.getBoundingClientRect = function (this: Element) {
      const [top, bottom] = pane && pane.contains(this) ? screenBox(this) : [0, 0];
      return { top, bottom, left: 0, right: 300, width: 300, height: bottom - top, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    };
    /* The plugin's lift off the dock asks for this; nothing in the dock moves, and the walk asserts the page never scrolls. */
    Element.prototype.scrollIntoView = function () {};
  });
  afterEach(() => {
    Element.prototype.getBoundingClientRect = realRect;
    Element.prototype.scrollIntoView = realScroll;
    vi.useRealTimers();
  });

  for (const rule of WALK_RULES) {
    it(`Up: box, AI chip, offer, out above the chat; Down from the offer: AI chip, box, Ask, then it stops (glide: ${rule ?? "none"})`, async () => {
      pane = document.createElement("div");
      pane.className = "TabContentsScroll";
      Object.defineProperty(pane, "clientHeight", { value: PANE_BOTTOM - PANE_TOP, configurable: true });
      root = document.createElement("div");
      root.className = "bonsai-scope";
      root.appendChild(pane);
      document.body.appendChild(root);
      view = render(<Harness aiChip />, { container: pane });
      pane.querySelectorAll<HTMLElement>('[data-decky-ui="TextField"]').forEach((el) => el.setAttribute("tabindex", "0"));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(400);
      });
      expect(offerChip()).not.toBeNull();
      act(() => questionBox().focus());

      expect(walk("onMoveUp", rule)).toEqual(["question box", "suggestion from the AI", "screenshot offer", "above the chat"]);
      expect(nameOf(ring())).toBe("screenshot offer");
      expect(walk("onMoveDown", rule)).toEqual(["screenshot offer", "suggestion from the AI", "question box", "Ask"]);
    });
  }
});
