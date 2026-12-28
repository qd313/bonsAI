/**
 * Title: An answer's text as a Desktop note saves it
 * Purpose: Each part the screen keeps under a cover stands between two spoiler lines, since anybody may open the file.
 *   A checklist-only answer is kept in the chat as a short mark: the note gets its steps when they are at hand, else
 *   the sentence the screen shows. Every other answer goes in as it is.
 * Used for: useDesktopNoteSaveModal.tsx (Save to Desktop) and saveReplyToDesktopNote.ts (the auto-save).
 * Solves: Without this the note would hold the raw marks, with the hidden words readable and nothing to warn of them,
 *   or the plugin's own checklist mark, brackets and all.
 * Does not: decide what is hidden. That is Copy's reading of the answer (buildAnswerCopyText), which follows the
 *   screen's, with the facts the screen drew it by (screenReading.ts).
 * Gotcha: a cover is framed wherever it stands, and a part the person pressed open is framed too: the file may be
 *   read by somebody else. With spoiler covers switched off the words stand plain, as Copy gives them.
 */
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import { screenReadingFor } from "../answer/reply-actions/screenReading";
import { splitPluginLines } from "../answer/markdown/pluginLines";
import { CHECKLIST_ALONE_SHOWN, isChecklistAloneAnswer } from "../answer/transcript/noWordsAnswer";
import { strategyRouteCoveredIds } from "../strategy/strategyChecklist";
import type { StrategyChecklistState } from "../../types/bonsaiUi";

const SPOILER_ABOVE = "----------- SPOILER ↓↓↓-----------";
const SPOILER_BELOW = "----------- SPOILER ↑↑↑-----------";

/* One of the two lines where the hidden words themselves hold it: it would end the frame early. */
const FRAME_LINE_RE = /-{3,}[ \t]*SPOILER[ \t]*(?:\u2193+|\u2191+)[ \t]*-{3,}/g;

/** `words` without the two spoiler lines. A line that held nothing else goes; other words on one stay. */
const withoutFrameLines = (words: string): string =>
  words
    .split("\n")
    .flatMap((line) => {
      const rest = line.replace(FRAME_LINE_RE, "");
      return rest === line || /[^\s>*+-]/.test(rest) ? [rest.trimEnd()] : [];
    })
    .join("\n");

/* A cover's opening mark, and its name written as a tag: neither may stand in the file. */
const MARK_RE = /(?:`{3,}|~{3,})[ \t]*bonsai[-_]spoiler[\w-]*:?(?:[ \t]+shut(?=\s|$))?/gi;
const TAG_RE = /<\/?bonsai[-_]spoiler>/gi;
/* Some older answers hide words between two such tags, which the screen prints. They get a cover's frame. */
const TAG_PAIR_RE = /\s*<bonsai[-_]spoiler>([\s\S]*?)<\/bonsai[-_]spoiler>\s*/gi;
/* Words on the line of a tilde mark: the screen reads them as the block's label and never shows them, so they get a
   line of their own here, inside the frame. A backtick mark's are moved by the screen's own reading already. */
const TILDE_LABEL_RE = /^(.*?)(~{3,}[ \t]*bonsai[-_]spoiler:?)[ \t]+(?=[^\s~`])/gim;
/* What may stand before a mark on its line: indent, quote marks, list marks. */
const LINE_LEAD_RE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*/;
/* Where a hidden part stood: its number among those held. */
const HELD_RE = /\uE000(\d+)\uE001/g;
/* A bullet or a quote mark left alone on its line once its part has moved below. A list's number stays. */
const BARE_MARK_RE = /(^|\n)[ \t]*(?:(?:[-*+][ \t]+|>[ \t]*))+$/;

/** One hidden part's words between the two lines; the plugin's own lines stay below. "" when it holds no words. */
function framed(words: string): string {
  const own = splitPluginLines(words);
  const inside = withoutFrameLines(own.words.replace(MARK_RE, "").replace(TAG_RE, "")).replace(/^(?:[ \t]*\n)+|\s+$/g, "");
  return (inside ? `${SPOILER_ABOVE}\n${inside}\n${SPOILER_BELOW}` : "") + own.lines;
}

/** `text` with each held part's frame where it stood, an empty line before and after it. */
function withFrames(text: string, held: string[]): string {
  /* In a badly broken answer one hidden part can take in another, so a part's words are looked up all the way down. */
  const whole = (at: string): string => (held[Number(at)] ?? "").replace(HELD_RE, (_found, inner: string) => whole(inner));
  const pieces = text.split(HELD_RE);
  let out = pieces[0]!;
  for (let i = 1; i < pieces.length; i += 2) {
    const block = framed(whole(pieces[i]!));
    const above = (block ? out.replace(BARE_MARK_RE, "$1") : out).trimEnd();
    const below = pieces[i + 1]!.replace(/^(?:[ \t]*\n)+/, "").replace(/^ (?! )/, "");
    out = [above, block, below].filter(Boolean).join("\n\n");
  }
  return out;
}

/** The words off a tilde mark's line, as far in as the mark's own line stood, so they stay in the same list or quote. */
const wordsOffTheLabel = (text: string): string =>
  text.replace(TILDE_LABEL_RE, (_found, before: string, mark: string) => {
    const lead = LINE_LEAD_RE.exec(before)![0];
    /* A mark glued to a sentence starts at the edge, on a line of its own. */
    const glued = before.length > lead.length;
    return `${before}${glued ? "\n" : ""}${mark}\n${glued ? "" : lead.replace(/[^\s>]/g, " ")}`;
  });

function withHiddenPartsFramed(answer: string): string {
  if (!/bonsai[-_]spoiler/i.test(answer)) return answer;
  const held: string[] = [];
  const reading = screenReadingFor(answer);
  const text = buildAnswerCopyText({
    ...reading,
    body: wordsOffTheLabel(answer),
    hidden: (words) => `\uE000${held.push(words) - 1}\uE001`,
  });
  let out = withFrames(text, held);
  /* After the covers, never before: marks written round the tags would end a cover that holds them. */
  if (reading.spoilerMaskingEnabled !== false) out = out.replace(TAG_PAIR_RE, (_found, words: string) => `\n\n${framed(words)}\n\n`);
  return out.replace(TAG_RE, "").replace(MARK_RE, "").trim();
}

export function desktopNoteAnswer(answer: string, checklist?: StrategyChecklistState | null): string {
  if (!isChecklistAloneAnswer(answer)) return withHiddenPartsFramed(answer);
  if (!checklist?.items.length) return CHECKLIST_ALONE_SHOWN;
  /* No step counts as pressed open: its words are framed whether or not it was. */
  const covered = strategyRouteCoveredIds(checklist, []);
  let steps = "";
  checklist.items.forEach((step, i) => {
    const gap = i === 0 ? "" : covered.has(checklist.items[i - 1]!.id) ? "\n\n" : "\n";
    const box = `${i + 1}. [${checklist.checkedIds.includes(step.id) ? "x" : " "}]`;
    steps += gap + (covered.has(step.id) ? `${box}\n\n${framed(step.label)}` : `${box} ${step.label}`);
  });
  return `${checklist.title}\n\n${steps}`;
}
