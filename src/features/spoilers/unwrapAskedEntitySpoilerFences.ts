/**
 * Title: Asked-entity spoiler unwrap
 * Purpose: Display-time unwrap of bonsai-spoiler fences per spoiler constitution rules.
 * Used for: buildAnswerBubbleElement before markdown render.
 * Solves: Redundant spoiler hiding for consented, low-narrative, or named-entity turns. A boss typed earlier in the
 * chat counts as named too, as long as the cover holds no name that is still hidden.
 * Does not: Change backend spoiler policy — prompt and sanitizer remain authoritative.
 */

import { turnProfileIsLowNarrative } from "./spoilerTitleProfiles";
import { coverNamesWhatWasAsked } from "./askedNameInCover";
import { expandOneLineSpoilerFences } from "./expandOneLineSpoilerFences";
import { keepsNoCover } from "./emptyCovers";
import { isKeptShutCover, shutLeftOpenBlocks } from "./shutLeftOpenBlocks";
import { readsAsAName } from "./readNamesAsSeen";
import { stripAssistantDisplayTags } from "../answer/markdown/stripAssistantDisplayTags";
import type { KbAttachedNote } from "../../types/inputTransparency";
import type { SpoilerTier } from "../settings/bonsaiSettingsSchema";

const SPOILER_FENCE_RE = /```bonsai-spoiler\s*\n([\s\S]*?)```/gi;
/* A cover's mark of either kind, and a closed cover of tildes: the screen shuts those too, and no rule opens one. */
const EITHER_COVER_MARK_RE = /(?:```|~~~)bonsai-spoiler/i;
const CLOSED_TILDE_COVER_RE = /~~~bonsai-spoiler\s*\n[\s\S]*?~~~/i;

/**
 * What the back end sends as the asked-about name when the whole answer is under the cover for an ending
 * (ASKED_FOR_THE_ENDING in spoilers/ending_question_cover.py). No name in the question opens that cover.
 */
export const ASKED_FOR_THE_ENDING = "*the ending*";

/** Whether a cover's words, its own opening mark left out, hold the opening mark of another one. */
const ranOnOverTheNextCover = (fenceText: string) =>
  /(?:`{3,}|~{3,}|\s)bonsai-spoiler/i.test(fenceText.replace(/^\s*(?:`{3,}|~{3,})bonsai-spoiler/i, ""));

/** Stands in for a turn's protected names while its notes are not known (`protectedNamesOnceKnown`). */
const NAMES_NOT_KNOWN_YET = "*names not known yet*";

/* Two more kinds of name travel in the list of protected names, each under its own mark (a turn's notes carry them,
   spoilers/named_earlier.py): what an earlier question of the chat opens, and what stays hidden beside it. */
const TYPED_EARLIER = "*typed earlier*";
const STILL_HIDDEN = "*still hidden*";

const markedNames = (opts: UnwrapSpoilerOpts, mark: string) =>
  (opts.protectedNames ?? []).filter((name) => name.startsWith(mark)).map((name) => name.slice(mark.length));

export function extractAskedBeatEntity(question: string): string {
  const raw = (question || "").trim();
  if (!raw) return "";
  const patterns = [
    /(?:how\s+(?:do\s+i|to|can\s+i)\s+)?(?:beat|defeat|kill|fight|survive(?:\s+against)?)\s+(?:the\s+)?(.+?)(?:\?|$)/i,
    /(?:tips?\s+(?:for|on|against))\s+(?:the\s+)?(.+?)(?:\?|$)/i,
  ];
  for (const pat of patterns) {
    const match = raw.match(pat);
    if (!match?.[1]) continue;
    const entity = match[1].trim().replace(/[?.!]+$/, "").trim();
    /* "Survive in Greenpath" names a place and nobody in it (the back end reads it the same way). */
    if (entity.length >= 3 && !/^in\s/i.test(entity)) return entity;
  }
  return "";
}

export type UnwrapSpoilerOpts = {
  question?: string;
  appId?: string | null;
  /**
   * The game's display name, for a title reachable only by name — an emulator shortcut with no
   * Steam AppID. Passed straight through to `turnProfileIsLowNarrative`, which
   * already checks the AppID first and only falls back to the name.
   */
  appName?: string | null;
  /**
   * The thing the backend worked out the question named — a card title such as "Wheatley" or
   * "Dreadnought Twins". The backend recognises far more ways of naming a boss
   * than the local regex below does ("wheatley fight", "deal with the exploders", a knowledge-base
   * card's own title). When set, it wins outright; `extractAskedBeatEntity(question)` is only the
   * fallback, kept for turns saved before this field existed.
   */
  askedEntity?: string | null;
  /** When true, unwrap every spoiler fence for this turn (explicit consent). */
  spoilerConsentEffective?: boolean;
  /**
   * This turn's protected names: boss or enemy notes the question did not
   * name, on a turn whose spoilers are covered -- read off the notes the back end marked
   * (`protectedNamesFromNotes`). A cover naming one is never opened by the asked-about rules.
   */
  protectedNames?: readonly string[] | null;
  /**
   * Settings -> "How much to hide". Under "strict" (Hide more) a game on the
   * no-story list no longer opens every cover on its own, which is what the back end already
   * assumes when it asks for those covers. Everything else -- "default", "open", missing --
   * leaves that rule as it is. A cover naming what the question asked about, consent, and the
   * protected-note rule are not touched by it.
   */
  spoilerTier?: SpoilerTier | null;
};

/** One turn's facts every spoiler un-hide reads, in the answer builders' own field names. */
export type TurnSpoilerFacts = {
  askQuestion: string;
  appId: string | null;
  appName: string | null;
  askedEntity: string | null;
  spoilerConsentEffective: boolean;
  protectedNames: string[];
  spoilerTier?: SpoilerTier | null;
};

/** The protected names of one turn, from its attached notes' own marks (see buildKbNotesBlockElement). */
export function protectedNamesFromNotes(notes: readonly KbAttachedNote[] | null | undefined): string[] {
  return (notes ?? []).flatMap((n) => [
    ...(n.spoiler_protected === true ? [n.name, ...(n.spoiler_short_name ? [n.spoiler_short_name] : [])] : []),
    ...(n.spoiler_typed_names ?? []).map((name) => TYPED_EARLIER + name),
    ...(n.spoiler_still_hidden ?? []).map((name) => STILL_HIDDEN + name),
  ]);
}

/**
 * In: a turn's notes, an empty list when it has none, or null while nobody has said which notes it had.
 * Out: its protected names, or a stand-in under which no cover opens by itself: nobody can say yet what one holds.
 * The stand-in travels in the list of names so that all that reads them (the bubble, Copy, the notes block, the choice
 * buttons) waits alike.
 */
export function protectedNamesOnceKnown(notes: readonly KbAttachedNote[] | null | undefined): string[] {
  return notes ? protectedNamesFromNotes(notes) : [NAMES_NOT_KNOWN_YET];
}

function squash(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ");
}

/** Whether `text` names `name` as a whole word or phrase ("Soul Master", not "Soul Mastery"). */
function namesInText(text: string, name: string): boolean {
  const n = squash(name).trim();
  if (!n) return false;
  const h = squash(text);
  let at = h.indexOf(n);
  while (at !== -1) {
    const before = at === 0 ? "" : h[at - 1]!;
    const after = h[at + n.length] ?? "";
    if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return true;
    at = h.indexOf(n, at + 1);
  }
  return false;
}

/**
 * The thing this turn asked about: the back end's own reading, but only when the question really
 * contained it -- a back-end name the person never typed is exactly what the cover exists to
 * hide -- otherwise the local reading of the question. Nothing at all when the question was about an ending.
 */
function askedEntityFor(opts: UnwrapSpoilerOpts): string {
  const question = opts.question || "";
  const backend = (opts.askedEntity || "").trim();
  if (backend === ASKED_FOR_THE_ENDING) return "";
  if (backend && namesInText(question, backend)) return backend;
  return extractAskedBeatEntity(question);
}

/**
 * Whether the "this game has no story, open every cover" rule applies to this turn: the game is on
 * the no-story list, and the person has not asked for Hide more.
 */
function noStoryRuleOpensEverything(opts: UnwrapSpoilerOpts): boolean {
  if (opts.spoilerTier === "strict") return false;
  return turnProfileIsLowNarrative(String(opts.appId || "").trim(), opts.appName || "", opts.question);
}

/**
 * `text` with the words a cover's broken marks left in view covered (shutLeftOpenBlocks.ts), where
 * this turn keeps covers shut: not with covers switched off, spoilers allowed, Hide less, or a game with no story.
 * The back end asks the same before it covers anything (spoiler_cover_required).
 */
export function withLeftOpenBlocksShut(
  text: string,
  opts: UnwrapSpoilerOpts,
  maskingEnabled: boolean,
  streaming = false
): string {
  const asked = opts.spoilerConsentEffective === true || opts.spoilerTier === "open";
  return maskingEnabled && !asked && !noStoryRuleOpensEverything(opts) ? shutLeftOpenBlocks(text, streaming) : text;
}

/**
 * True when a single ```bonsai-spoiler fence (opener + body, closed or still open) should
 * render as plain prose for this turn: the user consented, the title profile is
 * low-narrative (routine boss/tactics), or the fence names the thing asked about (askedNameInCover.ts).
 * Shared by the closed-fence unwrap below and the mid-stream open-fence check in
 * prepareStreamMarkdown, so the two never drift on what "qualifies" means.
 */
export function shouldUnwrapSpoilerFence(fenceText: string, opts: UnwrapSpoilerOpts): boolean {
  return opensWhateverItNames(fenceText, opts) ?? namesWhatWasAsked(fenceText, opts);
}

/**
 * The same for a cover whose end has not arrived: the name asked about does not open it. Where the AI forgets the end
 * or sticks it to a word, the answer's own words below stand in the cover too, and name whatever they like.
 */
export function shouldShowOpenSpoilerFence(fenceText: string, opts: UnwrapSpoilerOpts): boolean {
  return opensWhateverItNames(fenceText, opts) === true;
}

/** The names an earlier question of the chat opens. None where this question asks about an ending. */
function typedEarlierNames(opts: UnwrapSpoilerOpts): string[] {
  return (opts.askedEntity || "").trim() === ASKED_FOR_THE_ENDING ? [] : markedNames(opts, TYPED_EARLIER);
}

/** `coverText`: the words whose names may open the cover (`wordsThatMayOpen`); `whole`: all the cover holds. */
function namesWhatWasAsked(coverText: string, opts: UnwrapSpoilerOpts, whole = coverText): boolean {
  const named = (name: string) => coverNamesWhatWasAsked(coverText, name, opts.appName || "");
  const entity = askedEntityFor(opts);
  if (entity !== "" && named(entity)) return true;
  /* A name typed earlier opens only a cover that holds no name still hidden, anywhere in it. */
  const typed = typedEarlierNames(opts);
  if (!typed.some(named)) return false;
  const hidden = markedNames(opts, STILL_HIDDEN);
  return !holdsOneOf(withoutTheTypedOnes(whole, typed, hidden), hidden);
}

/** `words` with each typed name that holds a hidden one set aside: "Adam Smasher" typed is no "Smasher" beside
 * it, and "Phantom Ganon" typed is no "Ganon". */
function withoutTheTypedOnes(words: string, typed: readonly string[], hidden: readonly string[]): string {
  return typed
    .filter((name) => hidden.some((one) => one.toLowerCase() !== name.toLowerCase() && namesInText(name, one)))
    .reduce(
      (left, name) => left.replace(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), " "),
      words,
    );
}

/** Whether `text` holds one of `names`: letter for letter, or as a person reads it (marks off, over a line break). */
const holdsOneOf = (text: string, names: readonly string[]): boolean =>
  names.some((name) => namesInText(text, name)) || readsAsAName(text, names);

/** Whether a cover opens (true) or stays shut (false) whatever it names; null where the name asked about decides. */
function opensWhateverItNames(fenceText: string, opts: UnwrapSpoilerOpts): boolean | null {
  /* Never, whatever else holds: this cover names a protected thing the person did not type. */
  const names = (opts.protectedNames ?? []).filter((n) => !n.startsWith(TYPED_EARLIER) && !n.startsWith(STILL_HIDDEN));
  if (holdsOneOf(fenceText, names)) return false;
  const consent = opts.spoilerConsentEffective === true;
  /* Nor while the names are not known: consent and a game with no story wait too, since a protected name outranks both. */
  if (names.includes(NAMES_NOT_KNOWN_YET)) return false;
  if (consent) return true;
  if (noStoryRuleOpensEverything(opts)) return true;
  /* A cover put over broken marks holds words nobody can place: a name in them opens nothing. Nor in one that ran on
     over the next cover, its own end mark misplaced: the name may stand in the answer's own words below it. */
  return isKeptShutCover(fenceText) || ranOnOverTheNextCover(fenceText) ? false : null;
}

/**
 * Of a closed cover's words, those whose names may open it: its first paragraph, or "" for none. Where the AI forgot the
 * end, the plugin wrote one below the whole answer (end_cut_answer_cleanly), so a name further down may stand in the
 * answer's own words. Of 663 hidden parts of saved answers one names the thing asked about only further down.
 *
 * `below` is what follows the three backticks it ends at. With more on that line they are the start of another block, and
 * this cover ran on over the answer's own words. While the answer is written, that line must be over first. Not longer:
 * the back end takes the words below away again while they may become a name, and the cover would shut once more.
 */
function wordsThatMayOpen(body: string, below: string, arriving: boolean): string {
  if (!(arriving ? /^`*[ \t]*\n/ : /^`*[ \t]*(?:\n|$)/).test(below)) return "";
  return body.trimStart().split(/\n[ \t]*\n/, 1)[0]!;
}

/** `body`, all its lines moved out together until none of its words need stand further in than `markStandsIn`. */
function withoutExtraBlanks(body: string, markStandsIn: number): string {
  const rows = body.split("\n");
  const shared = Math.min(...rows.filter((row) => row.trim()).map((row) => /^ */.exec(row)![0].length));
  return rows.map((row) => row.slice(Math.max(0, shared - markStandsIn))).join("\n");
}

/** The turn's facts under the names the unwrap rules read them by. */
export function spoilerOptsFromFacts(facts: TurnSpoilerFacts): UnwrapSpoilerOpts {
  const { askQuestion, ...rest } = facts;
  return { question: askQuestion, ...rest };
}

/**
 * Whether the answer, as the screen draws it for this turn, still has a spoiler cover to tap: a
 * fence the rules above do not open. Mirrors buildAnswerBubbleElement step for step (the same tag
 * clean-up, the same eligibility, the same unwrap, and for a fence still arriving the same open-fence
 * rule), so the notes line waits for a cover only when one is really drawn -- a fence the screen
 * opened by itself (a no-story game, the person's consent) leaves nothing to tap. `arriving`: the
 * answer is still being written. A finished one never opens a cover with no closing mark, and one that holds no words
 * is not there (emptyCovers.ts); while the answer writes, its words may still be on the way.
 */
export function answerKeepsAShutCover(
  body: string,
  maskingEnabled: boolean,
  opts: UnwrapSpoilerOpts,
  arriving = false
): boolean {
  if (!maskingEnabled) return false;
  const eligible =
    opts.spoilerConsentEffective === true ||
    Boolean((opts.question || "").trim() || opts.appId || opts.appName || opts.askedEntity);
  let text = withLeftOpenBlocksShut(expandOneLineSpoilerFences(stripAssistantDisplayTags(body || "", arriving)), opts, true);
  if (eligible) text = unwrapAskedEntitySpoilerFences(text, opts, arriving);
  if (!EITHER_COVER_MARK_RE.test(text) || (!arriving && keepsNoCover(text))) return false;
  /* A fence that is closed and still here is a cover; one still arriving follows the open-fence rule. */
  if (new RegExp(SPOILER_FENCE_RE.source, "i").test(text) || CLOSED_TILDE_COVER_RE.test(text)) return true;
  const openAt = text.search(EITHER_COVER_MARK_RE);
  return !(arriving && eligible && shouldShowOpenSpoilerFence(text.slice(openAt), opts));
}

/**
 * Convert ```bonsai-spoiler fences into plain prose when:
 * - the user consented to spoilers for this turn,
 * - the title profile is low-narrative (routine boss/tactics), or
 * - the fence body names the thing asked about (`wordsThatMayOpen`). `arriving`: the answer is still being written.
 */
export function unwrapAskedEntitySpoilerFences(
  text: string,
  questionOrOpts: string | UnwrapSpoilerOpts,
  arriving = false
): string {
  const opts: UnwrapSpoilerOpts =
    typeof questionOrOpts === "string" ? { question: questionOrOpts } : questionOrOpts;
  const consent = opts.spoilerConsentEffective === true;
  const lowNarrativeTitle = noStoryRuleOpensEverything(opts);
  const entity = askedEntityFor(opts);
  if (!text) return text;
  if (!consent && !lowNarrativeTitle && !entity && typedEarlierNames(opts).length === 0) return text;
  return text.replace(SPOILER_FENCE_RE, (full: string, body: string, at: number) => {
    const below = text.slice(at + full.length);
    /* Taking away marks Markdown does not end the cover with changes how the marks below pair up, and the next
       cover's words stood in a code box: a mark longer than three, or one stuck to a word with more marks below. */
    if (text[at - 1] === "`" || below.startsWith("`") || (!/\n[ \t>]*$/.test(body) && /```|~~~/.test(below))) return full;
    if (opensWhateverItNames(full, opts) ?? namesWhatWasAsked(wordsThatMayOpen(body, below, arriving), opts, full)) {
      /* Its words are a paragraph now. Markdown starts no list at "2." right under one, nor under a code box: the next
         step's cover was then read as plain words, hidden ones and all. An empty line keeps apart what the marks kept
         apart, and the words stand no further in than the mark did: four blanks in (step 10) they would open a code box. */
      const wordsBelow = /^`*[ \t]*\n[ \t]*\S/.test(below);
      const markStandsIn = at - (text.lastIndexOf("\n", at - 1) + 1);
      return withoutExtraBlanks(body.replace(/\n$/, ""), markStandsIn).replace(/^[ \t]+/, "") + (wordsBelow ? "\n" : "");
    }
    return full;
  });
}
