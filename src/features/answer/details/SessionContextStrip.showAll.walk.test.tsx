/**
 * Title: A long chat's Session box: the newest five questions, then "Show all 25", walked with the D-pad
 * Purpose: Pin plan 111 lane SD (board 10 tab 1, pick B) at the level the Deck check looks at, where Steam's ring
 *          is and what the box lists. A chat of 25 questions used to be about 29 Downs from the Session chip to the
 *          way out (Deck, 2026-12-11); the box now lists the newest five and one line for the rest.
 * Used for: SessionContextStrip.tsx, drawn by the real transcript's open Show details panel.
 * Solves: From the Session chip Down meets Sum up, five questions, "Show all 25", then the lit question's chips,
 *         and leaves for the suggestion chips; Up is the mirror; no stop twice, and every landing on screen under
 *         Steam's three glide rules. A on "Show all 25" draws all 25 with the ring on the oldest, whole on screen.
 *         A on a question still opens that question's own chips. Five questions or fewer: no line, as before.
 *         All of it with the panel's page focused and without.
 * Does not: Prove Steam's own step on the Deck: a press no handler claims is the next stop as drawn.
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen, type TranscriptWalk } from "../../../test-harness/transcriptPanelWalk";
import { DECK_SCREEN, WALK_RULES, steamGlide, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { TransparencySnapshot } from "../../../types/inputTransparency";

/* Steam runs `onActivate` on A; the shared stand-in page keeps the move handlers and onOKButton. */
const hoisted = vi.hoisted(() => ({ activate: new WeakMap<Element, () => void>() }));
vi.mock("@decky/ui", async () => {
  const { forwardRef } = await import("react");
  const stubs = await (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi();
  const Base = stubs.Focusable as React.ElementType;
  const Focusable = forwardRef<HTMLElement, Record<string, unknown>>(function WithActivate(props, ref) {
    const keep = (el: HTMLElement | null) => {
      if (el && props.onActivate) hoisted.activate.set(el, props.onActivate as () => void);
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };
    return <Base {...props} ref={keep} />;
  });
  return { ...stubs, Focusable };
});

import { MainTabChatTranscript } from "../transcript/MainTabChatTranscript";

const SUM_UP = "Sum up";
const DOCK = "suggestion chips";
const STAMP = [
  ".bonsai-answer-stop", ".bonsai-chat-turn-row-body", ".bonsai-chat-details-divider", ".bonsai-chip-ladder-chip",
  ".bonsai-sumup-btn", ".bonsai-details-session-row", ".bonsai-chat-earlier-pill-row",
].join(", ");

const question = (n: number) => `Question ${n}`;
const questions = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => question(from + i));
/** The one chip question `n` carries, so the box's chips say whose they are. */
const chipOf = (n: number) => `Chip of ${n}`;

/** A finished chat of `count` questions, oldest first, each with one chip of its own. */
function chat(count: number): AskThreadCollapsedTurn[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `t-${i + 1}`,
    question: question(i + 1),
    answer: "Keep moving and circle behind it.",
    transparency: {
      route: "ollama",
      success: true,
      context_chips: [{ id: "c", rank: 1, label: chipOf(i + 1), attached: true, tier_class: "", body: { title: "t", paths: [], bullets: [] } }],
      overflow_skips: [],
    } as unknown as TransparencySnapshot,
  }));
}

const panel = transcriptPanelEachTest();
const page = () => panel.page();

function stopName(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-sumup-btn")) return SUM_UP;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return "open question";
  if (el.classList.contains("bonsai-chip-ladder-chip") && el.closest(".bonsai-details-session-body")) return `box: ${el.textContent}`;
  return null;
}

/** The chat drawn with the dock under it, Show details open, the ring on the Session chip. */
async function onSessionChip(count: number, focused: boolean): Promise<TranscriptWalk> {
  const turns = chat(count);
  const last = turns[count - 1]!;
  const s = panel.draw(
    <MainTabChatTranscript
      {...chatProps({ lastExchange: { question: last.question, answer: last.answer }, transparencySnapshot: last.transparency as TransparencySnapshot }, turns, last.id)}
    />,
    STAMP,
    stopName,
  );
  drawDockUnder(page(), s, chipRowExitUp);
  s.put("Show details");
  expect(await s.button("onOKButton")).toBe(true);
  s.put(chipOf(count));
  await s.press("onMoveRight");
  expect(s.nameOf(page().ring())).toBe(`Session · ${count}`);
  page().setFocused(focused);
  return s;
}

/** A on the ring, as Steam runs it on these rows, and the redraw it causes. */
async function pressA(): Promise<void> {
  const run = hoisted.activate.get(page().ring()!);
  expect(run, "A does nothing on this stop").toBeTruthy();
  await act(async () => run!());
}

const paneEl = () => page().host.querySelector<HTMLElement>(".TabContentsScroll")!;

/**
 * Steam's glide after every press, and once more on the stop the ring ends on: the box's chips hand the ring from
 * their root to the open chip a moment after the press (ContextChipLadder.tsx), and Steam glides to that chip too.
 */
function glided(rule: SteamScrollRule | undefined) {
  if (!rule) return { onScreen: () => {}, scrolled: () => 1 };
  const { onScreen, scrolled } = glideEveryPress(page(), rule);
  const glideThenCheck = () => {
    const ring = page().ring();
    if (ring && paneEl().contains(ring)) steamGlide(ring, paneEl(), rule, { paneTop: DECK_SCREEN.paneTop, dockTop: 290 });
    onScreen();
  };
  return { onScreen: glideThenCheck, scrolled };
}

const listed = () => Array.from(page().host.querySelectorAll(".bonsai-details-session-row")).map((el) => el.textContent);

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("the Session box's list, %s", (_label, focused) => {
  /* Sum up has no Steam nav node of its own (SessionSumUpSection.tsx), so with the page's focus gone Up from the
     list's first question passes it and lands on the Session chip, as it did before this list was cut to five. */
  const metGoingUp = (name: string) => focused || name !== SUM_UP;
  describe.each(WALK_RULES.map((rule) => [String(rule), rule] as const))("under Steam's %s glide", (_rule, rule) => {
    it("25 questions: seven Downs from the Session chip to Show all 25, then the box's chips and out; Up is the mirror", async () => {
      const s = await onSessionChip(25, focused);
      const { onScreen, scrolled } = glided(rule);
      const down = await walkOnScreen(page(), s, "onMoveDown", DOCK, onScreen);
      expect(down).toEqual(["Session · 25", SUM_UP, ...questions(21, 25), "Show all 25", `box: ${chipOf(25)}`, DOCK]);
      expect(down.indexOf("Show all 25")).toBe(7);
      expect(scrolled(), "the walk never scrolled, so the glide was not tested").toBeGreaterThan(0);
      expect(await walkOnScreen(page(), s, "onMoveUp", "Session · 25", onScreen)).toEqual(
        [...down].reverse().filter(metGoingUp),
      );
    });

    it("A on Show all 25 lists every question with the ring on the first one that was hidden, whole on screen", async () => {
      const s = await onSessionChip(25, focused);
      const { onScreen } = glided(rule);
      await walkOnScreen(page(), s, "onMoveDown", "Show all 25", onScreen);
      await pressA();
      expect(listed()).toEqual(questions(1, 25));
      expect(page().host.textContent).not.toContain("Show all");
      expect(s.nameOf(page().ring())).toBe(question(1));
      expect(s.nameOf(page().active())).toBe(question(1));
      onScreen();
      /* Steam tells the page of every button press; the first one ends the looking for a missed transfer. */
      page().doc.dispatchEvent(new Event("vgp_onbuttondown"));
      const down = await walkOnScreen(page(), s, "onMoveDown", DOCK, onScreen);
      expect(down).toEqual([...questions(1, 25), `box: ${chipOf(25)}`, DOCK]);
      const up = await walkOnScreen(page(), s, "onMoveUp", "Session · 25", onScreen);
      expect(up).toEqual([...down].reverse().concat([SUM_UP, "Session · 25"].filter(metGoingUp)));
    });
  });

  it("with no glide from Steam, the row A lands on is brought whole onto the screen by the plugin itself", async () => {
    const s = await onSessionChip(25, focused);
    /* Steam's glide off after this walk: the pane stays where the walk to the line left it. */
    const { onScreen } = glideEveryPress(page(), "top");
    await walkOnScreen(page(), s, "onMoveDown", "Show all 25", onScreen);
    const pane = paneEl();
    pane.getBoundingClientRect = () => ({ top: DECK_SCREEN.paneTop, bottom: DECK_SCREEN.paneTop + 278 }) as DOMRect;
    /* The browser keeps what was on screen in place when rows are drawn above it: the new rows start off the top. */
    pane.scrollTop += 20 * 40;
    Object.defineProperty(pane, "scrollHeight", { value: 20000, configurable: true });
    await pressA();
    expect(s.nameOf(page().ring())).toBe(question(1));
    expect(page().ring()!.getBoundingClientRect().top).toBe(DECK_SCREEN.paneTop + 8);
  });

  it("when Steam's first transfer misses the row it has only just been given, the next look puts the ring there", async () => {
    const s = await onSessionChip(25, focused);
    s.put("Show all 25");
    vi.useFakeTimers();
    try {
      /* The first transfer answers yes and leaves the ring on a neighbour, as the Deck's search jump showed. */
      const real = page().steamMove;
      const asked: string[] = [];
      page().steamMove = (el) => {
        asked.push(s.nameOf(el));
        real(asked.length === 1 ? s.byName(question(25)) : el);
      };
      /* The plain focus behind it does not carry the ring either: the page is out of the browser's focus. */
      page().setFocused(false);
      await pressA();
      expect(s.nameOf(page().ring())).toBe(question(25));
      act(() => void vi.advanceTimersByTime(2500));
      expect(s.nameOf(page().ring())).toBe(question(1));
      expect(asked).toEqual([question(1), question(1)]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("A on a question still opens that question's own chips, before and after Show all", async () => {
    const s = await onSessionChip(25, focused);
    s.put(question(22));
    await pressA();
    expect(s.stops().map(s.nameOf)).toContain(`box: ${chipOf(22)}`);
    s.put("Show all 25");
    await pressA();
    s.put(question(3));
    await pressA();
    expect(s.stops().map(s.nameOf)).toContain(`box: ${chipOf(3)}`);
  });

  it.each([[5, false], [6, true]])("%i questions: the line shows is %s", async (count, shows) => {
    const s = await onSessionChip(count, focused);
    const names = s.stops().map(s.nameOf);
    expect(names.includes(`Show all ${count}`)).toBe(shows);
    expect(listed()).toEqual(questions(count - 4, count));
  });

  it("leaving the Session chip and coming back lists the newest five again", async () => {
    const s = await onSessionChip(25, focused);
    s.put("Show all 25");
    await pressA();
    s.put("Session · 25");
    await s.press("onMoveLeft");
    await s.press("onMoveRight");
    expect(listed()).toEqual(questions(21, 25));
    expect(s.stops().map(s.nameOf)).toContain("Show all 25");
  });
});
