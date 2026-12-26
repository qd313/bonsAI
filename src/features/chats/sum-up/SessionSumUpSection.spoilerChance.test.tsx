/**
 * Title: The spoiler-chance line on the "What the AI remembers" card, and the D-pad around it
 *
 * Purpose: Pin plan 108c's look A (board 7, tab 8, the maintainer's pick of 2026-12-01) at the level the Deck checks
 *          read it (P108C-CARD-HIGH, P108C-CARD-LOW, P108C-CARD-DPAD, P108C-OLD-CHAT). The rating is the first line
 *          of the card's foot, inside the card's scrolling text: the level's words in the level's colour, and at
 *          medium and high " · " and one reason. The words say "Summary's spoiler chance" (the maintainer's wording
 *          of 2026-12-01), so the line cannot be read as the newest answer's own "Spoilers: low" chip, which sits in
 *          the Session chip's row just above the card. A summary written before this build, or one whose rating is not a
 *          valid one, draws today's card exactly. A on the card still does nothing. And the D-pad walks Sum up again,
 *          the card and the first turn row below it with no stop visited twice, Steam's glide modelled after every
 *          landing (deckAnswerWalk.ts's rules, and none) and the plugin's own lift off the dock after it, every
 *          landing whole above the dock, and the rating line on screen once the card's text is read to its end.
 * Used for: SessionSumUpSection.tsx (the card's foot) and chatSumUpModel.ts (summaryCardSpoilerChance).
 * Does not: lay anything out. jsdom draws nothing, so the card's text has the height row P108C-M-CARD read on the
 *           Deck (2026-11-30: 190 shown, 123 more below) plus the line's own height from the foot's rules, the card's
 *           frame and title line are the points SessionSumUpSection.cardFit.test.tsx works out from the stylesheet,
 *           and every box follows the pane's scrollTop. The first turn row is a stand-in wired the way
 *           SessionContextStrip.tsx wires the real one (Down past the section lands on it; Up from it goes back to
 *           the section's last stop). The colours, and whether the reason wraps, are for the Deck and the
 *           maintainer's eyes (P108C-LOOK-01).
 */
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* Steam's ring stand-in, keeping each control's props by its label so a test can read which presses it hears. */
const heard = vi.hoisted(() => new Map<string, Record<string, unknown>>());
vi.mock("@decky/ui", async () => {
  const react = await import("react");
  const fake = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  const Recording = react.forwardRef<HTMLDivElement, Record<string, unknown>>(function Recording(props, ref) {
    heard.set(String(props["aria-label"] ?? ""), props);
    return react.createElement(SteamRingFocusable, { ...props, ref });
  });
  return { ...fake, Focusable: Recording };
});

import { Focusable } from "@decky/ui";
import { focusLastSumUpStop, SessionSumUpSection } from "./SessionSumUpSection";
import { summaryCardFooter, type ChatSumUpState } from "./chatSumUpModel";
import type { ChatMemorySummary } from "../slots/chatSlotsApi";
import { resetUiDocument } from "../../../shared/dpad/uiDocument";
import { focusDeckOwner } from "../../../shared/dpad/liveTurnFocusGraph";
import { liftForFocus } from "../../../shared/dpad/useDockClearanceOnFocus";
import { steamGlide, steamScrollIntoView, WALK_RULES, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { pressOnRing } from "../../../test-harness/deckPopupFit";
import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../../test-harness/steamRing";

const CARD_LABEL = "What the AI remembers";
const HIGH = { level: "high", reasons: ["ending_in_the_open"] };
const TODAYS_FOOT = "Plus the newest 2 turns, word for word · 1 hidden note left out";
const WRITTEN_AT = new Date().toISOString();

function summary(spoilerChance?: unknown): ChatMemorySummary {
  return {
    text: Array.from({ length: 14 }, (_, i) => `- What was asked in turn ${i + 1}, and the short answer`).join("\n"),
    covers_through_turn_id: "t64",
    turns_covered: 64,
    oldest_turns_unread: 0,
    hidden_notes_left_out: 1,
    written_at: WRITTEN_AT,
    seconds: 1,
    model: "test",
    ...(spoilerChance === undefined ? {} : { spoiler_chance: spoilerChance }),
  } as ChatMemorySummary;
}

function summedUp(s: ChatMemorySummary, startSumUp: () => void = () => {}): ChatSumUpState {
  return {
    summary: s,
    canSumUp: false,
    questionsAfterSummary: 2,
    summingUp: false,
    summingUpSeconds: null,
    otherJobRunning: false,
    startSumUp,
    stopSumUp: () => {},
  };
}

beforeEach(() => {
  heard.clear();
  vi.useFakeTimers();
  resetUiDocument();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

/** The card for `chance` (none: a summary from before plan 108c), drawn on its own. */
function drawCard(chance?: unknown) {
  const startSumUp = vi.fn();
  const { container, unmount } = render(
    <SessionSumUpSection
      state={summedUp(summary(chance), startSumUp)}
      answerInFlight={false}
      onMoveUpFromButton={() => true}
      onMoveDownPastSection={() => false}
    />,
  );
  const card = container.querySelector<HTMLElement>(".bonsai-sumup-card")!;
  const foot = card.querySelector<HTMLElement>(".bonsai-sumup-card-text > .bonsai-sumup-card-foot")!;
  return { card, foot, line: foot.querySelector<HTMLElement>(".bonsai-sumup-card-chance"), startSumUp, unmount };
}

describe("the rating line, as look A draws it", () => {
  it("high: the foot's first line, inside the scrolling text, the level's words in the high colour, then its reason", () => {
    const { card, foot, line } = drawCard(HIGH);
    expect(foot.firstElementChild).toBe(line);
    expect(card.querySelector(".bonsai-sumup-card-head")!.textContent).not.toMatch(/spoiler/i);
    expect(line!.textContent).toBe("Summary's spoiler chance: high · An ending was answered in the open.");
    const level = line!.querySelector<HTMLElement>(".bonsai-sumup-card-chance-level")!;
    expect(level.textContent).toBe("Summary's spoiler chance: high");
    expect(level.classList.contains("bonsai-sumup-card-chance-level--high")).toBe(true);
    // Today's foot words follow on, as they are now.
    expect(foot.textContent).toBe(`${line!.textContent}${TODAYS_FOOT}`);
  });

  it("medium: the saved 'med' reads medium, in the medium colour, with its reason", () => {
    const { line } = drawCard({ level: "med", reasons: ["answers_with_spoilers_on", "risky_answers_uncovered"] });
    expect(line!.textContent).toBe("Summary's spoiler chance: medium · Some answers were given with spoilers on.");
    expect(line!.querySelector(".bonsai-sumup-card-chance-level--med")!.textContent).toBe("Summary's spoiler chance: medium");
  });

  it("low: the level's words alone, in the low colour, no reason", () => {
    const { line } = drawCard({ level: "low", reasons: [] });
    expect(line!.textContent).toBe("Summary's spoiler chance: low");
    expect(line!.querySelector(".bonsai-sumup-card-chance-level--low")!.textContent).toBe("Summary's spoiler chance: low");
  });

  it("a summary written before this build: no line, and the foot is today's, word for word", () => {
    const { card, foot, line } = drawCard();
    expect(line).toBeNull();
    expect(foot.children).toHaveLength(0);
    expect(foot.textContent).toBe(summaryCardFooter(summary(), 2));
    expect(foot.textContent).toBe(TODAYS_FOOT);
    expect(card.textContent).not.toMatch(/spoiler chance/i);
  });

  it.each<[string, unknown]>([
    ["a level outside the three", { level: "banana", reasons: ["ending_in_the_open"] }],
    ["reasons not a list", { level: "high", reasons: "ending_in_the_open" }],
    ["a string in place of the rating", "high"],
  ])("a rating that is not one (%s) draws today's card exactly", (_what, chance) => {
    const today = drawCard();
    const todaysCard = today.card.innerHTML;
    today.unmount();
    expect(drawCard(chance).card.innerHTML).toBe(todaysCard);
  });

  it("a boss's name among the saved reasons never reaches the page", () => {
    const { card, line } = drawCard({ level: "high", reasons: ["Ornstein and Smough", "constructor"] });
    expect(line!.textContent).toBe("Summary's spoiler chance: high");
    expect(document.body.textContent).not.toMatch(/Ornstein|Smough|constructor/);
    expect(card.innerHTML).not.toMatch(/Ornstein|Smough|constructor/);
  });

  it("A on the card does nothing, as before: no A handler, a press changes nothing and starts nothing", () => {
    const { card, startSumUp } = drawCard(HIGH);
    const props = heard.get(CARD_LABEL)!;
    expect(props.onOKButton).toBeUndefined();
    expect(props.onActivate).toBeUndefined();
    expect(props.onClick).toBeUndefined();
    putSteamRingOn(card);
    const before = card.innerHTML;
    let taken: unknown;
    act(() => void (taken = (card as SteamEl).__nav!.onButtonDown!({ detail: { button: 1 } })));
    fireEvent.click(card);
    act(() => void vi.runAllTimers());
    expect(taken).toBe(false);
    expect(startSumUp).not.toHaveBeenCalled();
    expect(steamRingHolder()).toBe(card);
    expect(card.innerHTML).toBe(before);
  });
});

/* ---------- the D-pad, in the Deck's numbers ---------- */

/** The Deck's own screen (page 854 x 454): the pane from 52 to the page's foot. */
const PANE_TOP = 52;
const PANE_BOTTOM = 454;
/**
 * Where the dock starts: 399 as row P108C-M-CARD read it (2026-11-30, the card at 145.4 to 391.3), and 351, the
 * tighter band plan 103 read and the card's rules are sized for (SessionSumUpSection.cardFit.test.tsx).
 */
const DOCKS = [399, 351] as const;
/** The card's frame (1 border + 8 padding, top and bottom), its title line and gap, its text limit and More below row. */
const CARD = { frame: 18, head: 20.5, textLimit: 190, more: 18 } as const;
/** P108C-M-CARD: the text box 190 tall with 123 points more below, on a 32-question chat just summed up. */
const TODAYS_TEXT_PTS = 190 + 123;
/**
 * The rating line from the foot's rules: 10-point words at 1.4 (14 a line) and 3 under it. At high, with its reason,
 * it wraps onto two lines (measured on board 7's drawing, tab 8 part 4, 2026-12-01: 28 at a 14-point line, the
 * card 244 wide): 28 + 3 = 31. At low, one line: 14 + 3 = 17. Today's foot words under it are two lines too (28).
 */
const LINE = { twoLines: 28, oneLine: 14, gap: 3, footWords: 28 } as const;
/** Down the pane's content: plan 81's measured gaps (button, its reason line, the card's top), as cardFit uses. */
const AT = { button: [707.5, 740.2], reason: [745.4, 777.4], cardTop: 783, rowGap: 6, rowHeight: 27, scrollHeight: 3198 } as const;

const rect = (top: number, bottom: number) =>
  ({ top, bottom, left: 0, right: 300, width: 300, height: bottom - top, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

/** An element's scrollTop as the browser keeps it, between 0 and `max()`. */
function keepScrollIn(el: HTMLElement, max: () => number): void {
  let y = 0;
  Object.defineProperty(el, "scrollTop", { configurable: true, get: () => y, set: (v: number) => void (y = Math.max(0, Math.min(max(), v))) });
}

/**
 * The Session view on the Deck's own screen: Sum up again (greyed, with its reason line), the rated card, and the
 * first turn row, the ring on Sum up again where Steam's 116-point line leaves it, everything settled.
 * `textPts`: the card's text with no limit, the rating line included.
 */
function sessionView(dockTop: number, rule: SteamScrollRule | undefined, chance: unknown, textPts: number) {
  const pane = document.createElement("div");
  pane.className = "TabContentsScroll";
  Object.defineProperty(pane, "scrollHeight", { value: AT.scrollHeight, configurable: true });
  Object.defineProperty(pane, "clientHeight", { value: PANE_BOTTOM - PANE_TOP, configurable: true });
  keepScrollIn(pane, () => AT.scrollHeight - (PANE_BOTTOM - PANE_TOP));
  pane.getBoundingClientRect = () => rect(PANE_TOP, PANE_BOTTOM);
  const scope = document.createElement("div");
  scope.className = "bonsai-scope";
  const dock = document.createElement("div");
  dock.className = "bonsai-main-tab-dock";
  dock.getBoundingClientRect = () => rect(dockTop, PANE_BOTTOM);
  pane.append(scope, dock);
  document.body.appendChild(pane);

  const counts = { upPastButton: 0 };
  let rowEl: HTMLElement | null = null;
  render(
    <>
      <SessionSumUpSection
        state={summedUp(summary(chance))}
        answerInFlight={false}
        onMoveUpFromButton={() => {
          counts.upPastButton += 1;
          return true;
        }}
        /* SessionContextStrip.tsx, downPastSumUp with rows: the first row, consumed either way. */
        onMoveDownPastSection={() => focusDeckOwner(rowEl) || true}
      />
      <Focusable
        aria-label="the first turn row"
        ref={(el: HTMLElement | null) => {
          rowEl = el;
        }}
        /* SessionContextStrip.tsx, upFromFirstRow: the section's last stop. */
        {...({ onMoveUp: () => focusLastSumUpStop() } as Record<string, unknown>)}
      >
        how do i beat the mantis lords
      </Focusable>
    </>,
    { container: scope },
  );
  const button = scope.querySelector<HTMLElement>(".bonsai-sumup-btn")!;
  const card = scope.querySelector<HTMLElement>(".bonsai-sumup-card")!;
  const text = card.querySelector<HTMLElement>(".bonsai-sumup-card-text")!;
  const row = rowEl! as HTMLElement;

  const shown = () => Math.min(textPts, CARD.textLimit);
  Object.defineProperty(text, "scrollHeight", { configurable: true, get: () => textPts });
  Object.defineProperty(text, "clientHeight", { configurable: true, get: shown });
  keepScrollIn(text, () => textPts - shown());
  act(() => void text.dispatchEvent(new Event("scroll")));
  const hasMoreRow = () => card.querySelector(".bonsai-sumup-card-more") !== null;
  const cardBottom = () => AT.cardTop + CARD.frame + CARD.head + shown() + (hasMoreRow() ? CARD.more : 0);

  const onScreen = (contentY: number) => contentY - pane.scrollTop + PANE_TOP;
  const boxes = new Map<HTMLElement, () => readonly [number, number]>([
    [button, () => AT.button],
    [scope.querySelector<HTMLElement>(".bonsai-sumup-reason")!, () => AT.reason],
    [card, () => [AT.cardTop, cardBottom()]],
    [row, () => [cardBottom() + AT.rowGap, cardBottom() + AT.rowGap + AT.rowHeight]],
  ]);
  for (const [el, box] of boxes) {
    el.getBoundingClientRect = () => rect(onScreen(box()[0]), onScreen(box()[1]));
    el.scrollIntoView = steamScrollIntoView(pane, el, PANE_BOTTOM);
  }

  pane.scrollTop = AT.button[0] - 116;
  putSteamRingOn(button);
  act(() => void vi.runAllTimers());

  const stops = [button, card, row];
  /**
   * One press as the Deck delivers it: Steam calls the ring holder's move handler; a stop the plugin focused (all
   * three are siblings in the Session view's one container) takes the ring; on a landing Steam glides a moment
   * later and the plugin's own lift follows; then the plugin's settle passes run. Returns whether it was taken.
   */
  const press = (key: "onMoveDown" | "onMoveUp") => {
    const from = steamRingHolder();
    const taken = pressOnRing(key);
    const focused = document.activeElement as HTMLElement | null;
    if (focused && focused !== from && stops.includes(focused)) putSteamRingOn(focused);
    const landed = steamRingHolder();
    act(() => void vi.advanceTimersByTime(100));
    if (landed && landed !== from) {
      steamGlide(landed, pane, rule, { paneTop: PANE_TOP, dockTop });
      liftForFocus(landed);
    }
    act(() => void vi.runAllTimers());
    return taken;
  };
  const whole = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return r.top >= PANE_TOP - 0.01 && r.bottom <= dockTop + 0.01;
  };
  const atEnd = () => text.scrollTop >= textPts - shown() - 1;
  /** The rating line's box on screen: inside the card's text, above today's foot words, moving with the text's scroll. */
  const lineBox = (lineHeight: number) => {
    const textTop = card.getBoundingClientRect().top + CARD.frame / 2 + CARD.head;
    const lineBottomInText = textPts - LINE.footWords - LINE.gap;
    return { top: textTop + lineBottomInText - lineHeight - text.scrollTop, bottom: textTop + lineBottomInText - text.scrollTop, textTop };
  };
  /** The line shows whole: inside the text box's 190 shown points, and between the pane's top and the dock. */
  const lineShows = (lineHeight: number) => {
    const b = lineBox(lineHeight);
    return b.top >= Math.max(b.textTop, PANE_TOP) - 0.01 && b.bottom <= Math.min(b.textTop + shown(), dockTop) + 0.01;
  };

  /**
   * Press `key` until the ring reaches `goal`, at most 12 times. A landing is a stop: each must be new and whole
   * above the dock. A press that keeps the ring on the card is a read, not a stop: it must be taken, move the
   * text the way it points, and leave the whole card above the dock.
   */
  const walk = (key: "onMoveDown" | "onMoveUp", goal: HTMLElement, lineHeight: number) => {
    const problems: string[] = [];
    const landings = [steamRingHolder()!];
    let reads = 0;
    let lineSeenAtEnd = false;
    for (let i = 1; i <= 12 && steamRingHolder() !== goal; i += 1) {
      const from = steamRingHolder();
      const scrollBefore = text.scrollTop;
      const taken = press(key);
      const now = steamRingHolder()!;
      const name = now.getAttribute("aria-label");
      if (taken !== true) problems.push(`press ${i}: not taken`);
      if (now !== from) {
        if (landings.includes(now)) problems.push(`press ${i}: ${name} visited twice`);
        landings.push(now);
        if (!whole(now)) problems.push(`press ${i}: ${name} at ${now.getBoundingClientRect().top} to ${now.getBoundingClientRect().bottom}`);
      } else if (now === card) {
        reads += 1;
        const moved = text.scrollTop - scrollBefore;
        if (moved === 0 || (key === "onMoveDown") !== moved > 0) problems.push(`press ${i}: the text moved ${moved}`);
        if (!whole(card)) problems.push(`press ${i}: the card at ${card.getBoundingClientRect().top}`);
      }
      if (now === card && atEnd() && lineShows(lineHeight)) lineSeenAtEnd = true;
    }
    return { problems, landings, reads, lineSeenAtEnd };
  };

  return { pane, button, card, row, text, press, walk, whole, atEnd, hasMoreRow, counts };
}

describe.each(DOCKS)("on the Deck's own screen with the dock at %i, a long summary rated high", (dockTop) => {
  const textPts = TODAYS_TEXT_PTS + LINE.twoLines + LINE.gap;

  it.each(WALK_RULES.map((rule) => [rule ?? "no glide", rule] as const))(
    "Down: Sum up again, the card read to its end with the line on screen, the first turn row; Up back the same way; no stop twice (Steam's glide: %s)",
    (_name, rule) => {
      const v = sessionView(dockTop, rule, HIGH, textPts);
      expect(v.card.querySelector(".bonsai-sumup-card-text .bonsai-sumup-card-chance")!.textContent).toBe(
        "Summary's spoiler chance: high · An ending was answered in the open.",
      );

      const down = v.walk("onMoveDown", v.row, LINE.twoLines);
      expect(down.problems).toEqual([]);
      expect(down.landings).toEqual([v.button, v.card, v.row]);
      // Today's measured chat took two Downs to its end (96, then 123); the 31-point line still takes two.
      expect(down.reads).toBe(2);
      expect(down.lineSeenAtEnd).toBe(true);

      const up = v.walk("onMoveUp", v.button, LINE.twoLines);
      expect(up.problems).toEqual([]);
      expect(up.landings).toEqual([v.row, v.card, v.button]);
      expect(up.reads).toBe(2);
      expect(v.text.scrollTop).toBe(0);
      expect(v.counts.upPastButton).toBe(0);
    },
  );
});

describe("a short summary's card is one rating line taller (the Deck's own screen, dock at 351, Steam's glide 'top')", () => {
  it("rated low, its text still fits: no More below row, and Down from the card goes straight on to the first turn row", () => {
    const v = sessionView(351, "top", { level: "low", reasons: [] }, 120 + LINE.oneLine + LINE.gap);
    expect(v.hasMoreRow()).toBe(false);
    expect(v.card.getBoundingClientRect().height).toBeCloseTo(CARD.frame + CARD.head + 137, 5);
    const down = v.walk("onMoveDown", v.row, LINE.oneLine);
    expect(down.problems).toEqual([]);
    expect(down.landings).toEqual([v.button, v.card, v.row]);
    expect(down.reads).toBe(0);
    expect(down.lineSeenAtEnd).toBe(true);
  });

  it("rated high, the line tips a text that fitted into scrolling: the card is capped at its tallest and one Down reads to the end", () => {
    const v = sessionView(351, "top", HIGH, 180 + LINE.twoLines + LINE.gap);
    expect(v.hasMoreRow()).toBe(true);
    expect(v.card.getBoundingClientRect().height).toBeCloseTo(CARD.frame + CARD.head + CARD.textLimit + CARD.more, 5);
    const down = v.walk("onMoveDown", v.row, LINE.twoLines);
    expect(down.problems).toEqual([]);
    expect(down.landings).toEqual([v.button, v.card, v.row]);
    expect(down.reads).toBe(1);
    expect(down.lineSeenAtEnd).toBe(true);
  });
});
