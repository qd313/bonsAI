/**
 * Title: Reading a name the way a person sees it
 *
 * Purpose: Say whether a text names a protected thing as it looks on screen, however it was typed: with marks for
 * bold, italics, struck out, code or links in or around it, with any kind of apostrophe or space, over a line break
 * inside a paragraph, or with a hyphen or an underscore between its words.
 *
 * Used for: unwrapAskedEntitySpoilerFences.ts, to keep shut a cover that names a protected thing.
 *
 * Solves: "Soul **Master**" reads as Soul Master, and a cover holding it could still be opened by itself.
 *
 * Does not: change any text, and opens nothing: it is only ever a reason to keep a cover shut. Whether the person
 * typed a name is still read letter for letter.
 *
 * How it works: the back end's py_modules/backend/spoilers/name_reading.py, step for step, and both run the cases in
 * tests/contracts/protected-name-spellings.json. Change the two together.
 */

/* Spelled out, not \s: the back end's takes a slightly different set. */
const SPACE = "\\t\\n\\x0b\\x0c\\r\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
const UNSEEN = "\\xad\\u034f\\u180e\\u200b-\\u200f\\u2060-\\u2064\\ufeff";
const APOSTROPHE = "\\u2018\\u2019\\u201b\\u02bc\\u02bb\\u02b9\\u2032\\xb4\\uff07";
const DASH = "\\u2010-\\u2013\\u2212\\ufe63\\uff0d";
const SITE_END = "\\.(?:com|org|net|io|gg|dev|wiki)(?![A-Za-z0-9])";

/* What can stand in a link's brackets. With a plain space in the address it is no link, and a person reads the words. */
const ADDRESS_PART = `(?:[^()${SPACE}]|\\([^()${SPACE}]*\\))*`;

/** Everything in a block that is not read as it is written. The order counts where two could start at one place. */
function markup(site: string): RegExp {
  const parts = [
    // where a link goes, finished or still being typed
    `\\]\\([ \\t]*(?:<[^<>\\n]*>|${ADDRESS_PART})(?:[ \\t]+(?:"[^"\\n]*"|'[^'\\n]*')[ \\t]*)?\\)|\\]\\[[^\\]\\n]*\\]`,
    `\\]\\([ \\t]*(?:<[^<>\\n]*|${ADDRESS_PART}(?:\\([^()${SPACE}]*)?)(?:[ \\t]+(?:(?:"[^"\\n]*"?|'[^'\\n]*'?)[ \\t]*)?)?$`,
    "\\]\\[[^\\]\\n]*$",
    `(?<address>(?:https?://|www\\.)[^${SPACE}<>()\\[\\]\`*]+${site})`,
    "(?<code>(?<!`)`(?!`)[^`\\n]+`(?!`))",
    "(?<entity>&(?:nbsp|ensp|emsp|thinsp|apos|rsquo|lsquo|shy|zwnj|zwj|hyphen|dash|ndash|lowbar|amp" +
      "|#[0-9]{1,7}|#[xX][0-9a-fA-F]{1,6});)",
    `(?<gone>&(?:#[xX]?[0-9A-Fa-f]{0,7}|[a-z]{0,6})$|\\\\(?=[!-/:-@\\[-\`{-~\\r\\n]|$)|!(?=\\[)|[*~\`\\[\\]${UNSEEN}]+)`,
    "(?<under>_+)",
    `(?<apostrophe>[${APOSTROPHE}])`,
    `(?<dash>[${DASH}])`,
    // One plain space between two words is read as written.
    `(?<space>(?! (?![>${SPACE}]))(?:(?:^|(?<=\\n))[ \\t]{0,3}>|[${SPACE}])+)`,
  ];
  return new RegExp(parts.join("|"), "g");
}

const MARKUP = markup("");
/* A site written without "http" can start with any letter, so only a block that holds one pays for looking. */
const MARKUP_WITH_SITES = markup(
  `|(?<![A-Za-z0-9-])[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*${SITE_END}(?:/[^${SPACE}<>()\\[\\]\`*]*)?`
);
const HAS_SITE = new RegExp(SITE_END);
const ANY_SPACE = new RegExp(`[${SPACE}]`);
const ENTITIES: Record<string, string> = {
  nbsp: " ", ensp: " ", emsp: " ", thinsp: " ", apos: "'", rsquo: "'", lsquo: "'", shy: "", zwnj: "", zwj: "",
  hyphen: "-", dash: "-", ndash: "-", lowbar: "_", amp: "&",
};
const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;

/* The one letter that grows when made small is read as a plain "i", as the back end reads it. */
const small = (text: string): string => text.replace(/\u0130/g, "i").toLowerCase();

/** True when the words inside code marks are a file name or a path, not words with a mark around them. */
function isFileName(code: string): boolean {
  if (ANY_SPACE.test(code)) return false;
  return /[/\\]|\.[A-Za-z0-9]{1,5}$/.test(code) || (code === code.toLowerCase() && /[-_]/.test(code));
}

/* The numbers 128 to 159 a web page reads as another character, in order: 146 is a curly apostrophe. */
const OLD_NUMBERS =
  "\u20ac\x81\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\x8d\u017d\x8f" +
  "\x90\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\x9d\u017e\u0178";

/** The character a number code stands for, as the back end's html.unescape reads it. */
function numbered(code: number): string {
  if (code >= 0x80 && code <= 0x9f) return OLD_NUMBERS.charAt(code - 0x80);
  if (code === 0x0d) return "\r";
  if (code === 0 || (code >= 0xd800 && code <= 0xdfff) || code > 0x10ffff) return "\ufffd";
  /* Numbers that stand for no character at all. */
  const none = (code <= 0x1f && code !== 9 && code !== 10 && code !== 12) || code === 0x7f;
  if (none || (code >= 0xfdd0 && code <= 0xfdef) || (code & 0xfffe) === 0xfffe) return "";
  return String.fromCodePoint(code);
}

/** The character an entity such as "&nbsp;" stands for, read like any other. */
function entityAsRead(entity: string): string {
  const body = entity.slice(1, -1);
  let found = ENTITIES[body];
  if (found === undefined) {
    const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    found = numbered(code);
  }
  if (ANY_SPACE.test(found)) return " ";
  if (new RegExp(`[${UNSEEN}]`).test(found)) return "";
  if (new RegExp(`[${APOSTROPHE}]`).test(found)) return "'";
  return new RegExp(`[${DASH}]`).test(found) ? "-" : small(found);
}

/** One block as it reads, in small letters. */
function readAsSeen(block: string): string {
  let read = "";
  const put = (found: string) => {
    if (!(found.startsWith(" ") && read.endsWith(" "))) read += found;
    else read += found.slice(1);
  };
  const pattern = new RegExp(HAS_SITE.test(block) ? MARKUP_WITH_SITES : MARKUP);
  let done = 0;
  for (let found = pattern.exec(block); found; found = pattern.exec(block)) {
    const start = found.index;
    const end = start + found[0].length;
    put(small(block.slice(done, start)));
    done = end;
    const kind = found.groups ?? {};
    if (kind.space !== undefined) put(" ");
    else if (kind.apostrophe !== undefined) put("'");
    else if (kind.dash !== undefined) put("-");
    else if (kind.entity !== undefined) put(entityAsRead(found[0]));
    else if (kind.under !== undefined) {
      /* Between two letters it is seen; at a word's edge it is a mark. */
      const after = /^[*~`[\]\\]*/.exec(block.slice(end))![0].length;
      if (LETTER_OR_NUMBER.test(read.slice(-1)) && LETTER_OR_NUMBER.test(block.charAt(end + after))) put("_");
    } else if (kind.address !== undefined) put(small(found[0]).replace(/[-_]/g, "\0"));
    else if (kind.code !== undefined) {
      const inner = found[0].slice(1, -1);
      put(isFileName(inner) ? small(inner).replace(/[-_]/g, "\0") : readAsSeen(inner));
    }
  }
  put(small(block.slice(done)));
  return read;
}

const QUOTE = /^[ \t]{0,3}(?:>[ \t]{0,3})+/;
/* A line that is a block by itself: a heading, a table row, a fence's own line, a rule or an underline. */
const ALONE = /^[ \t]*(?:#{1,6}(?=[ \t\r\n]|$)|\||`{3,}(?![^\n]*`)|~{3}|(?:(?:[-*_][ \t]*){3,}|=+[ \t]*|-+[ \t]*)\r?\n)/;
const ITEM = /^[ \t]*(?:[-+*]|[0-9]{1,9}[.)])[ \t]/;

/** `text` cut into the runs of lines a person reads as one. */
function blocks(text: string): string[] {
  const found: { lines: string; quoted: boolean }[] = [];
  let running = false;
  for (const line of text.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const quote = QUOTE.exec(line);
    const rest = quote ? line.slice(quote[0].length) : line;
    if (/^[ \t\r\n]*$/.test(rest)) {
      /* An empty line ends a paragraph; spaces still being typed do not. */
      if (line.endsWith("\n")) running = false;
    } else if (ALONE.test(rest)) {
      found.push({ lines: line, quoted: !!quote });
      running = false;
    } else if (!running || ITEM.test(rest) || (quote && !found[found.length - 1]!.quoted)) {
      found.push({ lines: line, quoted: !!quote });
      running = true;
    } else found[found.length - 1]!.lines += line;
  }
  return found.map((block) => block.lines);
}

const escapePattern = (word: string): string => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The pattern for `name` as a whole word or phrase, or none when nothing of it is read. */
function namePattern(name: string): RegExp | null {
  /* The space after it: the rules for something still being typed at the end of a text are not for a name. */
  const words = readAsSeen(name.trim() + " ").split(/[-_ ]+/).filter(Boolean);
  if (words.length === 0) return null;
  /* Between two words: one space, or hyphens or underscores with at most one space after. */
  return new RegExp(`(?<![a-z0-9])${words.map(escapePattern).join("(?:[-_]+ ?| )")}s?(?![a-z0-9])`);
}

/** True when a person reading `text` would read one of `names` in it. The text is read once for all of them. */
export function readsAsAName(text: string, names: readonly string[]): boolean {
  const patterns = names.map(namePattern).filter((pattern) => pattern !== null);
  if (patterns.length === 0) return false;
  return blocks(text).some((block) => {
    const read = readAsSeen(block);
    return patterns.some((pattern) => pattern.test(read));
  });
}
