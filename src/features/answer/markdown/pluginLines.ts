/**
 * Title: The plugin's own lines at the end of an answer
 *
 * Purpose: Know, word for word, the lines the plugin puts under an answer (the safety line, the Proton folder line,
 * the notes lines, what went wrong with a picture), and part them from the AI's words.
 *
 * Used for: shutLeftOpenBlocks.ts (the words are covered, the lines stay below), notesLineAboveCover.ts (the notes
 * lines above a cover), and protonFolderCard.ts, which notes each looked-up line it swaps in.
 *
 * Solves: a cover put over a broken answer's words took the safety line under it.
 *
 * Does not: write any line into an answer (the back end does, and the folder card), or take off anything that only
 * looks like one: the exact words, under the dash, at the very end. A sentence of the AI's own that merely starts
 * like one stays with its words, and so under their cover. The sentences about a picture have no dash: they are a
 * paragraph of their own, holding nothing else, at the end of the AI's words.
 *
 * Gotcha: the wording is the back end's (destructive_advice_guard.py, proton_data_advice.py,
 * kb_not_in_notes_notice.py, and screenshot_media.py for the pictures). Both sides are checked against
 * tests/contracts/covers-beside-broken-marks.json ("plugin_lines", "picture_lines") and ending-cover-answers.json
 * ("notes_lines").
 */

/** The four notes lines, drawn in italics. */
export const NOTES_LINES = [
  "Not in my notes — this answer is from the model's own knowledge.",
  "Not in my notes. What it asks for comes from Steam. How to get it is from the model's own knowledge.",
  "No close match in my notes, this answer leans on the model's own knowledge.",
  "No notes for this game — this answer is from the model's own knowledge.",
];

const SAFETY_LINES = [
  "**bonsAI safety check:** Back up your saves and files before you delete or reset anything, because you may not " +
    "get them back.",
  "**bonsAI safety check:** Each game has its own folder in steamapps/compatdata, named with the game's Steam " +
    "number. The number is in the game's Properties, under Updates. For a game you added yourself, do not guess. " +
    "Never delete all of compatdata. Saves can be inside the folder, so copy it somewhere else first.",
];

/** As earlier versions wrote them: a chat saved then still ends with one. */
const EARLIER_LINES = [
  "**bonsAI safety check:** this reply describes deleting save data, a Wine/Proton prefix, or compatdata, without " +
    "a clear backup step. That is permanent unless the game uses Steam Cloud for saves -- back up the folder before " +
    "deleting anything.",
  "*No close match in my notes — this answer leans on the model's own knowledge.*",
  "*No tip for this — this answer is from the model's own knowledge.*",
];

const FIXED = new Set([...SAFETY_LINES, ...EARLIER_LINES, ...NOTES_LINES.map((line) => `*${line}*`)]);

/** Lines with a game's name and folder in them: only the very ones the screen swapped in count. */
const swappedIn = new Set<string>();
export const noteLineSwappedIn = (line: string): void => void swappedIn.add(line);
export const forgetSwappedInLines = (): void => swappedIn.clear();

/** The dash the back end puts over each of its lines. */
const DASH = "\n\n—\n";

/* One sentence or more about pictures that could not be read, and nothing else in their paragraph. */
const PICTURE =
  "(?:Attachment path is empty\\.|The picture could not be found, so it was not sent\\.|Unsupported image type " +
  "'\\.?[A-Za-z0-9]{0,10}'\\.|Image is too large \\(\\d+ bytes\\)\\.|This picture is too big to send and could not " +
  "be made smaller\\.|Failed to prepare attachment\\.)";
const PICTURE_END_RE = new RegExp(`\\n\\n${PICTURE}(?: ${PICTURE})*$`);

/** `text` as the AI's words and, after them, the plugin's lines, dashes included ("" for none). */
export function splitPluginLines(text: string): { words: string; lines: string } {
  const whole = text.trimEnd();
  let end = whole.length;
  for (;;) {
    const at = whole.lastIndexOf(DASH, end - 1);
    if (at < 0) break;
    const line = whole.slice(at + DASH.length, end);
    if (!FIXED.has(line) && !swappedIn.has(line)) break;
    end = at;
  }
  end = PICTURE_END_RE.exec(whole.slice(0, end))?.index ?? end;
  return end === whole.length ? { words: text, lines: "" } : { words: whole.slice(0, end), lines: whole.slice(end) };
}
