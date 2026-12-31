/**
 * Title: A boss typed earlier in the chat stays in the open on screen
 *
 * Purpose: "How do I beat the Soul Master?" and then "and in the second phase?": a cover the AI wrote by itself
 * around his name must be open while the answer is written, when it is finished, in a chat opened again and in
 * Copy. A cover that also holds a name still hidden stays shut.
 *
 * Used for: unwrapAskedEntitySpoilerFences.ts, fed by the names the back end puts on the turn's notes.
 *
 * Solves: The screen's own opening rule read this turn's question only.
 *
 * Does not: check which names the back end sends (tests/test_named_earlier_stays_open.py does).
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { turnsToCollapsedTurns } from "../chats/slots/chatSlotTurns";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../answer/transcript/MainTabChatTranscript";
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import type { KbAttachedNote } from "../../types/inputTransparency";
import {
  ASKED_FOR_THE_ENDING,
  protectedNamesOnceKnown,
  unwrapAskedEntitySpoilerFences,
  type UnwrapSpoilerOpts,
} from "./unwrapAskedEntitySpoilerFences";

const THEN = "and in the second phase?";
const HIS = "Soul Master comes back through the roof.";
const cover = (words: string) => `\`\`\`bonsai-spoiler\n${words}\n\`\`\`\n\nThen you have less time.`;

/* What the back end sends: a name-only entry with the names typing opens and the names still hidden. */
const carrier: KbAttachedNote = {
  name: "Soul Master", kind: "", card: "", trust_tier: "", source_host: "", source_license: "", domain: "",
  game_title: "", names_only: true,
  spoiler_typed_names: ["Soul Master"], spoiler_still_hidden: ["Soul Tyrant", "Hornet"],
};
const bare: KbAttachedNote = { ...carrier, spoiler_typed_names: undefined, spoiler_still_hidden: undefined };
const tyrant: KbAttachedNote = { ...bare, name: "Soul Tyrant", kind: "boss", spoiler_protected: true };

const opts = (notes: KbAttachedNote[] | null, more: Partial<UnwrapSpoilerOpts> = {}): UnwrapSpoilerOpts => ({
  question: THEN,
  appId: "367520",
  appName: "Hollow Knight",
  askedEntity: null,
  protectedNames: protectedNamesOnceKnown(notes),
  ...more,
});
const shown = (words: string, o: UnwrapSpoilerOpts, arriving = false) =>
  unwrapAskedEntitySpoilerFences(cover(words), o, arriving);
const isShut = (text: string) => text.includes("bonsai-spoiler");

function props(more: Partial<MainTabChatTranscriptProps>): MainTabChatTranscriptProps {
  return {
    fullBleedRowStyle: {}, isAsking: false, selectedAttachment: null,
    ollamaContext: { app_id: "367520", app_context: "active", app_name: "Hollow Knight", asked_entity: "" },
    unifiedInput: "", showSlowWarning: false, latencyWarningSeconds: 30, ollamaResponse: "", elapsedSeconds: null,
    lastApplied: null, canSaveDesktopNote: false, onOpenDesktopNoteSave: () => {}, askMode: "speed",
    askThreadCollapsed: [], expandedTurnKey: "live", askThreadDisplayQuestion: THEN, lastExchange: null,
    strategySpoilerMaskingEnabled: true, onAskOllama: async () => {},
    ...more,
  };
}

const notesNow = (notes: KbAttachedNote[]) => ({ summary: null, reasoning: null, kbAttachedNotes: notes });

const live = () =>
  props({ isAsking: true, isStreamingPreview: true, streamDisplayText: cover(HIS), liveThinking: notesNow([carrier]) });
const finished = () => props({ ollamaResponse: cover(HIS), liveThinking: notesNow([carrier]) });

function reopened(): MainTabChatTranscriptProps {
  const record = { route: "ollama", success: true, context_chips: [{ id: "developer" }], overflow_skips: [], kb_attached_notes: [carrier] };
  const saved = [
    { id: "u1", role: "user", text: THEN, created_at: 1, app_id: "367520", app_name: "Hollow Knight" },
    { id: "a1", role: "assistant", text: cover(HIS), created_at: 2, app_id: "367520", app_name: "Hollow Knight", transparency: record },
  ];
  const { collapsed: turns } = turnsToCollapsedTurns(saved as unknown as Parameters<typeof turnsToCollapsedTurns>[0]);
  return props({ askThreadCollapsed: turns, expandedTurnKey: turns[0]!.id, askThreadDisplayQuestion: "" });
}

describe("a boss the person typed earlier in the chat", () => {
  it.each([["while it is written", live], ["when it is finished", finished], ["in a chat opened again", reopened]] as const)(
    "is in the open %s",
    (_when, draw) => {
      const { container } = render(<MainTabChatTranscript {...draw()} />);
      expect(container.textContent).toContain(HIS);
    },
  );

  it("is in the open in Copy", () => {
    const text = buildAnswerCopyText({
      body: cover(HIS), spoilerMaskingEnabled: true, askQuestion: THEN, appId: "367520", appName: "Hollow Knight",
      protectedNames: protectedNamesOnceKnown([carrier]),
    });
    expect(text).toContain(HIS);
  });

  it("opens one of two bosses named in one note", () => {
    const two: KbAttachedNote = {
      ...carrier, name: "Theseus", spoiler_typed_names: ["Theseus"],
      spoiler_still_hidden: ["Theseus and Asterius", "Asterius"],
    };
    expect(isShut(shown("Theseus throws his spear.", opts([two])))).toBe(false);
    expect(isShut(shown("Theseus calls Asterius.", opts([two])))).toBe(true);
    expect(isShut(shown("Asterius charges.", opts([two])))).toBe(true);
  });
});

describe("what stays shut", () => {
  it("a boss never typed, though another one was", () => {
    expect(isShut(shown("Hornet drops in here.", opts([carrier])))).toBe(true);
  });

  it("a cover that also holds a name still hidden, wherever in it", () => {
    expect(isShut(shown("Soul Master falls and Hornet waits.", opts([carrier])))).toBe(true);
    expect(isShut(shown("Soul Master falls.\n\nThen **Hornet** waits.", opts([carrier])))).toBe(true);
    expect(isShut(shown("Soul Master falls and Soul Tyrant wakes.", opts([carrier, tyrant])))).toBe(true);
  });

  it("a boss whose name holds a hidden one opens, and the hidden one beside him does not", () => {
    const smasher: KbAttachedNote = {
      ...carrier, name: "Adam Smasher", spoiler_typed_names: ["Adam Smasher"], spoiler_still_hidden: ["Smasher", "Hansen"],
    };
    expect(isShut(shown("Adam Smasher charges.", opts([smasher])))).toBe(false);
    expect(isShut(shown("Adam Smasher charges, and Smasher does not tire.", opts([smasher])))).toBe(true);
    expect(isShut(shown("Adam Smasher works for Hansen.", opts([smasher])))).toBe(true);
    const phantom: KbAttachedNote = {
      ...carrier, name: "Phantom Ganon", spoiler_typed_names: ["Phantom Ganon"], spoiler_still_hidden: ["Ganon"],
    };
    expect(isShut(shown("Phantom Ganon is a copy of Ganon.", opts([phantom])))).toBe(true);
  });

  it("every cover while the answer's notes are not known", () => {
    expect(isShut(shown(HIS, opts(null)))).toBe(true);
    expect(isShut(shown(HIS, opts(null, { spoilerConsentEffective: true })))).toBe(true);
  });

  it("the cover over an ending", () => {
    expect(isShut(shown(HIS, opts([carrier], { askedEntity: ASKED_FOR_THE_ENDING })))).toBe(true);
  });

  it("a cover whose end has not arrived", () => {
    const half = "```bonsai-spoiler\nSoul Master comes back";
    expect(unwrapAskedEntitySpoilerFences(half, opts([carrier]), true)).toBe(half);
    const { container } = render(
      <MainTabChatTranscript {...props({ isAsking: true, isStreamingPreview: true, streamDisplayText: half, liveThinking: notesNow([carrier]) })} />,
    );
    expect(container.textContent).not.toContain("Soul Master comes back");
  });

  it("a name the AI wrote, with no typed name handed over", () => {
    expect(isShut(shown(HIS, opts([])))).toBe(true);
    expect(isShut(shown(HIS, opts([bare])))).toBe(true);
  });
});

describe("what the person asked about in this question", () => {
  it("opens as it did, whatever else the cover holds", () => {
    const asked = opts([carrier], { question: "how do i beat false knight", askedEntity: "false knight" });
    expect(isShut(shown("False Knight is slower than Hornet.", asked))).toBe(false);
  });
});
