/**
 * Title: The open question's own text, as a D-pad stop
 *
 * Purpose: Keep, per turn, the question text and its Steam nav node, and put the ring on it by name. A question
 * with Retry is a row of two stops, Retry then the text, and Steam enters a row on its first control unless the
 * row was visited before. So a move into that row that names nothing lands on Retry, where an A asks the question
 * again. Every way in, from above or below, names the text here instead.
 *
 * Used for: buildTurnHeaderElement.tsx (registers the text, and passes the two moves on to its callers),
 * answerBubbleNavigation.ts (Up off the top of an answer), useLiveTurnHeaderRingRestore.ts (a replaced answer).
 *
 * Solves: The answer's navigation can name the question without importing the header builder, which imports the
 * answer's navigation itself.
 *
 * Does not: Move the ring onto Retry; Left from the text is the one way there.
 *
 * Gotcha: only a question with Retry has a separate text stop, so every function here says false for any other
 * turn and the press stays Steam's.
 */
import { focusStopHonestly, registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { getReplyStop, type ReplyStopId } from "../../../shared/dpad/replyStopRegistry";

type SteamNavHolder = { current: { TakeFocus?: (gamepad?: boolean) => unknown } | null | undefined };

/**
 * The open question's own text stop, by turn. Only the newest open turn has Retry, so at most one entry is ever
 * live. Removal checks identity, the same rule navFocusRegistry keeps, so an old header's late unmount cannot
 * wipe the new one's entry.
 */
const questionTextByTurn = new Map<string, HTMLElement>();
/** The question text's own Steam nav node, by turn: the target of a transfer from outside the row. */
const questionTextNavByTurn = new Map<string, SteamNavHolder>();

export function questionTextNav(turnId: string): SteamNavHolder {
  let holder = questionTextNavByTurn.get(turnId);
  if (!holder) {
    holder = { current: null };
    questionTextNavByTurn.set(turnId, holder);
  }
  return holder;
}

/** The text's ref: `el` on mount, null on unmount, `prev` the element this same ref held before. */
export function registerQuestionText(turnId: string, el: HTMLElement | null, prev: HTMLElement | null): void {
  registerRowNav(el, questionTextNav(turnId));
  if (el) questionTextByTurn.set(turnId, el);
  else if (prev && questionTextByTurn.get(turnId) === prev) questionTextByTurn.delete(turnId);
}

/**
 * Put the ring on this turn's question text. Plain `focus()`: the Show reasoning line, the answer and the
 * question are all in the turn's own column, the same hop the line already makes onto Retry,
 * which the Deck measured landing (workshop:test-evidence/plan72-A4-UP-FAMILY-a.json). While the
 * panel's page lacks the browser's focus that plain focus() leaves Steam's ring behind, so
 * then the text's own nav node takes Steam's transfer first (focusPerTurnRow.ts's focusStopHonestly).
 */
export function focusOpenQuestionText(turnId: string): boolean {
  const el = questionTextByTurn.get(turnId);
  if (!el?.isConnected) return false;
  return focusStopHonestly(el, "question-text");
}

/**
 * Hand the ring to this open question's text from outside its row.
 *
 * Steam enters a row on its first control, and in a question with Retry that is Retry: Down from the
 * "N earlier" pill, or from the closed question above, landed on Retry before the question itself
 * (workshop:test-evidence/plan79-P79-M8-EARLIER-RETRY.json). So whoever sits above takes Steam's own
 * transfer onto the text's nav node instead, the one move that carries the ring across containers
 * (docs/focus-graph.md). A turn without Retry registers no text stop, so this
 * reports false there and the caller's press stays Steam's.
 */
export function takeOpenQuestionText(turnId: string): boolean {
  const el = questionTextByTurn.get(turnId);
  if (!el?.isConnected) return false;
  try {
    questionTextNavByTurn.get(turnId)?.current?.TakeFocus?.(true);
  } catch {
    /* the focus and the check below decide */
  }
  return focusOpenQuestionText(turnId);
}

/** The lines that may be drawn between an open question and its answer, each one stop, drawn on the open turn only. */
const LINES_ABOVE_ANSWER: readonly ReplyStopId[] = ["summary-note", "show-reasoning", "notes-line"];

/**
 * Up off the top of the open turn's answer, onto the question's text when it is the stop right above.
 *
 * Left to Steam, the first Up after the chat was drawn entered the question's row on Retry, 2 of 2 on the Deck
 * (workshop:test-evidence/plan113-B1-UP-RETRY.json). False when a line is drawn under the question (it is the stop
 * above, and a single one, so Steam cannot pick wrongly) and when the turn has no Retry.
 * With Retry drawn and the text not registered yet, the press is held: the alternative is a landing on Retry.
 */
export function focusQuestionTextRightAbove(answerKey: string | undefined): boolean {
  const text = answerKey ? questionTextByTurn.get(answerKey) : undefined;
  if (!answerKey || !text?.isConnected) return Boolean(answerKey && getReplyStop("retry")?.isConnected);
  const under = (line: HTMLElement | null) =>
    Boolean(line?.isConnected && text.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (LINES_ABOVE_ANSWER.some((id) => under(getReplyStop(id)))) return false;
  return focusOpenQuestionText(answerKey);
}
