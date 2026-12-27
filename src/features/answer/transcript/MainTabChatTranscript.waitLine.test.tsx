/**
 * Title: The wait in one line, under a question that is being answered
 *
 * Purpose: Pin what a person sees while they wait for the first word: nothing for 1.2 seconds, then the
 * step in bold and the time left, counting on by itself between two polls, without the chat being drawn
 * again for it.
 *
 * Used for: MainTabChatTranscript.tsx and AnswerWaitLine.tsx.
 *
 * Does not: prove how the line looks on the Deck, or cover how a status reaches it
 * (useBonsaiAskOrchestration.wait.test.ts).
 */
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { useStreamScrollPin } from "../stream/useStreamScrollPin";
import { receiveAnswerWait } from "../reasoning/answerWaitStore";
import { stubReducedMotion } from "../../../test-harness/reducedMotion";
import type { AnswerWaitStatus } from "../../../types/backgroundAsk";

/* Counted, not changed: the transcript calls this once each time it is drawn. */
vi.mock("../stream/useStreamScrollPin", async (original) => {
  const real = await original<typeof import("../stream/useStreamScrollPin")>();
  return { useStreamScrollPin: vi.fn(real.useStreamScrollPin) };
});

function props(overrides: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
  return {
    fullBleedRowStyle: {},
    isAsking: true,
    selectedAttachment: null,
    ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
    unifiedInput: "",
    showSlowWarning: false,
    latencyWarningSeconds: 30,
    ollamaResponse: "",
    elapsedSeconds: null,
    lastApplied: null,
    canSaveDesktopNote: false,
    onOpenDesktopNoteSave: () => {},
    askMode: "speed",
    askThreadCollapsed: [],
    expandedTurnKey: "live",
    askThreadDisplayQuestion: "How do I beat Soul Master?",
    lastExchange: null,
    liveThinking: { summary: null, reasoning: null },
    ...overrides,
  };
}

const wait = (more: Partial<AnswerWaitStatus> = {}): AnswerWaitStatus => ({
  stage: "notes",
  expected_ms: 20000,
  elapsed_ms: 0,
  ...more,
});

const poll = (reading: AnswerWaitStatus | null) => act(() => receiveAnswerWait(reading));
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const line = (host: HTMLElement) => host.querySelector(".bonsai-chat-thinking-line");
const said = (host: HTMLElement) => line(host)?.textContent ?? null;

beforeEach(() => {
  vi.useFakeTimers();
  receiveAnswerWait(null);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the wait in one line", () => {
  it("does not claim to read notes when only the names of hidden bosses came with the turn", () => {
    const name = { name: "Gruz Mother", kind: "", card: "", names_only: true, spoiler_protected: true };
    const note = { name: "Nail upgrades", kind: "item", card: "Ore and Geo." };
    const thinkingWith = (kbAttachedNotes: (typeof name | typeof note)[]) =>
      ({ summary: null, reasoning: null, kbAttachedNotes }) as MainTabChatTranscriptProps["liveThinking"];
    const { container, rerender } = render(<MainTabChatTranscript {...props({ liveThinking: thinkingWith([name]) })} />);
    poll(wait({ stage: "reading", elapsed_ms: 2000 }));
    expect(line(container)!.querySelector("b")!.textContent).toBe("Reading your question");

    rerender(<MainTabChatTranscript {...props({ liveThinking: thinkingWith([name, note]) })} />);
    expect(line(container)!.querySelector("b")!.textContent).toBe("Reading the notes");
  });

  it("shows nothing in the first 1.2 seconds, then the step in bold and the time left", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    poll(wait());
    expect(line(container)).toBeNull();
    pass(1000);
    expect(line(container)).toBeNull();
    pass(200);
    expect(said(container)).toBe("Looking in the knowledge base · about 19 s left");
    expect(line(container)!.querySelector("b")!.textContent).toBe("Looking in the knowledge base");
  });

  it("shows at once for a wait that is already older than that, as after closing the panel", () => {
    poll(wait({ elapsed_ms: 6000, stage: "waking" }));
    const { container } = render(<MainTabChatTranscript {...props()} />);
    expect(said(container)).toBe("Waking the AI · about 14 s left");
  });

  it("counts on by itself between two polls, then follows the next poll", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    poll(wait({ elapsed_ms: 2000 }));
    expect(said(container)).toBe("Looking in the knowledge base · about 18 s left");
    pass(1000);
    expect(said(container)).toBe("Looking in the knowledge base · about 17 s left");
    pass(2000);
    expect(said(container)).toBe("Looking in the knowledge base · about 15 s left");
    /* The poll is a little behind the line's own count: the time goes up by that and no more. */
    poll(wait({ elapsed_ms: 4000 }));
    expect(said(container)).toBe("Looking in the knowledge base · about 16 s left");
  });

  it("says longer than usual when the usual time is up", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    poll(wait({ elapsed_ms: 19000 }));
    pass(1100);
    expect(said(container)).toBe("Looking in the knowledge base · longer than usual");
  });

  it("says the first time takes a minute or two", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    poll(wait({ stage: "waking", expected_ms: null, elapsed_ms: 2000, first_ever: true }));
    expect(said(container)).toBe("Waking the AI · the first time takes a minute or two");
  });

  it("says reading the notes with a note attached, and reading your question without", () => {
    const note = { entry_id: "n1", name: "Soul Master", source: "wiki" } as never;
    const { container, rerender } = render(<MainTabChatTranscript {...props()} />);
    poll(wait({ stage: "reading", expected_ms: null, elapsed_ms: 2000 }));
    expect(said(container)).toBe("Reading your question");
    rerender(<MainTabChatTranscript {...props({ liveThinking: { summary: null, reasoning: null, kbAttachedNotes: [note] } })} />);
    expect(said(container)).toBe("Reading the notes");
  });

  it("wins over the summing-up leftover line, and gives the line back when there is no wait", () => {
    const { container } = render(
      <MainTabChatTranscript {...props({ liveThinking: { summary: "Thinking…", reasoning: null } })} />,
    );
    poll(wait({ stage: "reading", elapsed_ms: 2000 }));
    expect(said(container)).toBe("Reading your question · about 18 s left");
    poll(null);
    expect(said(container)).toBe("Thinking…");
  });

  it("draws no line with neither a wait nor a line from the back end", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    pass(5000);
    expect(line(container)).toBeNull();
  });

  it("does not draw the chat again while the seconds tick, over ten seconds of polls", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    poll(wait({ elapsed_ms: 2000, expected_ms: 30000 }));
    const before = vi.mocked(useStreamScrollPin).mock.calls.length;
    const seen = new Set<string>();
    for (let t = 0; t < 10000; t += 200) {
      pass(200);
      if (t % 1200 === 1000) poll(wait({ elapsed_ms: 2200 + t, expected_ms: 30000 }));
      seen.add(said(container)!);
    }
    expect(seen.size).toBeGreaterThanOrEqual(10);
    expect(vi.mocked(useStreamScrollPin).mock.calls.length).toBe(before);
  });

  it("turns a ring beside it, which holds still with Reduce Motion", () => {
    poll(wait({ elapsed_ms: 2000 }));
    const moving = render(<MainTabChatTranscript {...props()} />);
    expect(line(moving.container)!.querySelector("svg.bonsai-thinking-spinner")).not.toBeNull();
    moving.unmount();
    stubReducedMotion(true);
    const still = render(<MainTabChatTranscript {...props()} />);
    expect(line(still.container)!.querySelector("svg")).not.toBeNull();
    expect(line(still.container)!.querySelector("svg.bonsai-thinking-spinner")).toBeNull();
  });
});
