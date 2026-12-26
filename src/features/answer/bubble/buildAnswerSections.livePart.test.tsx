/**
 * Title: The growing part of an answer keeps every finished word and cover in view (plan 118, package 3)
 *
 * Purpose: On the Deck (2026-12-25, plan117-C6-JUMP-END.json, try 3) 520 letters a person could already read
 * vanished behind "Code block incoming…" while the answer was written, came back 2.2 s later, and the page jumped
 * from 277 up to 41. The growing part drew one thing only: the waiting box, or the newest words. These tests draw
 * the whole bubble beat by beat and read what is on screen: no word goes, no cover goes or opens, one D-pad stop.
 *
 * Used for: nothing -- these are tests. The first replays that answer's own words, written again in the marks the
 * AI used, since the Deck's recording holds what was drawn and not the marks.
 *
 * Does not: Measure pixels (jsdom has no layout). The page's step back is counted from the drawn words, a line of
 * 45 letters and the boxes at their Deck heights, on a page that keeps its end in view as the follow does.
 */
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { FENCE_STREAM_WAIT_LABEL } from "../stream/streamMarkdownPrepare";
import { StreamScrambleContext, type StreamScrambleContextValue } from "../stream/streamScrambleContext";
import { resetLiveScrambleMemoForTests } from "../stream/liveScrambleMemo";

const SCRAMBLE_ON: StreamScrambleContextValue = { enabled: true, settleMs: 400 };
const SCRAMBLE_OFF: StreamScrambleContextValue = { ...SCRAMBLE_ON, enabled: false };

function bubble(body: string, scramble: StreamScrambleContextValue, streaming = true) {
  return (
    <StreamScrambleContext.Provider value={scramble}>
      {buildAnswerBubbleElement({
        body,
        streaming,
        spoilerMaskingEnabled: true,
        maxWidthCss: "100%",
        answerKey: "live",
      })}
    </StreamScrambleContext.Provider>
  );
}

const LAST_WORDS = "you might try increasing it within the safe hardware limits.";
const JUMP_ANSWER = [
  "Dealing with stutter in a Steam Deck game requires a tiered approach, starting with basic performance adjustments " +
    "and escalating to deeper system fixes.\n",
  "1. **Initial Performance Checks (The Easiest Fixes):**",
  "   * **Lower Resolution or Enable FSR:** If the game stutters, the simplest first step is to reduce the visual " +
    "load. Lowering the resolution directly reduces the number of pixels the GPU has to render, which often smooths " +
    "out frame pacing issues.",
  "   * **Wait for Shader Compilation:** If the stutter occurs right after launching the game, give it a minute. The " +
    "first time the game runs, shaders are compiling, which causes temporary stuttering that usually resolves itself " +
    "once compilation is complete.\n",
  "2. **Power and Clock Settings (Hardware Tuning):**",
  "   * **TDP and GPU Clock Adjustment:** If the system is running hot or experiencing throttling, you can manually " +
    "adjust the power limits. The Steam Deck APU supports a TDP range of 3-15 watts and a GPU clock of 200-1600 MHz. " +
    "If you suspect throttling is causing stutter, you can attempt to slightly increase the power budget, though be " +
    "mindful of thermal limits.",
  `   * For example, if you are running at a lower TDP and experiencing performance dips, ${LAST_WORDS}`,
  '   ```json\n   {"fps_limit": 40, "resolution": "1280x800"}\n   ```',
  "   * **Reasoning:** Adjusting these settings directly impacts how much power the GPU can draw and how fast it can " +
    "clock, which can mitigate performance dips caused by thermal throttling or insufficient power allocation.\n",
  "3. **System and Software Fixes (Intermediate Steps):**",
  "   * **Reboot:** After a failed game exit a full reboot is necessary.",
].join("\n");

const words = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();
const stops = (root: Element) => [...root.querySelectorAll<HTMLElement>(".bonsai-answer-stop")];
/** The words a person can read: everything drawn but the waiting box, and no bold mark still half written. */
function readable(root: Element): string {
  const copy = root.querySelector(".bonsai-chat-ai-bubble")!.cloneNode(true) as Element;
  copy.querySelectorAll(".bonsai-stream-fence-wait").forEach((box) => box.remove());
  return words(copy).replace(/[*`]/g, "");
}
const LINE_PX = 21;
const WAIT_BOX_PX = 48.6;
/** A code box's frame round its one line: the Deck's answer fell by 41 when one was taken out. */
const CODE_FRAME_PX = 20;
function heightOf(root: Element): number {
  const lines = [...root.querySelectorAll(".bonsai-md-p, .bonsai-md-li, .bonsai-md-fenced-pre")]
    .filter((el) => !el.querySelector(".bonsai-md-p, .bonsai-md-li"))
    .reduce((sum, el) => sum + Math.ceil(words(el).length / 45), 0);
  const code = root.querySelectorAll(".bonsai-md-fenced-pre").length * CODE_FRAME_PX;
  return lines * LINE_PX + code + root.querySelectorAll(".bonsai-stream-fence-wait").length * WAIT_BOX_PX;
}

beforeEach(() => {
  vi.useFakeTimers();
  resetLiveScrambleMemoForTests();
});
afterEach(() => {
  vi.useRealTimers();
});

describe.each([
  ["on", SCRAMBLE_ON],
  ["off", SCRAMBLE_OFF],
])("an answer with a code block in the middle, scramble %s", (_name, scramble) => {
  it("never takes a word away, and the page never steps back", () => {
    const { container, rerender } = render(bubble("Dealing", scramble));
    let before = "";
    let page = 0;
    let sawBoxUnderWords = false;
    for (let end = 12; end < JUMP_ANSWER.length + 12; end += 12) {
      act(() => rerender(bubble(JUMP_ANSWER.slice(0, end), scramble)));
      act(() => vi.advanceTimersByTime(1000));
      const now = readable(container);
      /* The last word may still change while it is written. */
      const kept = before.replace(/\S*$/, "").trim();
      expect(now.startsWith(kept), `at ${end}: "${kept.slice(-60)}" went, now "${now.slice(-60)}"`).toBe(true);
      before = now;
      const top = Math.max(0, heightOf(container) - 300);
      expect(page - top, `the page steps back at ${end}`).toBeLessThanOrEqual(25);
      page = top;
      const box = container.querySelector(".bonsai-stream-fence-wait");
      if (box) {
        expect(words(box)).toBe(FENCE_STREAM_WAIT_LABEL);
        const stop = box.closest(".bonsai-answer-stop")!;
        expect(stop).toBe(stops(container).pop());
        if (words(stop).includes(LAST_WORDS)) sawBoxUnderWords = true;
      }
    }
    expect(sawBoxUnderWords).toBe(true);
    expect(readable(container)).toContain("a full reboot is necessary.");
  });

  it("keeps words, a cover and the words after it, and never puts a covered word on the page", () => {
    const before = "Walk to the left of the arena first.";
    const cover = "```bonsai-spoiler\nThe Hollow Knight turns on you.\n```";
    const { container, rerender } = render(bubble(before, scramble));
    const draw = (body: string) => {
      act(() => rerender(bubble(body, scramble)));
      expect(container.innerHTML).not.toMatch(/turns on you|Hollow/);
      act(() => vi.advanceTimersByTime(110));
      expect(container.innerHTML).not.toMatch(/turns on you|Hollow/);
    };
    /* As the back end sends it: a cover arrives closed, and its closing mark moves on as it grows. */
    draw(`${before}\n\`\`\`bonsai-spoiler\nThe Hollow\n\`\`\`\n`);
    expect(container.querySelectorAll(".bonsai-spoiler-reveal-target")).toHaveLength(1);
    expect(words(container)).toContain(before);
    for (const after of ["\n", "\nThen", "\nThen heal behind the pillar", "\nThen heal behind the pillar.\n\nWatch his"]) {
      draw(`${before}\n${cover}${after}`);
      expect(container.querySelectorAll(".bonsai-spoiler-reveal-target")).toHaveLength(1);
      expect(words(container)).toContain(before);
    }
    act(() => vi.advanceTimersByTime(1000));
    expect(words(container)).toContain("Then heal behind the pillar.");
  });

  it("leaves a cover the reader opened open, on the same element, as the part closes and the answer ends", () => {
    const live = "Walk left.\n```bonsai-spoiler\nThe Hollow Knight turns.\n```\nThen heal";
    const { container, rerender } = render(bubble(live, scramble));
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
    const opened = container.querySelector(".bonsai-spoiler-expanded");
    expect(opened).not.toBeNull();
    for (const [body, streaming] of [
      [`${live} behind the pillar.`, true],
      [`${live} behind the pillar.\n\nWatch his sword.`, true],
      [`${live} behind the pillar.\n\nWatch his sword.`, false],
    ] as const) {
      act(() => rerender(bubble(body, scramble, streaming)));
      act(() => vi.advanceTimersByTime(1000));
      expect(container.querySelector(".bonsai-spoiler-expanded")).toBe(opened);
    }
  });
});

it("does not open a cover the back end puts in the place of one the reader opened", () => {
  const opened = "```bonsai-spoiler\nThe Hollow Knight turns.\n```\nThen heal";
  const { container, rerender } = render(bubble(`Walk past Hornet.\n${opened}`, SCRAMBLE_OFF));
  fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
  expect(words(container)).toContain("The Hollow Knight turns.");
  act(() => rerender(bubble(`\`\`\`bonsai-spoiler\nWalk past Hornet.\n\`\`\`\n${opened}`, SCRAMBLE_OFF)));
  expect(words(container)).not.toContain("Hornet");
});

describe("two protected names in two sentences, the first cover opened while the second is written", () => {
  /* What the back end's live cover sends (response_verify.py, cover_named_spoilers), letter group by letter group:
     neighbouring sentences share one cover, sentences with other words between them get one each. */
  const FIRST = "The Soul Master teleports behind you.";
  const SECOND = "The Traitor Lord waits in the garden after that.";
  const cover = (words: string) => `\n\`\`\`bonsai-spoiler\n${words}\n\`\`\`\n`;
  const parts = [16, 26, 40, SECOND.length].map((end) => SECOND.slice(0, end));
  it.each([
    ["side by side", (second: string) => `Keep moving. ${cover(`${FIRST} ${second}`)}`],
    ["with a sentence between", (second: string) => `Keep moving. ${cover(FIRST)}Jump first. ${cover(second)}`],
    ["in two paragraphs", (second: string) => `Keep moving.\n\n${cover(FIRST)}\n${cover(second)}`],
  ])("%s: the second stays shut", (_name, bodyWith) => {
    for (const scramble of [SCRAMBLE_ON, SCRAMBLE_OFF]) {
      const { container, rerender, unmount } = render(bubble(`Keep moving. ${cover(FIRST)}`, scramble));
      fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
      expect(words(container)).toContain(FIRST);
      const drawings = [...parts.map((p) => [bodyWith(p), true] as const), [`${bodyWith(SECOND)}Then rest.`, false] as const];
      for (const [body, streaming] of drawings) {
        act(() => rerender(bubble(body, scramble, streaming)));
        expect(container.innerHTML).not.toContain("Traitor");
        act(() => vi.advanceTimersByTime(700));
        expect(container.innerHTML).not.toContain("Traitor");
      }
      unmount();
    }
  });
});

it("keeps the scramble's letters out of a cover that arrives with the end of the answer", () => {
  const { container, rerender } = render(bubble("Walk to the left of the arena", SCRAMBLE_ON));
  const end = "Walk to the left of the arena first.\n```bonsai-spoiler\nThe Hollow Knight turns.\n```\nThen heal.";
  act(() => rerender(bubble(end, SCRAMBLE_ON, false)));
  for (let i = 0; i < 8; i += 1) {
    expect(container.innerHTML).not.toMatch(/Hollow|turns/);
    act(() => vi.advanceTimersByTime(110));
  }
  expect(words(container)).toContain("Then heal.");
});
