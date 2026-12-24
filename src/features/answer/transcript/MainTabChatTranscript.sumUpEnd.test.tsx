/**
 * Title: "Sum up this chat" at the end of the chat: the line while it works, the note when it is done
 *
 * Purpose: Pin the maintainer's pick (board 19, tab 2, way A) on the real transcript in the panel's page
 * (transcriptPanelWalk.tsx): the same line the chat shows when it sums itself up stands last in the chat, turns into the
 * note, takes no highlight and scrolls nothing; the D-pad meets the note once each way, with the page's focus and
 * without it; A opens Show details on the summary, also when the newest question is closed.
 *
 * Used for: ChatSumUpEnd.tsx, MainTabChatTranscript.tsx, chatTranscriptNavHelpers.ts, presetRowFocusNav.tsx,
 * buildDetailsPanelElement.tsx, chatSumUpEndStyles.ts.
 *
 * Does not: Run the summary (useChatSumUpJob.test.ts), decide which chat the note belongs to
 * (useChatSlots.summedUpNote.test.ts), or measure real pixels.
 */
import { readFileSync } from "node:fs";
import { act } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { buildBonsaiScopeStylesheet } from "../../../styles/bonsaiScopeStylesheet";
import type { ChatSumUpState } from "../../chats/sum-up/chatSumUpModel";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const page = () => panel.page();

const NOTE = "The chat is summed up. Press to read what it kept.";
const LINE = "Summing up the chat so far";
const CHIPS = [{ id: "kb", rank: 1, label: "KB", attached: true, tier_class: "", body: { title: "t", paths: [], bullets: [] } }];

function saved(id: string, extra: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn {
  const t = turn(id, `question ${id}`);
  return { ...t, transparency: { ...t.transparency!, context_chips: CHIPS } as unknown as AskThreadCollapsedTurn["transparency"], ...extra };
}

function sumUp(over: Partial<ChatSumUpState>): ChatSumUpState {
  return {
    summary: { text: "You asked about the gel.", covers_through_turn_id: "a", turns_covered: 2, written_at: "2026-10-02T12:00:00", model: "m", hidden_notes_left_out: 0, oldest_turns_unread: 0 } as unknown as ChatSumUpState["summary"],
    canSumUp: true, questionsAfterSummary: 1, summingUp: false, summingUpSeconds: null, otherJobRunning: false,
    startSumUp: () => {}, stopSumUp: () => {}, ...over,
  };
}
const WORKING = sumUp({ summingUp: true, summingUpSeconds: 3 });
const DONE = sumUp({ justSummedUp: true });

const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note:not(.bonsai-chat-summary-note--older)";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-chat-summary-note")) return "note";
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return `question ${el.textContent}`;
  return null;
};

let set: (over: Partial<MainTabChatTranscriptProps>) => void = () => {};
function draw(sum: ChatSumUpState | null, turns = [saved("a"), saved("b")], open: string | null = "b", over: Partial<MainTabChatTranscriptProps> = {}) {
  function Screen() {
    const [now, setNow] = useState<Partial<MainTabChatTranscriptProps>>({ chatSumUp: sum, expandedTurnKey: open, ...over });
    set = (o) => act(() => setNow((was) => ({ ...was, ...o })));
    const flip = (key: string) => setNow((was) => ({ ...was, expandedTurnKey: was.expandedTurnKey === key ? null : key }));
    return <MainTabChatTranscript {...chatProps({ onTurnActivate: flip }, turns, open)} {...now} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
const words = () => page().host.querySelector(".bonsai-chat-transcript")!.textContent ?? "";
const noteEl = () => page().host.querySelector<HTMLElement>(".bonsai-chat-summary-note");

describe("the line at the chat's end", () => {
  it("stands last in the chat while it is summed up, and counts the seconds", () => {
    draw(WORKING);
    expect(words().endsWith(`${LINE} · 3 s`)).toBe(true);
    set({ chatSumUp: sumUp({ summingUp: true, summingUpSeconds: 4 }) });
    expect(words().endsWith(`${LINE} · 4 s`)).toBe(true);
    expect(noteEl()).toBeNull();
  });

  it("is there from the press, before any seconds are known", () => {
    draw(sumUp({ summingUp: true }));
    expect(words().endsWith(LINE)).toBe(true);
  });

  it("is the very line of a chat that sums itself up, words and look", () => {
    draw(WORKING);
    const mine = page().host.querySelector(".bonsai-chat-sum-up-end .bonsai-chat-thinking-line")!.outerHTML;
    set({ chatSumUp: null, isAsking: true, expandedTurnKey: "live", askThreadDisplayQuestion: "and then?", liveThinking: { summary: `${LINE} · 3 s` } as MainTabChatTranscriptProps["liveThinking"] });
    expect(page().host.querySelector(".bonsai-chat-thinking-line")!.outerHTML).toBe(mine);
    const py = readFileSync("py_modules/backend/answer/bonsai_stream_tags.py", "utf8");
    expect(py).toContain(`SUMMING_UP_LINE = "${LINE}"`);
  });

  it("is not a stop: the walk passes it by", async () => {
    const s = draw(WORKING);
    s.put("section 0");
    const trail = await s.walk("onMoveDown", BOX);
    expect(trail.join(" > ")).not.toContain("Summing");
    expect(trail.at(-1)).toBe(BOX);
  });

  it("goes with no note when the summary was stopped or failed", () => {
    draw(WORKING);
    set({ chatSumUp: sumUp({}) });
    expect(words()).not.toContain(LINE);
    expect(noteEl()).toBeNull();
    expect(page().host.querySelector(".bonsai-chat-sum-up-end")).toBeNull();
  });
});

describe("the note when it is done", () => {
  it("takes the line's place, moves no highlight and scrolls nothing", () => {
    const s = draw(WORKING);
    const scrolled = vi.fn();
    const pane = page().host.querySelector<HTMLElement>(".TabContentsScroll")!;
    Object.defineProperty(pane, "scrollTop", { get: () => 0, set: scrolled, configurable: true });
    const proto = (page().doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
    proto.scrollIntoView = scrolled;
    s.put("suggestion chips");
    scrolled.mockClear();
    set({ chatSumUp: DONE });
    expect(words().endsWith(NOTE)).toBe(true);
    expect(words()).not.toContain(LINE);
    expect(s.nameOf(page().ring())).toBe("suggestion chips");
    expect(scrolled).not.toHaveBeenCalled();
  });

  it("is gone while the next question is answered", () => {
    draw(DONE);
    set({ isAsking: true, askThreadDisplayQuestion: "next", expandedTurnKey: "live" });
    expect(noteEl()).toBeNull();
  });

  it("asks for no press when the newest question has no details to open", () => {
    const s = draw(DONE, [saved("a"), saved("b", { answer: "Request cancelled.", outcome: "stopped", transparency: undefined })]);
    expect(words().endsWith("The chat is summed up.")).toBe(true);
    expect(s.stops().map(s.nameOf)).not.toContain("note");
  });
});

const SHAPES: Array<[string, () => ReturnType<typeof draw>, (s: ReturnType<typeof draw>) => Promise<void>]> = [
  ["a finished answer", () => draw(DONE), async () => {}],
  ["Show details open", () => draw(DONE), async (s) => { s.put("Show details"); await s.button("onOKButton"); }],
  ["a stopped answer", () => draw(DONE, [saved("a"), saved("b", { outcome: "stopped" })], "b", { lastExchange: null, askStopped: true }), async () => {}],
  ["the newest question closed, an older one open", () => draw(DONE, undefined, "a"), async () => {}],
  ["every question closed", () => draw(DONE, undefined, null), async () => {}],
  ["the troubleshooting hint under it", () => draw(DONE, undefined, "b", { unifiedInput: "why is my game crashing", onNavigateToPermissions: () => {} }), async () => {}],
  ["a live answer not saved yet", () => draw(DONE, [saved("a")], "live", { ollamaResponse: "Run on the gel.", askThreadDisplayQuestion: "live one", transparencySnapshot: saved("x").transparency as MainTabChatTranscriptProps["transparencySnapshot"] }), async () => {}],
];

describe.each(SHAPES)("the walk with %s", (label, make, open) => {
  /* The late looks an opened panel takes (up to 900 ms) run before the walk, never in the middle of it on a busy PC. */
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
    it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet the note once, as the last stop of the chat", async (rule) => {
      const s = make();
      await open(s);
      await act(async () => void vi.advanceTimersByTime(1500));
      const { onScreen } = glideEveryPress(page(), rule);
      const top = s.stops().find((el) => s.nameOf(el) !== "Retry same prompt")!; /* Retry is reached by Left only */
      page().setFocused(true);
      s.put(s.nameOf(top));
      page().setFocused(focused);
      const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
      const up = await walkOnScreen(page(), s, "onMoveUp", s.nameOf(top), onScreen);
      expect(down.at(-1)).toBe(BOX);
      for (const trail of [down, up]) expect(trail.filter((n) => n === "note"), trail.join(" > ")).toHaveLength(1);
      const under = label.startsWith("the troubleshooting") ? /Open Permissions|Dismiss/ : /^suggestion chips$/;
      expect(down[down.indexOf("note") + 1], down.join(" > ")).toMatch(under);
      expect(up[up.indexOf("note") - 1], up.join(" > ")).toMatch(under);
    });
  });
});

describe("A on the note", () => {
  const summaryIsOpen = () => page().host.querySelector(".bonsai-chip-ladder-chip--session.bonsai-chip-ladder-chip--active");

  it.each([["the newest question open", "b"], ["an older question open", "a"], ["every question closed", null]])(
    "opens Show details on the summary, with %s",
    async (_l, open) => {
      vi.useFakeTimers();
      try {
        const s = draw(DONE, undefined, open);
        s.put("note");
        expect(await s.button("onOKButton")).toBe(true);
        await act(async () => void vi.advanceTimersByTime(700));
        expect(summaryIsOpen()).not.toBeNull();
        expect(page().host.querySelector(".bonsai-sumup-card")?.textContent).toContain("You asked about the gel.");
        expect(page().ring()?.closest(".bonsai-sumup-btn"), s.nameOf(page().ring())).not.toBeNull();
      } finally {
        vi.useRealTimers();
      }
    },
  );
});

describe("the room at the chat's end", () => {
  it("holds the note's height while the line shows, and cuts no word at any Text size", () => {
    const css = buildBonsaiScopeStylesheet();
    const rules = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter((m) => m[1]!.includes("bonsai-chat-sum-up"));
    const room = rules.find((m) => /sum-up-room\s*$/.test(m[1]!))![2]!;
    const note = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)].find((m) => /\.bonsai-chat-summary-note\s*$/.test(m[1]!))![2]!;
    for (const same of ["width", "font-size", "line-height"]) {
      const value = (body: string) => new RegExp(`(?:^|\\s)${same}:([^;]*);`).exec(body)![1]!.trim();
      expect(value(room), same).toBe(value(note));
    }
    expect(room).toContain("--bonsai"); /* the Text size step */
    expect(rules.map((m) => m[2]).join()).not.toMatch(/nowrap|ellipsis|max-height/);
    draw(WORKING);
    expect(page().host.querySelector(".bonsai-chat-sum-up-room")?.getAttribute("data-words")).toBe(NOTE);
    expect(words(), "the held room must not read as a note").not.toContain("Press to read");
  });
});
