/**
 * Title: D-pad walks in the chat list: Left to Steam's menu, Down from an older answer, stops while writing
 *
 * Purpose: Pin three walks in the chat list: Left out to Steam's menu from its dead ends, Down from an opened older
 * answer onto the newer turns below it, and the sections of an answer still writing as stops from above and below.
 * Each block below is one old test file, with its own header above it.
 *
 * Used for: chatTranscriptNavHelpers.ts, buildAnswerBubbleElement.tsx, leftEdge.ts, MainTabChatTranscript.tsx,
 * buildEarlierList.tsx and liveTurnFocusGraph.ts.
 *
 * Does not: prove real pixels or the ring on the device (the Deck does), or cover how "N earlier" opens by day or
 * game (the earlierByDay and earlierByGame files).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup } from "@testing-library/react";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { registerNavFocus, resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { resetUiDocument } from "../../../shared/dpad/uiDocument";
import { resetEarlierGrouping } from "./useEarlierTurnsPill";
import {
  GAME,
  LINE,
  NOW,
  activate,
  focusOn,
  lineEl,
  nameOf,
  openEarlier,
  press,
  renderChat,
  seconds,
  steamScroll,
  turn,
  walk,
  type ScrollRule,
} from "../../../test-harness/earlierListTestKit";
import { DIR_RIGHT, hearPress, leftsAt, pressLeft, type LeftResult } from "../../../test-harness/steamLeftPress";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { type KbAttachedNote } from "../../../types/inputTransparency";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { steamGlide } from "../../../test-harness/deckAnswerWalk";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/earlierListNavStub")).deckyUiWithNavNodes());

// Title: Left out to Steam's menu from the chat's dead ends
// Purpose: Pin the way out to Steam's menu on Main, on the real transcript: where bonsAI holds Left (an
//          answer's sections, the "N earlier" line, a day line, the game buttons' All), the first and second Left in a
//          row leave the ring where it was and the third puts it on Steam's menu. On "N earlier" with two or more
//          games, the first and second Left flip the list (so it ends as it was) and the third goes out; Right still
//          flips; a Left held down flips once and never leaves. A bounded Up walk from the newest answer to the top,
//          with Steam's scroll modelled three ways, presses Left at every stop: each stop moves the ring inside
//          bonsAI or reaches Steam's menu within three Lefts, and no stop holds it for ever.
// Used for: chatTranscriptNavHelpers.ts (the shared hold, the flip), buildAnswerBubbleElement.tsx (the sections),
//           leftEdge.ts.
// Does not: Know where Steam's own Left goes beyond a row: steamLeftPress.ts stands Steam's side menu in for
//           everything outside the plugin, which is where the Deck put the ring from every left edge it measured
//           (workshop:test-evidence/plan105-P105-M-LEFT-EDGES.json).
{
  const about = (game: string, id: string, at: number): AskThreadCollapsedTurn => ({ ...turn(id, `${game} question ${id}`, at), appName: game });
  const NEWEST = about("Hades", "n1", seconds(9, 2, 11));
  /** Three older Hades questions: one game, so "N earlier" does not flip. */
  const ONE_GAME = [about("Hades", "a1", seconds(9, 1, 8)), about("Hades", "a2", seconds(9, 1, 9)), about("Hades", "a3", seconds(9, 2, 8)), NEWEST];
  /** Yesterday mixes two games (its open day starts with game buttons); today one more. */
  const MIXED = [
    about("Hades", "m1", seconds(9, 1, 8)),
    about("Hollow Knight", "m2", seconds(9, 1, 9)),
    about("Hades", "m3", seconds(9, 1, 10)),
    about("Hollow Knight", "m4", seconds(9, 2, 8)),
    NEWEST,
  ];
  const DAY = "Yesterday · 3";

  const world = {
    ring: () => {
      // focus-patterns-allow: these stand-ins move the page's focus as Steam's ring.
      const el = document.activeElement as HTMLElement | null;
      return el && el !== document.body ? el : null;
    },
    move: (el: HTMLElement) => el.focus(),
  };

  /** Lefts at `stop` until the ring moves or leaves, then back on `stop` (steamLeftPress.ts); Decky's tabindex after. */
  function leftsHere(stop: HTMLElement, stamp: () => void): LeftResult[] {
    const out = leftsAt(stop, world);
    stamp();
    return out;
  }
  const top = (container: HTMLElement) => container.querySelector<HTMLElement>(LINE)!;
  const topWords = (container: HTMLElement) => top(container).querySelector(".bonsai-chat-earlier-pill")?.textContent ?? "";
  const gameButton = (container: HTMLElement, name: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(GAME)).find((b) => b.querySelector(".bonsai-chat-earlier-game-name")?.textContent === name)!;
  const DEAD_END = ["held", "held", "out"];

  describe("the \"N earlier\" line", () => {
    beforeEach(() => {
      resetUiDocument();
      resetNavFocusRegistry();
      resetEarlierGrouping();
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(NOW);
    });
    afterEach(() => {
      cleanup();
      vi.useRealTimers();
    });

    it("about one game: two Lefts hold and the third reaches Steam's menu", () => {
      const { container, stamp } = renderChat({}, ONE_GAME, null);
      focusOn(top(container));
      expect(leftsHere(top(container), stamp)).toEqual(DEAD_END);
    });

    it("about two games: the first and second Left flip the list, which ends as it was, and the third reaches Steam's menu", () => {
      const { container, stamp } = renderChat({}, MIXED, null);
      const line = top(container);
      focusOn(line);
      expect(topWords(container)).toContain("by day");
      const words: string[] = [];
      for (let i = 0; i < 2; i++) {
        act(() => void pressLeft(world));
        words.push(topWords(container));
      }
      expect(words.map((w) => w.split(" · ")[1])).toEqual(["by game", "by day"]);
      let third: LeftResult = "held";
      act(() => {
        third = pressLeft(world).result;
      });
      expect(third).toBe("out");
      expect(topWords(container)).toContain("by day");
      act(() => line.focus());
      expect(leftsHere(line, stamp)).toEqual(DEAD_END);
    });

    it("a Left held down flips once and never leaves", () => {
      const { container, stamp } = renderChat({}, MIXED, null);
      focusOn(top(container));
      const out: LeftResult[] = [];
      for (let i = 0; i < 20; i++) act(() => void out.push(pressLeft(world, i > 0).result));
      stamp();
      expect(out).toEqual(Array(20).fill("held"));
      expect(topWords(container)).toContain("by game");
    });

    it("Right still flips, and a Right between Lefts starts the run again", () => {
      const { container } = renderChat({}, MIXED, null);
      const line = top(container);
      focusOn(line);
      act(() => void pressLeft(world));
      act(() => void pressLeft(world));
      act(() => {
        hearPress(line, DIR_RIGHT);
        (line as HTMLElement & { __nav?: Record<string, () => unknown> }).__nav?.onMoveRight?.();
      });
      expect(topWords(container)).toContain("by game");
      const after: LeftResult[] = [];
      for (let i = 0; i < 3; i++) act(() => void after.push(pressLeft(world).result));
      expect(after).toEqual(DEAD_END);
    });
  });

  describe("an open day", () => {
    beforeEach(() => {
      resetUiDocument();
      resetNavFocusRegistry();
      resetEarlierGrouping();
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(NOW);
    });
    afterEach(() => {
      cleanup();
      vi.useRealTimers();
    });

    it("its day line and the game buttons' All hold twice and hand the third Left to Steam; Left from another button moves along the row", () => {
      const { container, stamp } = renderChat({}, MIXED, null);
      openEarlier(container, stamp);
      activate(lineEl(container, DAY));
      stamp();
      const day = lineEl(container, DAY);
      focusOn(day);
      expect(leftsHere(day, stamp)).toEqual(DEAD_END);
      const all = gameButton(container, "All");
      focusOn(all);
      expect(leftsHere(all, stamp)).toEqual(DEAD_END);
      const hades = gameButton(container, "Hades");
      focusOn(hades);
      expect(leftsHere(hades, stamp)).toEqual(["moved"]);
    });
  });

  describe("a bounded Up walk from the newest answer to the top, with Steam's own scroll modelled", () => {
    beforeEach(() => {
      resetUiDocument();
      resetNavFocusRegistry();
      resetEarlierGrouping();
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(NOW);
    });
    afterEach(() => {
      cleanup();
      vi.useRealTimers();
    });

    it.each<ScrollRule>(["top", "padded", "center"])("under the %s rule: every stop moves the ring or reaches Steam's menu within three Lefts", (rule) => {
      const { container, stamp } = renderChat({}, MIXED, NEWEST.id);
      openEarlier(container, stamp);
      activate(lineEl(container, DAY));
      stamp();
      const scroll = steamScroll(container, rule);
      const sections = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));
      expect(sections.length).toBeGreaterThan(0);
      focusOn(sections[sections.length - 1]!);
      const visited = new Set<HTMLElement>();
      const outcomes: Array<[string, string]> = [];
      for (let i = 0; i < 40; i++) {
        const here = world.ring()!;
        expect(visited.has(here), `${nameOf(here)} visited twice`).toBe(false);
        visited.add(here);
        outcomes.push([nameOf(here), leftsHere(here, stamp).join(" ")]);
        if (!press(container, "Up", scroll.after) || world.ring() === here) break;
      }
      const said = outcomes.map(([n, o]) => `${n}: ${o}`).join("\n");
      for (const [, o] of outcomes) expect(["moved", "out", "held held out"], said).toContain(o);
      const of = (prefix: string) => outcomes.filter(([n]) => n.startsWith(prefix)).map(([, o]) => o);
      expect(of("answer:"), said).toEqual(Array(sections.length).fill("held held out"));
      expect(of(`line:${DAY}`), said).toEqual(["held held out"]);
      expect(of("game:All"), said).toEqual(["held held out"]);
      expect(outcomes[outcomes.length - 1]![1], said).toBe("held held out");
      expect(topWords(container)).toContain("by day");
    });
  });
}

// Title: Down from an opened older answer reaches the newer turns below it, as Up does
//
// Purpose: Pin the Deck finding (workshop:test-evidence/plan93-P93-O4-MIRROR.json): with an older turn
// opened from the "N earlier" list and newer turns drawn below it, Down from the answer's "Show details"
// line jumped straight to the chip slot above the question box, past the "Today" day line and the newer
// question; Up from the slot stopped on both. Down now visits what is drawn below the turn first.
//
// Used for: the older (archived) turn's Down chain in MainTabChatTranscript.tsx and `firstNavBelow` in
// buildEarlierList.tsx.
//
// Solves: a walk test on the real rendered transcript, with the chip slot registered the way the dock
// registers it (so it takes the ring when asked, as on the Deck) and Steam's scroll-into-view modelled
// three ways (earlierListTestKit's `steamScroll`). Two shapes: the next turn behind a day line, and the
// next turn straight below. Down and Up visit the same stops, mirror images, none twice, all on screen.
//
// Does not: model the chip slot's own row; the walk ends once the slot has the ring.
{
  /** Three questions yesterday, three today, then the newest (also today). */
  const TURNS: AskThreadCollapsedTurn[] = [
    ...[1, 2, 3, 4, 5].map((n) => turn(`m${n}`, `monday question ${n}`, seconds(8, 28, 8 + n))),
    ...[1, 2, 3].map((n) => turn(`y${n}`, `yesterday question ${n}`, seconds(9, 1, 8 + n))),
    ...[1, 2, 3].map((n) => turn(`d${n}`, `today question ${n}`, seconds(9, 2, 6 + n))),
    turn("n1", "what is a good first upgrade in Hollow Knight", seconds(9, 2, 11), true),
  ];

  const SLOT = "chip slot";
  const NEWEST = "row:what is a good first upgrade in Hollow Knight";

  /** The dock's chip slot, registered as the dock registers it: asked to take the ring, it does. */
  function chipSlot(): HTMLElement {
    const chip = document.createElement("button");
    chip.setAttribute("aria-label", SLOT);
    document.body.appendChild(chip);
    registerNavFocus("preset-carousel", { current: { TakeFocus: () => (chip.focus(), true) } });
    return chip;
  }

  /** Yesterday's day opened, question `open` opened in it; Today and the newest stay closed. */
  function olderOpen(open: string) {
    const out = renderChat({}, TURNS, open);
    openEarlier(out.container, out.stamp);
    activate(lineEl(out.container, "Yesterday · 3"));
    out.stamp();
    return out;
  }

  function dividerOf(container: HTMLElement): HTMLElement {
    const divider = container.querySelector<HTMLElement>(".bonsai-chat-details-divider");
    if (!divider) throw new Error("the open answer has no Show details line");
    return divider;
  }

  describe("Down from an opened older answer, newer turns below it (plan 93)", () => {
    beforeEach(() => {
      resetUiDocument();
      resetNavFocusRegistry();
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(NOW);
    });
    afterEach(() => {
      cleanup();
      document.body.innerHTML = "";
      vi.useRealTimers();
    });

    it.each(["top", "padded", "center"] as ScrollRule[])(
      "next turn behind a day line, %s rule: Down goes Show details, the day line, the newer question, the slot; Up comes back",
      (rule) => {
        const chip = chipSlot();
        const { container } = olderOpen("y3");
        const model = steamScroll(container, rule);
        const seenVisible: boolean[] = [];
        const after = () => {
          model.after();
          if (document.activeElement !== chip) seenVisible.push(model.visible(document.activeElement!));
        };
        focusOn(dividerOf(container));
        model.after();

        const down = walk(container, "Down", after);
        if (process.env.WALK_DEBUG) console.log("DOWN", rule, down.join(" > "));
        // The newest question is closed, so its Down is Steam's own: the walk model ends on it there. Its
        // Down on the Deck reaches the slot; take the slot from it the way that press does.
        expect(down.slice(1)).toEqual(["line:Today · 3", NEWEST]);
        expect(new Set(down).size).toBe(down.length);

        act(() => {
          chip.focus();
        });
        act(() => {
          chipRowExitUp();
        });
        model.after();
        const up = walk(container, "Up", after);
        if (process.env.WALK_DEBUG) console.log("UP  ", rule, up.join(" > "));
        expect(up.slice(0, down.length)).toEqual([...down].reverse());
        expect(seenVisible.every(Boolean)).toBe(true);
      },
    );

    it("next turn straight below: Down from Show details lands on that turn's question, not the slot; Up comes back", () => {
      chipSlot();
      const { container } = olderOpen("y2");
      const divider = dividerOf(container);
      focusOn(divider);

      expect(press(container, "Down")).toBe(true);
      expect(nameOf(document.activeElement)).toBe("row:yesterday question 3");
      expect(press(container, "Up")).toBe(true);
      expect(document.activeElement).toBe(divider);
    });
  });
}

// Title: While an answer writes, its sections are D-pad stops, Up from below and Down from above
//
// Purpose: Pin the Deck finding (workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json,
// run C): with an answer still writing, Up from the question box went chip row, the "From the notes"
// block, then the turn's Retry, never into the answer's sections, though they are already cut and
// drawn as the finished answer's sections (the picked design: they are stops while it writes).
//
// Used for: the live turn's Up out of the notes block (MainTabChatTranscript.tsx) and out of the chip
// row with no notes block (`focusBottomOfNewestReply`, liveTurnFocusGraph.ts).
//
// Solves: a walk test on the real rendered transcript while the answer writes, inside a pane shaped like
// the Deck's (the dock at its foot, every box following the scroll), with the chip slot registered as the
// dock registers it and Steam's glide after each landing under three rules (deckAnswerWalk.ts's
// `steamGlide`). Down from the question to the chip and Up from the chip visit the same stops, mirror
// images, none twice, every landing on screen, never the turn's Retry on the way down. Bounded walks.
//
// The still-filling last section is a stop like the others: it is the same element after the finish, so a
// ring on it stays there (lane O3's rule), and the walk places it as any section; text growing under it
// runs past the dock as a long section does, read by scrolling.
//
// Does not: model the answer growing between presses; the finish keeping the ring is
// MainTabChatTranscript.streamFinish.test.tsx's.
{
  const SENTENCE = "Dash through the arc rather than away from it, and keep moving between her attacks. ";
  const ANSWER = Array.from({ length: 7 }, (_, i) => `Part ${i + 1}. ${SENTENCE.repeat(4)}`.trim()).join("\n\n");
  /** Most of the answer: several sections closed, the last one still filling. */
  const SO_FAR = `Leaving the Forgotten Crossroads comes first. ${ANSWER.slice(0, Math.floor(ANSWER.length * 0.7))}`;
  const QUESTION = "Walk through every region of Hollow Knight";

  const NOTE: KbAttachedNote = {
    name: "Leaving the Forgotten Crossroads",
    kind: "mechanic",
    card: "Take the lift down once you have the map.",
    trust_tier: "wiki_verified",
    source_host: "hollowknight.wiki",
    source_license: "CC-BY-SA-4.0",
    domain: "strategy",
    game_title: "Hollow Knight",
  } as KbAttachedNote;

  const SLOT = "chip slot";

  function chipSlot(): HTMLElement {
    const chip = document.createElement("button");
    chip.setAttribute("aria-label", SLOT);
    document.body.appendChild(chip);
    registerNavFocus("preset-carousel", { current: { TakeFocus: () => (chip.focus(), true) } });
    return chip;
  }

  function writingChat(notes: boolean) {
    return renderChat(
      {
        isAsking: true,
        isStreamingPreview: true,
        streamDisplayText: SO_FAR,
        askThreadDisplayQuestion: QUESTION,
        askMode: "expert",
        lastExchange: null,
        onRetryLastResponse: () => {},
        liveThinking: { summary: null, reasoning: null, kbAttachedNotes: notes ? [NOTE] : null },
        transparencySnapshot: null,
      },
      [],
      "live",
    );
  }

  /* ---- The Deck's Quick Access pane: y 88 to 366, the dock from 290, every box following the scroll ---- */
  const PANE_TOP = 88;
  const DOCK_TOP = 290;
  const PANE_BOTTOM = 366;
  /** A section of the answer: about six lines of text, shorter than the 202 px band. */
  const SECTION_PX = 120;
  const ROW_PX = 34;

  const rect = (top: number, bottom: number) =>
    ({ top, bottom, left: 0, right: 0, width: 0, height: bottom - top, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

  /**
   * Puts the rendered transcript in a scrolling pane with the dock at its foot, lays every stop out in one
   * column in page order (a section 120 px, anything else 34), gives the answer bubble its 9 px frame, and
   * after each landing applies Steam's glide under `rule` (deckAnswerWalk.ts's `steamGlide`).
   */
  function deckPane(container: HTMLElement, rule: ScrollRule) {
    const pane = document.createElement("div");
    pane.className = "TabContentsScroll";
    Object.defineProperty(pane, "scrollHeight", { value: 3000, configurable: true });
    Object.defineProperty(pane, "clientHeight", { value: PANE_BOTTOM - PANE_TOP, configurable: true });
    pane.getBoundingClientRect = () => rect(PANE_TOP, PANE_BOTTOM);
    const dock = document.createElement("div");
    dock.className = "bonsai-main-tab-dock";
    dock.getBoundingClientRect = () => rect(DOCK_TOP, PANE_BOTTOM);
    document.body.appendChild(pane);
    pane.appendChild(container);
    pane.appendChild(dock);
    const place = (el: HTMLElement, top: number, bottom: number) => {
      el.getBoundingClientRect = () => rect(top - pane.scrollTop, bottom - pane.scrollTop);
    };
    const all = Array.from(container.querySelectorAll<HTMLElement>("button, [tabindex], .bonsai-answer-stop"));
    const isSectionEl = (el: HTMLElement) => el.classList.contains("bonsai-answer-stop");
    const leaves = all.filter((el) => isSectionEl(el) || !all.some((o) => o !== el && el.contains(o)));
    let y = PANE_TOP + 8;
    for (const el of leaves) {
      const h = isSectionEl(el) ? SECTION_PX : ROW_PX;
      place(el, y, y + h);
      y += h + 8;
    }
    const sections = leaves.filter(isSectionEl);
    const bubble = container.querySelector<HTMLElement>(".bonsai-chat-ai-bubble");
    if (bubble && sections.length) {
      const first = sections[0]!.getBoundingClientRect().top + pane.scrollTop;
      const last = sections[sections.length - 1]!.getBoundingClientRect().bottom + pane.scrollTop;
      place(bubble, first - 9, last + 9);
    }
    const after = () => {
      const el = document.activeElement as HTMLElement | null;
      if (el && container.contains(el)) steamGlide(el, pane, rule, { paneTop: PANE_TOP, dockTop: DOCK_TOP });
    };
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.top >= PANE_TOP - 1 && r.bottom <= DOCK_TOP + 4;
    };
    return { pane, after, visible };
  }

  /** Press `dir` until the ring stops moving (or the cap), naming each landing; a section by its place in the answer. */
  function walkNamed(container: HTMLElement, dir: "Up" | "Down", after: () => void, cap = 30): string[] {
    const sections = Array.from(container.querySelectorAll(".bonsai-chat-ai-bubble .bonsai-answer-stop"));
    const name = (el: Element | null) => {
      const at = sections.indexOf(el as Element);
      return at >= 0 ? `section ${at + 1}` : nameOf(el).slice(0, 40);
    };
    const seen = [name(document.activeElement)];
    for (let i = 0; i < cap; i += 1) {
      const before = document.activeElement;
      if (!press(container, dir, after) || document.activeElement === before) break;
      seen.push(name(document.activeElement));
    }
    return seen;
  }

  const isSection = (name: string) => name.startsWith("section ");

  describe("an answer still writing: its sections are stops both ways (plan 93)", () => {
    beforeEach(() => {
      resetUiDocument();
      resetNavFocusRegistry();
      resetAnswerStopRegistry();
    });
    afterEach(() => {
      cleanup();
      document.body.innerHTML = "";
    });

    describe.each([
      ["with a notes block under the answer", true],
      ["with nothing between the answer and the chips", false],
    ])("%s", (_name, notes) => {
      it.each(["top", "padded", "center"] as ScrollRule[])(
        "%s rule: Up from the chip reaches every section, last to first, and Down from the question is its mirror",
        (rule) => {
          const chip = chipSlot();
          const { container, stamp } = writingChat(notes);
          stamp();
          const sections = container.querySelectorAll(".bonsai-chat-ai-bubble .bonsai-answer-stop");
          expect(sections.length).toBeGreaterThan(2);
          const model = deckPane(container, rule);
          const seenVisible: boolean[] = [];
          const after = () => {
            model.after();
            if (container.contains(document.activeElement)) seenVisible.push(model.visible(document.activeElement!));
          };

          act(() => {
            chip.focus();
          });
          /* The page at the answer's end, where Down leaves it and where it follows the writing. From the middle Up
             keeps the reader's place instead (MainTabChatTranscript.readingPlace.test.tsx). */
          model.pane.scrollTop = sections[sections.length - 1]!.getBoundingClientRect().bottom - DOCK_TOP;
          act(() => {
            chipRowExitUp();
          });
          model.after();
          const up = walkNamed(container, "Up", after);
          if (process.env.WALK_DEBUG) console.log("UP  ", notes, rule, up.join(" > "));
          expect(up.filter(isSection)).toHaveLength(sections.length);
          expect(new Set(up).size).toBe(up.length);

          const question = container.querySelector<HTMLElement>(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header");
          focusOn(question!);
          model.after();
          const down = walkNamed(container, "Down", after);
          if (process.env.WALK_DEBUG) console.log("DOWN", notes, rule, down.join(" > "));
          expect(new Set(down).size).toBe(down.length);
          expect(down).not.toContain("RETRY");
          expect(down[down.length - 1]).toBe(SLOT);
          // From the first section to the stop above the chip, Down is Up reversed (Up's last stop is above the answer).
          expect(down.slice(1, -1)).toEqual(up.slice(0, -1).reverse());
          expect(seenVisible.every(Boolean)).toBe(true);
        },
      );

      it("Down from the last section goes on below the answer, never back up to the turn's Retry", () => {
        const chip = chipSlot();
        const { container, stamp } = writingChat(notes);
        stamp();
        deckPane(container, "top");
        const sections = container.querySelectorAll<HTMLElement>(".bonsai-chat-ai-bubble .bonsai-answer-stop");
        const bubble = container.querySelector(".bonsai-chat-ai-bubble")!;
        focusOn(sections[sections.length - 1]!);

        // A press or two may only scroll the rest of the section into view; then the ring leaves the answer.
        for (let i = 0; i < 5 && bubble.contains(document.activeElement); i += 1) expect(press(container, "Down")).toBe(true);
        if (notes) expect(document.activeElement?.closest(".bonsai-kb-notes-block")).not.toBeNull();
        else expect(document.activeElement).toBe(chip);
      });
    });
  });
}
