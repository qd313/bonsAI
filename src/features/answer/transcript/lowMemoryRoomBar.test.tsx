/**
 * Title: The room bar's numbers and look, from the warning's own words (plan 110c, lane MC)
 * Purpose: Pin the brief's worked numbers and the states the drawing does not show: the Deck's own warning (6,601 free,
 *          5,872 needed, 729 left, 2,000 kept) gives an outline 78.4 percent of the line, a red stretch of 21.6 percent
 *          and "Too big by 1.4 GB: needs 5.8, room for 4.4."; room 0 gives an 8-point stub and all of the AI's bar red;
 *          words without numbers, or numbers that do not hold together, give no bar and no line. The four numbers the back
 *          end sends with the warning (plan 111, lane RN) give the very same bar as the sentence does, with any words or
 *          none; a wrong marker is dropped.
 * Used for: lowMemoryRoomBar.tsx.
 * Solves: The numbers are worked out by hand once here, so a rounding or share change shows up as a failed line.
 * Does not: Draw the transcript (MainTabChatTranscript.lowMemory.test.tsx does, live and reopened).
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LowMemoryRoomBar, readRoomBar } from "./lowMemoryRoomBar";
import { normalizeLowMemory } from "./lowMemoryMarker";
import { buildAnswerBubbleSection } from "../bubble/answerBubble";

/* The longer warning that chats saved before plan 111 hold, for four numbers. */
function warning(free: number, need: number, kept: number, left = free - need): string {
  const f = (n: number) => n.toLocaleString("en-US");
  const outcome = left <= 0 ? "loading it would use more than is free" : `loading it would leave only about ${f(left)} MB`;
  return (
    `Not enough free memory to start the AI. The Deck has about ${f(free)} MB free and the AI needs about ${f(need)} MB, ` +
    `so ${outcome} (bonsAI keeps at least ${f(kept)} MB back). To make room, close the game, pick a smaller model on ` +
    "the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck."
  );
}

afterEach(cleanup);

describe("the room bar's numbers", () => {
  it("the Deck's own warning: outline 78.4%, red 21.6%, and the card's line with the turn's numbers", () => {
    const bar = readRoomBar(warning(6601, 5872, 2000))!;
    expect(bar.roomPct).toBeCloseTo(78.35, 1); // 4,601 / 5,872
    expect(bar.overPct).toBeCloseTo(21.65, 1); // 1,271 / 5,872
    expect(bar.roomPct + bar.overPct).toBeCloseTo(100, 6);
    expect([bar.over, bar.need, bar.room]).toEqual(["1.4", "5.8", "4.4"]); // 5.73 rounds up, 4.49 down
  });

  it("the line always adds up: the overflow is the rounded-up need minus the rounded-down room", () => {
    // 5,940 MB is 5.8008 GB (written 5.9) and 4,660 MB is 4.55 GB (written 4.5).
    const bar = readRoomBar(warning(6660, 5940, 2000))!;
    expect([bar.over, bar.need, bar.room]).toEqual(["1.4", "5.9", "4.5"]);
    const { container } = render(<LowMemoryRoomBar text={warning(6660, 5940, 2000)} />);
    expect(container.querySelector(".bonsai-room-bar__line")!.textContent).toBe("Too big by 1.4 GB: needs 5.9, room for 4.5.");
  });

  it("never writes the same need and room beside an overflow", () => {
    const { container } = render(<LowMemoryRoomBar text={warning(6090, 4100, 2000)} />); // 4.004 and 3.994 GB
    expect(container.querySelector(".bonsai-room-bar__line")!.textContent).toBe("Too big by 0.2 GB: needs 4.1, room for 3.9.");
  });

  it("a size that is exactly a tenth is not rounded away from itself", () => {
    const bar = readRoomBar(warning(5072, 5120, 2000))!; // needs 5.0 GB, room 3,072 MB = 3.0 GB
    expect([bar.over, bar.need, bar.room]).toEqual(["2.0", "5.0", "3.0"]);
  });

  it("room 0 (free at or under what is kept back): no outline share, all red, room for 0", () => {
    for (const free of [2000, 1500]) {
      const bar = readRoomBar(warning(free, 5872, 2000))!;
      expect(bar.roomPct).toBe(0);
      expect(bar.overPct).toBe(100);
      expect([bar.over, bar.need, bar.room]).toEqual(["5.8", "5.8", "0"]);
    }
  });

  it("no bar for an ordinary answer, for a warning without its numbers, or for numbers that do not hold together", () => {
    expect(readRoomBar("Block the troll's slam, then hit its legs.")).toBeNull();
    expect(readRoomBar("Not enough free memory to start the AI. Close the game and try again.")).toBeNull();
    expect(readRoomBar(warning(6601, 5872, 2000, 900)), "left is not free minus needed").toBeNull();
    expect(readRoomBar(warning(9000, 5872, 2000)), "the AI fits in the room: nothing runs over").toBeNull();
    expect(readRoomBar(warning(6601, 0, 2000)), "nothing needed").toBeNull();
    expect(readRoomBar(null)).toBeNull();
  });

  it("a room that rounds to 0.0 GB is room 0: no outline share, all red, room for 0", () => {
    const bar = readRoomBar(warning(2040, 5872, 2000))!; // 40 MB of room
    expect([bar.roomPct, bar.overPct]).toEqual([0, 100]);
    expect([bar.over, bar.need, bar.room]).toEqual(["5.8", "5.8", "0"]);
  });

  it("an overflow of 20 MB is never written 0.0: the need rounds up and the room down", () => {
    const bar = readRoomBar(warning(6700, 4720, 2000))!; // 20 MB over: 4.6 needed, 4.6 of room
    expect([bar.over, bar.need, bar.room]).toEqual(["0.2", "4.7", "4.5"]);
    expect(bar.overPct).toBeGreaterThan(0);
  });

  it("numbers over 1,048,576 MB are not a reading: no bar", () => {
    expect(readRoomBar(warning(2100, 1_048_577, 2000))).toBeNull();
    expect(readRoomBar(warning(2_000_000, 1_999_999, 2000))).toBeNull();
  });

  it("strange but consistent numbers still draw a bar of bounded length", () => {
    const bar = readRoomBar(warning(2100, 1_000_000, 2000))!;
    expect(bar.roomPct).toBeGreaterThanOrEqual(0);
    expect(bar.overPct).toBeLessThanOrEqual(100);
  });
});

describe("the room bar as drawn", () => {
  const part = (c: HTMLElement, name: string) => c.querySelector<HTMLElement>(`.bonsai-room-bar__${name}`);

  it("draws the outline, the AI's bar inside it, the red past its end and the line, with no stop", () => {
    const { container } = render(<LowMemoryRoomBar text={warning(6601, 5872, 2000)} />);
    const room = part(container, "room")!;
    expect(parseFloat(room.style.width)).toBeCloseTo(78.35, 1);
    expect(room.style.height || "").toBe("");
    expect(part(container, "bar")!.style.height).toBe("12px");
    expect(part(container, "ai")!.style.right).toBe(part(container, "over")!.style.width);
    expect(part(container, "ai")!.style.background).toContain("119, 196, 218"); // #77c4da
    expect(part(container, "over")!.style.right).toBe("0px");
    expect(parseFloat(room.style.width) + parseFloat(part(container, "over")!.style.width)).toBeCloseTo(100, 6);
    expect(part(container, "over")!.style.background).toContain("248, 113, 113"); // #f87171
    expect(part(container, "line")!.textContent).toBe("Too big by 1.4 GB: needs 5.8, room for 4.4.");
    expect(container.querySelector("button, [tabindex]"), "the bar is not a D-pad stop").toBeNull();
  });

  it("room 0: an 8-point stub of outline, no AI colour, the whole bar red", () => {
    const { container } = render(<LowMemoryRoomBar text={warning(1800, 5872, 2000)} />);
    expect(part(container, "room")!.style.width).toBe("8px");
    expect(part(container, "ai")).toBeNull();
    expect(part(container, "over")!.style.width).toBe("calc(100% - 3px)");
    expect(part(container, "line")!.textContent).toBe("Too big by 5.8 GB: needs 5.8, room for 0.");
  });

  it("a tiny overflow still shows: the red is at least 3 points and the line says 0.2", () => {
    const { container } = render(<LowMemoryRoomBar text={warning(6700, 4720, 2000)} />);
    expect(part(container, "over")!.style.minWidth).toBe("3px");
    expect(part(container, "line")!.textContent).toBe("Too big by 0.2 GB: needs 4.7, room for 4.5.");
  });

  it("a room that rounds to 0.0 is drawn as the 8-point stub, all red", () => {
    const { container } = render(<LowMemoryRoomBar text={warning(2040, 5872, 2000)} />);
    expect(part(container, "room")!.style.width).toBe("8px");
    expect(part(container, "ai")).toBeNull();
    expect(part(container, "line")!.textContent).toBe("Too big by 5.8 GB: needs 5.8, room for 0.");
  });

  it("lines up with the warning's words: indented by each section's marker border and padding, as drawn", () => {
    const rule = /\.bonsai-chat-ai-bubble \.bonsai-answer-stop \{([^}]*)\}/.exec(buildAnswerBubbleSection())![1]!;
    const words = parseFloat(/border-left:\s*([\d.]+)px/.exec(rule)![1]!) + parseFloat(/padding-left:\s*([\d.]+)px/.exec(rule)![1]!);
    const { container } = render(<LowMemoryRoomBar text={warning(6601, 5872, 2000)} />);
    expect(parseFloat(part(container, "bar")!.parentElement!.style.paddingLeft)).toBe(words);
  });

  it("draws nothing at all when the words carry no numbers", () => {
    const { container } = render(<LowMemoryRoomBar text="Not enough free memory to start the AI." />);
    expect(container.innerHTML).toBe("");
  });
});

/* The four numbers the back end sends (low_memory_marker) for the same readings. */
const marker = (free: number, need: number, kept: number, left = free - need) => ({ available_mb: free, needed_mb: need, left_mb: left, limit_mb: kept });
describe("a warning whose numbers are the graphics memory's (kept back 1,300, not 2,000)", () => {
  const TODAY = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
  it("draws the bar and its line from them, whole and adding up", () => {
    const sent = marker(6303, 5700, 1300); // 1,889 of 8,192 in use beside a light game; the AI needs 5,700
    expect(normalizeLowMemory(sent)).toEqual(sent);
    const { container } = render(<LowMemoryRoomBar text={TODAY} marker={sent} />);
    expect(container.querySelector(".bonsai-room-bar__line")!.textContent).toBe("Too big by 0.8 GB: needs 5.6, room for 4.8.");
  });
});

const BAD_MARKERS: [string, unknown][] = [
  ["nothing", undefined],
  ["null", null],
  ["text for a number", { ...marker(6601, 5872, 2000), needed_mb: "5872" }],
  ["a negative number", { ...marker(6601, 5872, 2000), limit_mb: -2000 }],
  ["a missing number", { available_mb: 6601, needed_mb: 5872, left_mb: 729 }],
  ["a huge number", marker(2100, 1_048_577, 2000)],
  ["a yes/no", { ...marker(6601, 5872, 2000), available_mb: true }],
  ["a fraction", { ...marker(6601, 5872, 2000), needed_mb: 5872.5 }],
  ["numbers that do not add up", marker(6601, 5872, 2000, 900)],
  ["nothing needed", marker(6601, 0, 2000)],
  ["not an object", "6601,5872,729,2000"],
];

describe("the room bar from the marker's four numbers", () => {
  it("gives the very same bar as the sentence, for the Deck's own warning and for the other shapes", () => {
    for (const [free, need, kept] of [[6601, 5872, 2000], [6660, 5940, 2000], [2000, 5872, 2000], [1500, 5872, 2000], [2040, 5872, 2000], [6700, 4720, 2000]] as const) {
      expect(readRoomBar("Anything at all.", marker(free, need, kept)), `${free}/${need}/${kept}`).toEqual(readRoomBar(warning(free, need, kept)));
      expect(readRoomBar(warning(free, need, kept), marker(free, need, kept))).toEqual(readRoomBar(warning(free, need, kept)));
    }
    expect(readRoomBar("Anything at all.", marker(6601, 5872, 2000))).not.toBeNull();
  });

  it("does not need the sentence's words at all: a reworded, shortened or translated warning draws the bar", () => {
    for (const words of ["Not enough free memory to start the AI.", "Too little room.", "No hay memoria libre para iniciar la IA.", ""]) {
      expect(readRoomBar(words), words).toBeNull();
      expect(readRoomBar(words, marker(6601, 5872, 2000)), words).toEqual(readRoomBar(warning(6601, 5872, 2000)));
    }
  });

  it("draws the bar and its line from the marker alone", () => {
    const { container } = render(<LowMemoryRoomBar text="Too little room." marker={marker(6601, 5872, 2000)} />);
    expect(container.querySelector(".bonsai-room-bar__line")!.textContent).toBe("Too big by 1.4 GB: needs 5.8, room for 4.4.");
  });

  it.each(BAD_MARKERS)("drops a wrong marker (%s): no bar under words without numbers, the sentence's own bar under the Deck's words", (_what, bad) => {
    expect(normalizeLowMemory(bad)).toBeUndefined();
    expect(readRoomBar("Too little room.", bad)).toBeNull();
    expect(readRoomBar(warning(6601, 5872, 2000), bad)).toEqual(readRoomBar(warning(6601, 5872, 2000)));
    const { container } = render(<LowMemoryRoomBar text="Too little room." marker={bad as never} />);
    expect(container.innerHTML).toBe("");
  });

  it("keeps a real marker whole, and a left that is below 0 is a real reading", () => {
    expect(normalizeLowMemory(marker(6601, 5872, 2000))).toEqual({ available_mb: 6601, needed_mb: 5872, left_mb: 729, limit_mb: 2000 });
    expect(normalizeLowMemory(marker(3500, 5000, 2000))).toEqual({ available_mb: 3500, needed_mb: 5000, left_mb: -1500, limit_mb: 2000 });
    expect(readRoomBar("Too little room.", marker(3500, 5000, 2000))).toEqual(readRoomBar(warning(3500, 5000, 2000)));
  });

  it("keeps only the four numbers: nothing else in the object comes back", () => {
    expect(normalizeLowMemory({ ...marker(6601, 5872, 2000), model: "gemma", words: "<b>hi</b>" })).toEqual(marker(6601, 5872, 2000));
  });
});
