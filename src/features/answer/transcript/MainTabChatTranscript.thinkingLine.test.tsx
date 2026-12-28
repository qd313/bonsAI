/**
 * Title: The newest line of the thinking, under the question, while the AI writes no headings
 *
 * Purpose: Pin board 28, tab 2, pick C: one dim line with the turning mark, the newest line of the thinking the
 * older clean-up lets through; only words, gone for headings, for the answer, at Stop and in another chat.
 *
 * Used for: MainTabChatTranscript.tsx and LiveThinkingBlock.tsx.
 *
 * Does not: cover the thinking itself. The lines arrive covered (tests/test_thinking_newest_line.py).
 */
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "What should I spend my geo on in Hollow Knight?";

function thinking(newest: string, partial = newest): Partial<MainTabChatTranscriptProps> {
  return { liveThinking: { summary: null, reasoning: { partial, newest, seconds: 6 } } };
}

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
    askThreadDisplayQuestion: QUESTION,
    ...thinking("Money stays where you fell.\nSly sells Vessel Fragments (550 Geo and 900 Geo)."),
    ...overrides,
  };
}

const row = (container: HTMLElement) => container.querySelector<HTMLElement>(".bonsai-chat-thinking-newest");
/** The words a person reads on the line: nothing while it only holds its place. */
const words = (container: HTMLElement) => {
  const line = row(container);
  return line && line.style.visibility !== "hidden" ? line.textContent : "";
};

describe("the newest line of the thinking", () => {
  it("stands under the question, the newest one only, with the turning mark", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    expect(words(container)).toBe("Sly sells Vessel Fragments (550 Geo and 900 Geo).");
    expect(row(container)!.querySelector(".bonsai-thinking-spinner")).not.toBeNull();
    expect(container.querySelector(".bonsai-chat-thinking-line"), "the waiting line has gone").toBeNull();
  });

  it("is one line of a fixed height, cut with an ellipsis", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    const line = row(container)!;
    expect(line.style.height).toBe("1.35em");
    const span = line.querySelector<HTMLElement>("span:last-of-type")!;
    expect([span.style.whiteSpace, span.style.overflow, span.style.textOverflow]).toEqual(["nowrap", "hidden", "ellipsis"]);
  });

  it("is only words: the highlight has nothing to stop on", () => {
    const { container } = render(<MainTabChatTranscript {...props()} />);
    const line = row(container)!;
    expect(line.querySelector("[tabindex], button, a, [role='button']")).toBeNull();
    expect(line.hasAttribute("tabindex")).toBe(false);
    expect(line.closest("[tabindex]")).toBeNull();
  });

  it("leaves out what the older clean-up leaves out, and no more", () => {
    const { container } = render(
      <MainTabChatTranscript {...props(thinking("Keep the tone dry.\n    *   Voice: Ali G (streetwise).\n    *   Concise? Yes."))} />,
    );
    expect(words(container)).toBe("Keep the tone dry.");
  });

  it("keeps the line it has when everything newer is left out", () => {
    const { container, rerender } = render(<MainTabChatTranscript {...props(thinking("Charms are the build."))} />);
    rerender(<MainTabChatTranscript {...props(thinking("    *   Mode: Strategy Guide mode (active)."))} />);
    expect(words(container)).toBe("Charms are the build.");
  });

  it("shows hidden words as the back end wrote them", () => {
    const { container } = render(
      <MainTabChatTranscript {...props(thinking("Walk left.\n[hidden] They are near the station."))} />,
    );
    expect(words(container)).toBe("[hidden] They are near the station.");
  });

  it("holds its place, without words, before the first whole line and for an ending question", () => {
    const { container } = render(<MainTabChatTranscript {...props(thinking("", "[hidden]"))} />);
    expect(row(container)).not.toBeNull();
    expect(words(container)).toBe("");
  });

  it("goes as soon as the AI writes a heading, and the headings show", () => {
    const { container, rerender } = render(<MainTabChatTranscript {...props()} />);
    rerender(
      <MainTabChatTranscript {...props(thinking("", "Sure.\n1.  **Analyze the Request:**\n    *   Geo."))} />,
    );
    expect(row(container)).toBeNull();
    expect(container.querySelector(".bonsai-chat-reasoning-live")?.textContent).toContain("Analyze the Request");
  });

  it.each([
    ["the answer starts", { isStreamingPreview: true, streamDisplayText: "Focus on Charms." }],
    ["the answer is done", { isAsking: false, ollamaResponse: "Focus on Charms." }],
    ["Stop or the X is pressed", { isAsking: false, askStopped: true, liveThinking: { summary: null, reasoning: null } }],
    ["another chat is opened", { expandedTurnKey: "turn-1", askThreadCollapsed: [{ id: "turn-1", question: "q", answer: "a" }] }],
    ["a new question has not thought yet", { liveThinking: { summary: null, reasoning: null } }],
  ] as [string, Partial<MainTabChatTranscriptProps>][])("is gone once %s", (_when, change) => {
    const { container, rerender } = render(<MainTabChatTranscript {...props()} />);
    expect(row(container)).not.toBeNull();
    rerender(<MainTabChatTranscript {...props(change)} />);
    expect(row(container)).toBeNull();
    expect(container.textContent).not.toContain("Sly sells");
  });
});
