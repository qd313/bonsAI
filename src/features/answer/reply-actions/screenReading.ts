/**
 * Title: What the screen knew when it drew an answer
 * Purpose: A Desktop note must cover what the screen covers, and it is saved far from the chat. This keeps, for each
 *   finished answer, the facts its covers were decided by, and the two spoiler settings.
 * Used for: buildAnswerBubbleElement.tsx writes; applyBackgroundStatus.ts writes for the auto-save, which runs before
 *   the finished answer is drawn; desktopNoteAnswer.ts reads.
 * Solves: without the question, the game and the notes' protected names, a note could not tell a part that is open
 *   by itself from a covered one.
 * Does not: keep anything past this run of the plugin, or decide what is hidden. For an answer it does not know, no
 *   cover opens.
 */
import type { BuildAnswerCopyTextArgs } from "./answerCopyText";
import { splitPluginLines } from "../markdown/pluginLines";
import { gameNameFromAttachedNotes } from "../../spoilers/spoilerTitleProfiles";
import { protectedNamesOnceKnown } from "../../spoilers/unwrapAskedEntitySpoilerFences";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import type { KbAttachedNote } from "../../../types/inputTransparency";

type ScreenReading = Omit<BuildAnswerCopyTextArgs, "body" | "hidden">;
type Settings = Pick<ScreenReading, "spoilerMaskingEnabled" | "spoilerTier">;
type Turn = Omit<ScreenReading, keyof Settings>;

/** Before anything is drawn: covers on, and no game opens them all by itself. */
const NOTHING_DRAWN: Settings = { spoilerMaskingEnabled: true, spoilerTier: "strict" };
/** More than a chat shows open at once; the oldest goes first. */
const ANSWERS_KEPT = 60;

const turns = new Map<string, Turn>();
let settings = NOTHING_DRAWN;
let notesWhileWriting: { requestId: unknown; notes: KbAttachedNote[] } | null = null;

/* The AI's own words: the screen may swap a line the plugin put under them (the game's folder, looked up). */
const keyOf = (body: string): string => splitPluginLines(body).words.trim();

function keep(body: string, turn: Turn): void {
  const key = keyOf(body);
  turns.delete(key);
  turns.set(key, turn);
  if (turns.size > ANSWERS_KEPT) turns.delete(turns.keys().next().value!);
}

/** The bubble, each time it draws. `body` is null while the answer is still being written. */
export function rememberScreenReading(body: string | null, reading: ScreenReading): void {
  const { spoilerMaskingEnabled, spoilerTier, ...turn } = reading;
  settings = { spoilerMaskingEnabled, spoilerTier };
  if (body !== null) keep(body, turn);
}

/** A running question's notes. The finished status does not carry them. */
export function rememberNotesWhileWriting(requestId: unknown, notes: KbAttachedNote[]): void {
  notesWhileWriting = { requestId, notes };
}

export function rememberFinishedStatus(
  answer: string,
  question: string,
  status: Pick<
    BackgroundRequestStatus,
    "request_id" | "app_id" | "app_name" | "strategy_spoiler_asked_entity" | "strategy_spoiler_consent_effective"
  >,
): void {
  const notes = notesWhileWriting && notesWhileWriting.requestId === status.request_id ? notesWhileWriting.notes : null;
  keep(answer, {
    askQuestion: question,
    appId: status.app_id ?? null,
    appName: status.app_name || gameNameFromAttachedNotes(notes) || null,
    askedEntity: status.strategy_spoiler_asked_entity || null,
    spoilerConsentEffective: status.strategy_spoiler_consent_effective === true,
    protectedNames: protectedNamesOnceKnown(notes),
  });
}

export function screenReadingFor(answer: string): ScreenReading {
  return { ...turns.get(keyOf(answer)), ...settings };
}

export function resetScreenReadingForTests(): void {
  turns.clear();
  settings = NOTHING_DRAWN;
  notesWhileWriting = null;
}
