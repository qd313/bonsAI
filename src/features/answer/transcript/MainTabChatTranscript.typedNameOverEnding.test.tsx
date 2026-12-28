/**
 * Title: A name in the question never opens the cover over an ending
 *
 * Purpose: Draw a question that names somebody and asks how the story turns out, while it is answered, when it
 * is finished, when it was stopped and when the chat is opened again: one shut cover, and no word beside it.
 *
 * Used for: MainTabChatTranscript.tsx, with the opening rules in unwrapAskedEntitySpoilerFences.ts.
 *
 * Solves: "What happens to Hornet at the end?" The screen opens a cover that names what was asked about, so it
 * opened the cover over the whole ending by itself, from the first word that said her name.
 *
 * Does not: check what the back end sends (tests/test_typed_name_over_an_ending.py does).
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import { ASKED_FOR_THE_ENDING } from "../../spoilers/unwrapAskedEntitySpoilerFences";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const SAID = "Hornet stays behind alone.";
/* The last two are ones the screen reads a name out of by itself. */
const QUESTIONS = ["What happens to Hornet at the end?", "Is Hornet really my sister?", "Who dies if I kill Hornet?", "How does it end if I beat Hornet?"];

function props(question: string, askedEntity: string, more: Partial<MainTabChatTranscriptProps>): MainTabChatTranscriptProps {
  return {
    fullBleedRowStyle: {}, isAsking: false, selectedAttachment: null,
    ollamaContext: { app_id: "367520", app_context: "active", app_name: "Hollow Knight", asked_entity: askedEntity },
    unifiedInput: "", showSlowWarning: false, latencyWarningSeconds: 30, ollamaResponse: "", elapsedSeconds: null,
    lastApplied: null, canSaveDesktopNote: false, onOpenDesktopNoteSave: () => {}, askMode: "speed",
    askThreadCollapsed: [], expandedTurnKey: "live", askThreadDisplayQuestion: question, lastExchange: null,
    strategySpoilerMaskingEnabled: true, onAskOllama: async () => {},
    ...more,
  };
}

const live = (q: string, entity: string) =>
  props(q, entity, { isAsking: true, isStreamingPreview: true, streamDisplayText: `\`\`\`bonsai-spoiler\n${SAID}\n\`\`\`\n\nSo` });

/* No notes in any of them, and known: the last poll's empty list is still held after a Stop, and a saved answer has its record. */
const stopped = (q: string, entity: string) =>
  props(q, entity, { ollamaResponse: `\`\`\`bonsai-spoiler\n${SAID}\n\`\`\``, liveThinking: { summary: null, reasoning: null, kbAttachedNotes: [] } });
const NO_NOTES = { route: "ollama", success: true, context_chips: [{ id: "developer" }], overflow_skips: [], kb_attached_notes: [] };

function reopened(q: string, entity: string): MainTabChatTranscriptProps {
  const saved = [
    { id: "u1", role: "user", text: q, created_at: 1, app_id: "367520", app_name: "Hollow Knight" },
    { id: "a1", role: "assistant", text: `\`\`\`bonsai-spoiler\n${SAID}\n\`\`\``, created_at: 2, app_id: "367520", app_name: "Hollow Knight", asked_entity: entity, transparency: NO_NOTES },
  ];
  const { collapsed: turns } = turnsToCollapsedTurns(saved as unknown as Parameters<typeof turnsToCollapsedTurns>[0]);
  expect(turns).toHaveLength(1);
  return props("", "", { askThreadCollapsed: turns, expandedTurnKey: turns[0]!.id });
}

const inPlainView = (p: MainTabChatTranscriptProps): boolean => {
  const { container, unmount } = render(<MainTabChatTranscript {...p} />);
  const text = container.textContent ?? "";
  unmount();
  return text.includes(SAID);
};

describe.each([["while it is written", live], ["stopped", stopped], ["in a chat opened again", reopened]] as const)("%s", (_when, draw) => {
  it.each(QUESTIONS)("%s keeps its cover", (question) => {
    expect(inPlainView(draw(question, ASKED_FOR_THE_ENDING))).toBe(false);
  });

  it("How do I beat Hornet? still opens hers", () => {
    expect(inPlainView(draw("How do I beat Hornet?", "Hornet"))).toBe(true);
  });
});
