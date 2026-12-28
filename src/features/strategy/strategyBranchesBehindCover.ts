/**
 * Title: The follow-up choice waits behind a covered answer
 *
 * Purpose: An ending question ("How does Hollow Knight end?") gets its whole answer inside one cover the person
 * opens on purpose (py_modules/backend/spoilers/ending_question_cover.py). The AI's follow-up question and its
 * "A." / "B." buttons are written from that same answer, so their words can hint at what the cover hides. Drawn
 * under the shut cover in plain view they would give the ending away. So the choice shows only once the cover is
 * opened, and goes again when it is shut.
 *
 * Used for: MainTabChatTranscript.tsx, deciding whether to draw the follow-up choice under the newest answer.
 *
 * Solves: the choice's words on screen before the person chose to see the ending, and two D-pad stops under a
 * cover with nothing readable above them.
 *
 * Does not: hide the choice under an answer whose cover sits further down (a plain first sentence, then a covered
 * boss name): there the choice is about the part in view, so it is drawn. Does not touch the checklist, or what the back
 * end writes; and it draws no new words.
 *
 * How it works:
 * 1. Only an answer that OPENS with a cover counts: the ending cover is the whole answer, its first sentence too;
 *    notices and footers the back end adds come after it, except the plugin's own fixed line about the notes, which
 *    stands above it and is looked past (notesLineAboveCover.ts). The text is cleaned exactly as the screen cleans it
 *    first (control tags out, a one-line cover put on its own lines).
 * 2. That leading cover alone is asked `answerKeepsAShutCover`, the same reading the notes line waits on, so a cover
 *    the screen opens by itself (the person said spoilers are fine, a game with no story, covers switched off)
 *    keeps nothing back.
 * 3. A drawn cover holds the choice back until it is opened: `anySpoilerFenceOpen()` is the live answer (only one
 *    turn's answer is drawn at a time, see its own comment), and the transcript re-draws on every open and close
 *    (useSpoilerFenceRecheck.ts), so the choice comes and goes with the cover.
 * 4. With the cover open, Up from the choice's first button is the answer's own entry from below, which lands on
 *    the cover's last underlined word, else its "tap to hide" line: the stop Down passed last
 *    (answer/bubble/answerBubbleHideLineUp.ts).
 *
 * Gotchas:
 *  - The ring: A on the cover hands the ring to "Spoiler — tap to hide" (the cover's own code) before the choice is
 *    drawn, and closing hands it back to the cover before the choice goes, so the ring never sits on a stop that is
 *    not drawn.
 */
import { anySpoilerFenceOpen } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { stripAssistantDisplayTags } from "../answer/markdown/stripAssistantDisplayTags";
import { expandOneLineSpoilerFences } from "../spoilers/expandOneLineSpoilerFences";
import { withoutNotesLineAboveCover } from "../knowledge-library/notesLineAboveCover";
import { withoutLeadingEmptyCovers } from "../spoilers/emptyCovers";
import {
  answerKeepsAShutCover,
  spoilerOptsFromFacts,
  type TurnSpoilerFacts,
} from "../spoilers/unwrapAskedEntitySpoilerFences";

/* The screen shuts a cover of backticks or of tildes, three or more of them: the choice waits for any of those. */
const OPENS_WITH_A_COVER_RE = /^(?:`{3,}|~{3,})bonsai-spoiler/i;
/** The cover the answer opens with, up to its closing mark (all of what has arrived when it is not closed yet). */
const LEADING_COVER_RE = /^(`{3,}|~{3,})bonsai-spoiler[^\n]*\n[\s\S]*?\n\1/i;

/**
 * Where the follow-up choice stands against the answer's leading cover: "none" when there is no drawn, kept cover
 * at the head of the answer (the choice is drawn), "shut" while that cover is shut (the choice is not
 * drawn), "open" once it is opened (the choice is drawn; Up from its first button walks back up into the opened
 * cover, see this file's header, point 4).
 */
export function strategyBranchesCoverState(
  answer: string | null | undefined,
  maskingEnabled: boolean | undefined,
  facts: TurnSpoilerFacts,
): "none" | "shut" | "open" {
  if (maskingEnabled === false) return "none";
  const written = withoutNotesLineAboveCover(expandOneLineSpoilerFences(stripAssistantDisplayTags(answer ?? "")));
  const text = withoutLeadingEmptyCovers(written.trimStart());
  if (!OPENS_WITH_A_COVER_RE.test(text)) return "none";
  const cover = LEADING_COVER_RE.exec(text)?.[0] ?? text;
  if (!answerKeepsAShutCover(cover, true, spoilerOptsFromFacts(facts))) return "none";
  return anySpoilerFenceOpen() ? "open" : "shut";
}
