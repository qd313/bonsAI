/**
 * Title: What the Session tab says about a chat's summary
 *
 * Purpose: The pure half of the Session tab's sum-up screen: given a chat's saved summary, its turns, and whether
 * the back end says there is anything to sum up, work out every word the Session tab shows — the
 * button's label, the line saying why it is greyed out, the summary card's header, its lines, its
 * footer and the spoiler-chance line at the footer's top — and which of the chat's turns
 * the AI still carries word for word.
 *
 * Used for: SessionSumUpSection.tsx (the button and the card) and useChatSlots.ts (which turns come
 * after the summary).
 *
 * Solves: Keeps the wording testable on its own, away from React and the D-pad, and in one place,
 * so the card, the button and the reason line cannot drift apart on what "a turn" means.
 *
 * Does not: Load anything, start a summary, or decide whether a chat has outgrown its room — the
 * back end decides that and sends `can_sum_up`.
 *
 * What "a turn" means on screen: one question and its answer, the way the Session tab's own row
 * list counts them. The back end counts saved entries (a question OR an answer), so its numbers
 * are halved here, rounding up.
 */
import type { ChatMemorySummary, ChatSlotSummary, ChatSlotTurn } from "../slots/chatSlotsApi";

/**
 * Everything the Session tab needs about the open chat's summary, carried from useChatSlots to the
 * tab on the open chat's own row of the chat list (the one value already handed to the Main tab —
 * no new prop may be added there).
 */
export type ChatSumUpState = {
  /** The chat's own summary, or null before the first one is written. */
  summary: ChatMemorySummary | null;
  /** The back end's answer to "is there anything to sum up": false while the whole chat still fits. */
  canSumUp: boolean;
  /** Questions after the summary's last covered turn — the ones the AI still carries word for word. */
  questionsAfterSummary: number;
  /** True while the back end is writing a summary this person asked for with the button. */
  summingUp: boolean;
  /** Whole seconds the summary has been running, from the back end's own clock; null before the first poll. */
  summingUpSeconds: number | null;
  /**
   * A summary this person asked for has been written and the note about it still stands: until the next question in
   * this chat, or until the person leaves it. Absent reads as false.
   */
  justSummedUp?: boolean;
  /** True while the back end is summing up a DIFFERENT chat (the person switched away mid-job). */
  otherJobRunning: boolean;
  /** Ask the back end to sum the open chat up now. */
  startSumUp: () => void;
  /** Stop a summary the button started — the Ask bar's Stop calls this while one is running. */
  stopSumUp: () => void;
  /** Yes, on the title offer: rename the open chat to the suggested title (the ordinary rename path). */
  renameToSuggestedTitle?: (title: string) => void;
  /** Keep, on the title offer: closes the offer WITHOUT renaming; the chat's title is not touched. */
  keepTitle?: () => void;
};

/** A row of the chat list as the screen holds it: the open chat's row also carries `sumUp`. */
export type ChatListRow = ChatSlotSummary & { sumUp?: ChatSumUpState };

/** A chat entry count from the back end (questions and answers each counted) as questions. */
export function entriesAsQuestions(entries: number): number {
  const n = Math.max(0, Math.floor(Number(entries) || 0));
  return Math.ceil(n / 2);
}

/**
 * The turns after the summary's coverage, in order. Every turn up to and including
 * `covers_through_turn_id` is covered; when that id is no longer in the chat (the 200-turn cap
 * dropped it), none of the remaining turns is — the same rule the back end reads it by.
 */
export function turnsAfterSummary(
  turns: readonly ChatSlotTurn[],
  summary: ChatMemorySummary | null | undefined,
): ChatSlotTurn[] {
  if (!summary) return [...turns];
  const at = turns.findIndex((t) => t.id === summary.covers_through_turn_id);
  return at < 0 ? [...turns] : turns.slice(at + 1);
}

export function questionsIn(turns: readonly ChatSlotTurn[]): number {
  return turns.filter((t) => t.role === "user").length;
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** "just now", "5 min ago", "2 h ago", or the date — how long ago the summary was written. */
export function writtenAgo(writtenAt: string, now: number = Date.now()): string {
  const at = Date.parse(writtenAt);
  if (!Number.isFinite(at)) return "";
  const minutes = Math.floor((now - at) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(at).toLocaleDateString();
}

/** The card header's right-hand side: "16 turns · just now". */
export function summaryCardMeta(summary: ChatMemorySummary, now: number = Date.now()): string {
  const turns = plural(entriesAsQuestions(summary.turns_covered), "turn", "turns");
  const ago = writtenAgo(summary.written_at, now);
  return ago ? `${turns} · ${ago}` : turns;
}

/**
 * The summary as short lines. The model is asked for short plain lines with no headings or bold;
 * this still strips a leading list mark and stray bold, because a small model does not always do
 * as it is told and a raw "**" on the Deck reads as a fault.
 */
export function summaryCardLines(text: string): string[] {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/__(.+?)__/g, "$1")
        .trim(),
    )
    .filter(Boolean);
}

/**
 * The card's footer. An old chat too long for one pass says so first, because that is the one
 * thing a person would not otherwise guess: "Too long to read in one go: this covers the newest 60
 * turns. The oldest 140 are not in it."
 */
export function summaryCardFooter(summary: ChatMemorySummary, questionsKept: number): string {
  const unread = entriesAsQuestions(summary.oldest_turns_unread);
  if (unread > 0) {
    const covered = entriesAsQuestions(summary.turns_covered);
    return `Too long to read in one go: this covers the newest ${covered} turns. The oldest ${unread} are not in it.`;
  }
  const parts = [`Plus the newest ${plural(questionsKept, "turn", "turns")}, word for word`];
  if (summary.hidden_notes_left_out > 0) {
    parts.push(`${plural(summary.hidden_notes_left_out, "hidden note", "hidden notes")} left out`);
  }
  return parts.join(" · ");
}

/** The three levels a saved rating may carry (chat_summary_spoiler_chance.LEVELS); the screen says "medium" for "med". */
const SPOILER_CHANCE_LEVELS = ["low", "med", "high"] as const;

/**
 * The one sentence each reason code shows, in the order the back end keeps the codes
 * (chat_summary_spoiler_chance.KNOWN_REASONS). These four, and the level's words, are the only things
 * a rating can put on screen, so a saved rating can never show a name. "hidden_notes" has none:
 * it is never counted.
 */
const SPOILER_CHANCE_REASONS: ReadonlyArray<readonly [code: string, sentence: string]> = [
  ["ending_in_the_open", "An ending was answered in the open."],
  ["names_a_hidden_boss", "It names a boss you did not ask about."],
  ["answers_with_spoilers_on", "Some answers were given with spoilers on."],
  ["risky_answers_uncovered", "Some risky answers had nothing covered."],
];

/**
 * In: the summary, whose `spoiler_chance` is read as untrusted (it comes from a saved file).
 * Out: the foot's first line: the saved `level` (for the colour),
 * its `words` ("Summary's spoiler chance: medium"), and at medium and high the `reason` sentence of
 * the first known code in the fixed order, else null. Null when there is no valid rating (none, a
 * level outside the three, reasons not a list): the card then shows no such line.
 * The words name the summary because the newest answer's own
 * "Spoilers: low" chip sits in the row just above the card and the line must not read as that
 * answer's rating. Matched by equality against fixed lists, never looked up by key, so a code such
 * as "constructor" or a boss's name shows nothing.
 */
export function summaryCardSpoilerChance(summary: ChatMemorySummary | null | undefined) {
  const raw: unknown = summary?.spoiler_chance;
  if (!raw || typeof raw !== "object") return null;
  const { level, reasons } = raw as { level?: unknown; reasons?: unknown };
  const known = SPOILER_CHANCE_LEVELS.find((l) => l === level);
  if (!known || !Array.isArray(reasons)) return null;
  const first = known === "low" ? undefined : SPOILER_CHANCE_REASONS.find(([code]) => reasons.includes(code));
  const words = `Summary's spoiler chance: ${known === "med" ? "medium" : known}`;
  return { level: known, words, reason: first?.[1] ?? null };
}

/**
 * The title offer's question line, or null when the summary holds no open offer. Quiet by design:
 * one line on the summary card, the suggestion in quotes, the two choices
 * beside it. The choice labels are `TITLE_OFFER_YES` and `TITLE_OFFER_KEEP`.
 */
export function titleOfferQuestion(summary: ChatMemorySummary | null | undefined): string | null {
  const title = String(summary?.suggested_title ?? "").trim();
  return title ? `Rename this chat to “${title}”?` : null;
}
export const TITLE_OFFER_YES = "Rename";
export const TITLE_OFFER_KEEP = "Keep";

/**
 * The line the chat shows while it is being summed up, word for word the back end's own (`SUMMING_UP_LINE` and
 * `summing_up_line` in bonsai_stream_tags.py), which it sends only with a question. No seconds before the first are known.
 */
const SUMMING_UP_LINE = "Summing up the chat so far";
export function summingUpLine(seconds: number | null | undefined): string {
  return seconds == null ? SUMMING_UP_LINE : `${SUMMING_UP_LINE} · ${seconds} s`;
}

export type SumUpButtonView = {
  label: string;
  /** True while a summary is being written; the label then carries the spinner's words. */
  busy: boolean;
  /** Greyed out: still a D-pad stop, but A does nothing. */
  disabled: boolean;
  /** The one line under a greyed button saying why, or null. */
  reason: string | null;
};

export const REASON_ANSWER_IN_FLIGHT = "Wait for the answer to finish, then sum up.";
export const REASON_NOTHING_TO_SUM = "The whole chat still fits, so there's nothing to sum up yet.";
/** The chats menu has no room for a line under its entries, so a press on the greyed entry pops this up. */
export const MENU_REASON_NOTHING_TO_SUM = "Available once the chat is longer than the AI's memory.";
/**
 * The pop-up for a Sum up press the back end turned away as "nothing to do". Only seen in a race
 * (the button was greyed out a moment before), and it cannot tell a chat that never got long from
 * one that was just summed up, so it says what is true of both rather than "still fits".
 */
export const TOAST_NOTHING_TO_SUM = "There's nothing new to sum up yet. Ask more, then try again.";
/** After a sum-up: the card above is the summary, so "still fits" would contradict it. */
export const REASON_ALREADY_SUMMED = "This chat is already summed up. Ask more, then you can sum up again.";

/**
 * The button's states, in this order: working beats everything; an answer
 * being written greys it out; so does a chat that still fits, or one already summed up with
 * nothing new since (each with its own reason line); otherwise it reads "Sum up this
 * chat", or "Sum up again" once a summary exists.
 */
export function sumUpButtonView(args: {
  state: ChatSumUpState | null | undefined;
  answerInFlight: boolean;
}): SumUpButtonView {
  const { state, answerInFlight } = args;
  if (state?.summingUp) {
    const secs = state.summingUpSeconds;
    return {
      label: secs == null ? "Summing up" : `Summing up · ${secs} s`,
      busy: true,
      disabled: true,
      reason: null,
    };
  }
  const label = state?.summary ? "Sum up again" : "Sum up this chat";
  if (answerInFlight || state?.otherJobRunning) {
    return { label, busy: false, disabled: true, reason: REASON_ANSWER_IN_FLIGHT };
  }
  if (!state?.canSumUp) {
    const reason = state?.summary ? REASON_ALREADY_SUMMED : REASON_NOTHING_TO_SUM;
    return { label, busy: false, disabled: true, reason };
  }
  return { label, busy: false, disabled: false, reason: null };
}
