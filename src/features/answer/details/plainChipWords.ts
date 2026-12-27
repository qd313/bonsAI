/**
 * Title: The plain words a "Show details" chip is drawn with
 *
 * Purpose: The back end saves each chip with the names the code knows it by ("wiki_no_patch", "app_id:367520",
 * "Embed: 12 ms", "corpus"). This turns a chip into the one that is drawn: plain words, or no line at all.
 * Used for: `chipsFromSnapshot`, so the row under an answer, the Session row and every chat already saved are drawn
 * with the same words.
 * Solves: Code words under an answer, without rewriting saved chats or what other code reads from them (the list
 * from 0.6.0 is told apart by its saved "Ask mode" line, and the chat summary reads the saved "Spoiler risk" label).
 * Does not: Change the saved chip, add or remove a chip, or touch the Developer details chip.
 */
import type { ContextChip } from "../../../types/inputTransparency";

/** A line's plain words; null drops the line; undefined means this rule is not for it. */
type LineRule = (line: string) => string | null | undefined;

const BAND_WORDS: Record<string, string> = { low: "low", med: "medium", medium: "medium", high: "high" };
const band = (word: string): string => BAND_WORDS[word] ?? word;

const exact = (table: Record<string, string | null>): LineRule => (line) =>
  Object.prototype.hasOwnProperty.call(table, line) ? table[line] : undefined;

const starts = (prefix: string, words: (rest: string) => string | null): LineRule => (line) =>
  line.startsWith(prefix) ? words(line.slice(prefix.length).trim()) : undefined;

const matches = (pattern: RegExp, words: string | null): LineRule => (line) => (pattern.test(line) ? words : undefined);

/** The knowledge base names a genre by a tag ("bullet-heaven"). These are not simply the tag with spaces. */
const GENRE_WORDS: Record<string, string> = {
  "3d-platformer": "3D platformer",
  "action-adventure": "action-adventure",
  "co-op": "co-op",
  "first-person": "first-person",
  fps: "FPS",
  "real-time-strategy": "real-time strategy",
  rpg: "RPG",
  "single-player": "single-player",
  "turn-based": "turn-based",
};

/** The saved genre list as a line of words; no line for an empty list, and text that is no list stays as it is. */
function genreLine(saved: string): string | null {
  let tags: unknown = null;
  try {
    tags = JSON.parse(saved);
  } catch {
    /* Not a list: said as saved. */
  }
  if (!Array.isArray(tags)) return `Genres: ${saved}`;
  const words = tags.map((tag) => GENRE_WORDS[String(tag)] ?? String(tag).replace(/-/g, " ")).join(", ");
  return words ? `Genres: ${words.charAt(0).toUpperCase()}${words.slice(1)}` : null;
}

const KB_RULES: LineRule[] = [
  exact({
    "Retrieval: Keyword + meaning": "Found by words and meaning",
    "Retrieval: Keyword search (embed unavailable)": "Found by words only. The search by meaning was not available.",
    "Retrieval: Keyword search (hybrid disabled)": "Found by words only. The search by meaning is switched off.",
    "Retrieval: Keyword search": "Found by words only",
    "Trust tier: wiki_verified": "From a wiki",
    "Trust tier: wiki_no_patch": "From a wiki. The game version is not noted.",
    "Trust tier: fallback_no_source": "At least one note has no source page",
    compat_tips: null,
    unresolved: "The game could not be found in the knowledge base",
    dropped_by_context_budget: "Left out: there was no room for it this time",
    corpus_missing: "The knowledge base is not installed.",
    "Not attached": "Not used for this answer",
  }),
  starts("Trust tier:", () => null),
  matches(/^(Embed|Re-rank): [\d.]+ ms$/, null),
  starts("text:", (game) => `Game named in your question: ${game}`),
  matches(/^(app_id|title|alias):/, null),
  matches(/^(no_hit|routed_nothing_fit)\b/, "Nothing in it matched this question"),
  starts("corpus_error:", (error) => `The knowledge base could not be read: ${error}`),
];

const SPOILER_RULES: LineRule[] = [
  starts("Estimated band:", (word) => `Estimate: ${band(word)}`),
  // The answer mode's internal name; the menu only knows Auto and Quick.
  matches(/^(Answer style|Ask mode): /, null),
  starts("Genres:", genreLine),
  // Profiles with a setting behind them are already saved as "Spoiler setting: ...".
  matches(/^Title profile: /, null),
  starts("KB sections:", (list) => `Notes used: ${list.replace(/_/g, " ")}`),
  starts("Named entity:", (name) => `Named in your question: ${name}`),
  exact({
    "KB covers asked entity": "The knowledge base has a note about it",
    "Transparency only — does not change spoiler masking.": "This is only shown here. It does not change what gets covered.",
  }),
  starts("Model tag:", (word) => `The AI's own estimate: ${band(word)}`),
];

/** Sentences inside the one line that says why a log was not read. */
const LOG_NOTE_WORDS: [RegExp, string][] = [
  [/Proton log excerpts skipped: not Linux\./g, "No log was read, because this computer does not run Linux."],
  [/Proton log excerpts skipped: no numeric Steam AppID\./g, "No log was read, because Steam has no number for this game."],
  [/Skipped path outside allowlist:/g, "One file was not read, because it is in a folder bonsAI may not read:"],
  [
    /No Proton\/Steam log files found for this AppID\. Enable PROTON_LOG=1 for steam-<appid>\.log in your home directory\./g,
    "No log file was found for this game. To make one, add PROTON_LOG=1 %command% to the game's launch options.",
  ],
];

const LOG_RULES: LineRule[] = [
  exact({
    "Excerpt attached to system prompt": "The last lines of this log went to the AI with your question.",
    "No excerpt attached": "No log went to the AI.",
  }),
  (line) => LOG_NOTE_WORDS.reduce((words, [from, to]) => words.replace(from, to), line),
];

const MODEL_RULES: LineRule[] = [starts("Routed ", (model) => `Model: ${model}`)];

const REASONING_RULES: LineRule[] = [
  exact({
    "The token count is an estimate — Ollama's own count does not separate thinking from the answer.":
      "The number of word pieces is a rough count. Ollama does not count the thinking apart from the answer.",
  }),
];

const BULLET_RULES: Record<string, LineRule[]> = {
  reasoning: REASONING_RULES,
  kb: KB_RULES,
  spoiler_risk: SPOILER_RULES,
  proton_logs: LOG_RULES,
};

const LABEL_WORDS: Record<string, string> = {
  "Spoiler risk: med": "Spoiler risk: medium",
  "Read Proton log tail": "Read the end of the Proton log",
};

const TITLE_WORDS: Record<string, string> = { "Reply verbosity": "Reply style" };

const SHORT_LABEL_WORDS: Record<string, string> = {
  "KB search": "Knowledge base",
  "KB skipped": "Knowledge base skipped",
};

/** The coverage chip's "KB: ..." names, written out. */
const COVERAGE_LABEL_WORDS: Record<string, string> = {
  "KB: off": "Knowledge base: off",
  "KB: no corpus": "Knowledge base: not installed",
  "KB: no game running": "Knowledge base: no game running",
  "KB: none for this game": "Knowledge base: nothing for this game",
  "KB: unreadable": "Knowledge base: could not be read",
  "KB: ?": "Knowledge base",
};

function coverageLabel(label: string): string {
  const counted = /^KB: (\d+ sections?)$/.exec(label);
  return counted ? `Knowledge base: ${counted[1]}` : (COVERAGE_LABEL_WORDS[label] ?? label);
}

const COVERAGE_RULES: LineRule[] = [
  exact({
    "Running game could not be matched to corpus entries.": "The running game could not be found in the knowledge base.",
    "Corpus has no strategy sections for this game.": "The knowledge base has no strategy notes for this game.",
    "Corpus could not be read.": "The knowledge base could not be read.",
  }),
  (line) => {
    const counted = /^(\d+) strategy (sections?) in corpus for this game\.$/.exec(line);
    return counted ? `The knowledge base has ${counted[1]} strategy ${counted[2]} for this game.` : undefined;
  },
];

/** A library that could not be read says so in plain words, and then the real error. */
function coverageBullets(label: string, lines: string[]): string[] {
  const out = plainLines(lines, COVERAGE_RULES);
  if (label !== "KB: unreadable") return out;
  return out.map((line) => (line.startsWith("The knowledge base") ? line : `The knowledge base could not be read: ${line}`));
}

function plainLines(lines: string[], rules: LineRule[]): string[] {
  const out: string[] = [];
  for (const line of lines) {
    let words: string | null = line;
    for (const rule of rules) {
      const said = rule(line);
      if (said !== undefined) {
        words = said;
        break;
      }
    }
    if (words !== null) out.push(words);
  }
  return out;
}

/** How Auto read the question, in a few words, for each reason it gives (auto_mode_rules.py, AUTO_REASONS). */
const AUTO_KIND_WORDS: Record<string, string> = {
  "This carries on a Strategy answer.": "follow-up",
  "This carries on the last answer.": "follow-up",
  "This reads like a quick question.": "quick question",
  "This reads like a crash or log question.": "crash or log",
  "This reads like a question about a Deck or Steam setting.": "a Deck tip",
  "You asked for every detail.": "every detail",
  "This reads like a boss question.": "boss",
  "This reads like you are stuck.": "stuck",
  "This reads like a choice between upgrades.": "upgrade choice",
  "This reads like a level or puzzle question.": "level or puzzle",
  "This reads like you want a plan or tips.": "plan or tips",
};

/**
 * Auto's chip: "Auto · boss" instead of "Auto · Strategy", as the menu only knows Auto and Quick. The mode's old name
 * stays in the box, under the reason, for people who want it.
 */
function plainAutoChip(chip: ContextChip): ContextChip {
  const mode = /^Auto picked (\w+)$/.exec(chip.label)?.[1];
  const why = chip.body?.bullets?.[0];
  if (!mode || !why) return chip;
  const kind = AUTO_KIND_WORDS[why];
  const name = kind ? `Auto · ${kind}` : "Auto";
  return { ...chip, label: name, short_label: name, body: { ...chip.body, title: name, paths: chip.body.paths, bullets: [why, `Mode: ${mode}`] } };
}

/** A label's plain words: the model that answered, the thinking's size, and the journal chip no new answer makes. */
function plainLabel(id: string, label: string): string {
  if (id === "model") return label.replace(/^Routed /, "Model: ");
  if (id === "reasoning") return label.replace(/~(\d+) tokens$/, "~$1 word pieces");
  if (id === "journal") return label.replace(/^Inject (\d+) prior tries$/, "$1 earlier tries");
  return LABEL_WORDS[label] ?? label;
}

/**
 * The model's box says its name once: "Model: <name>" is the heading (so no grey line repeats it under one), and the
 * line under it stays only when it says something else, such as the note about a community copy.
 */
function plainModelChip(chip: ContextChip): ContextChip {
  const label = plainLabel("model", chip.label);
  const body = chip.body;
  const bullets = plainLines(body?.bullets ?? [], MODEL_RULES).filter((line) => line !== label);
  return { ...chip, label, body: body && { ...body, title: label, bullets } };
}

/** The chip as it is drawn. The saved chip is left as it is. */
export function plainChip(chip: ContextChip): ContextChip {
  if (chip.id === "auto") return plainAutoChip(chip);
  if (chip.id === "model") return plainModelChip(chip);
  const rules = BULLET_RULES[chip.id];
  const body = chip.body;
  const coverage = chip.id === "kb_coverage";
  let bullets = body?.bullets;
  if (body && coverage) bullets = coverageBullets(chip.label, body.bullets ?? []);
  else if (body && rules) bullets = plainLines(body.bullets ?? [], rules);
  return {
    ...chip,
    label: coverage ? coverageLabel(chip.label) : plainLabel(chip.id, chip.label),
    short_label: chip.id === "kb" && chip.short_label ? (SHORT_LABEL_WORDS[chip.short_label] ?? chip.short_label) : chip.short_label,
    body: body && { ...body, title: TITLE_WORDS[body.title] ?? body.title, bullets: bullets as string[] },
  };
}
