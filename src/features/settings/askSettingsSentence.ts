/**
 * Title: A typed sentence, cut into the parts it was said in
 *
 * Purpose: People do not say only the request. "Eyes are shot tonight. Bigger letters please." This cuts the
 * sentence where one thought ends and takes the small words (politeness, wishes, "again") off each part, so that
 * every part can be judged on its own.
 *
 * Used for: askSettingsMatch.ts.
 *
 * Solves: One whole-sentence match missed almost every real request.
 *
 * Does not: Judge a part. It knows no setting.
 *
 * How it works: `normalise()` lowers the sentence, drops apostrophes and writes out chat spelling ("u" is "you").
 * `readParts()` cuts at punctuation, "lol" and the words that start a reason ("because", "so i"). Each part keeps
 * whether it ended in "?" and whether it began "can you", and two readings of its words: `words` with every small
 * word off both ends, and `wish`, which keeps a leading "i want" for the wordings that say it. `halves()` offers the
 * cuts at "and" and "but", for a part that is nothing as a whole.
 */
export type AskPart = {
  /** The part as normalised, small words and all. */
  said: string;
  words: string;
  wish: string;
  question: boolean;
  polite: boolean;
};

const WRITTEN_OUT: Record<string, string> = {
  u: "you", ur: "your", youre: "you are", youve: "you have", pls: "please", plz: "please", thx: "thanks",
  wanna: "want to", gimme: "give me", theres: "there is", wheres: "where is", whats: "what is", im: "i am",
  ive: "i have", id: "i would",
};

function normalise(sentence: string): string {
  return sentence
    .toLowerCase()
    .replace(/[’‘`´'"“”]/g, "")
    .replace(/…/g, ".")
    .replace(/&/g, " and ")
    .replace(/[a-z]+/g, (word) => WRITTEN_OUT[word] ?? word);
}

/** Where one thought ends. The separator is kept, to know which parts ended in "?". */
const BREAK = /([.!?;,()—–]+|\s-+\s|\b(?:lol|haha|because|cos|coz|cuz|even if)\b|\bso (?:that )?(?=i ))/;

const LEADS =
  "please|hey|hi|hello|ok|okay|yo|so|um|uh|oh|and|also|then|but|yeah|yes|right|well|now|just|bonsai|mate|" +
  "from now on|always|every time|actually|can you|could you|would you|will you|can we|" +
  "(?:can|could|may) i (?:(?:just|please|always) )*(?:have|get)|i want you to|i need you to|i would like you to|" +
  "i want to|i would like to|i need to|lets";
const WISHES = "i want|i need|i would like|i would love|i would prefer|i prefer";
const TAILS =
  "please|thanks|thank you|thank you bonsai|thanks bonsai|please bonsai|cheers|bonsai|mate|for me|now|right now|" +
  "from now on|from here on|from here on out|again|always|every time|in bonsai|in the plugin|in this plugin|right|" +
  "ok|okay|yeah|too|as well|a bit|a little|for good|if you can|if possible|can you|could you|would you|will you|do you think";

const ends = (leads: string): readonly RegExp[] => [new RegExp(`^(?:${leads})(?: |$)`), new RegExp(`(?:^| )(?:${TAILS})$`)];
const KEEPING_WISHES = ends(LEADS);
const ALL_SMALL = ends(`${LEADS}|${WISHES}`);

function trim(words: string, [lead, tail]: readonly RegExp[]): string {
  for (let before = ""; before !== words; ) {
    before = words;
    words = words.replace(lead, "").replace(tail, "");
  }
  return words;
}

/** "Can you ...?" is a request with a question mark, not a doubt about whether it is wanted. */
const POLITE =
  /^(?:(?:hey|hi|ok|okay|yo|so|and|also|bonsai|please) )*(?:(?:can|could|would|will) (?:you|i (?:(?:just|please|always) )*(?:have|get))\b|(?:can|could) (?:your|the amount)\b)/;

function toPart(said: string, question: boolean): AskPart {
  return { said, words: trim(said, ALL_SMALL), wish: trim(said, KEEPING_WISHES), question, polite: POLITE.test(said) };
}

export function readParts(sentence: string): AskPart[] {
  const cut = normalise(sentence).split(BREAK);
  const parts: AskPart[] = [];
  for (let i = 0; i < cut.length; i += 2) {
    const said = cut[i].replace(/[-:]+/g, " ").replace(/\s+/g, " ").trim();
    if (said) parts.push(toPart(said, (cut[i + 1] ?? "").includes("?")));
  }
  return parts;
}

/** Every way to cut a part in two at an "and" or a "but". */
export function halves(part: AskPart): AskPart[][] {
  return Array.from(part.said.matchAll(/ (?:and|but) /g), (join) => [
    toPart(part.said.slice(0, join.index), false),
    toPart(part.said.slice(join.index + join[0].length), part.question),
  ]);
}
