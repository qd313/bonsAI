/**
 * Title: Does a cover name the thing the question asked about?
 *
 * Purpose: A cover opens by itself when it is about the thing the person asked for by name. This says whether that
 * name really stands in the cover: all its words, side by side.
 *
 * Used for: unwrapAskedEntitySpoilerFences.ts, for a finished cover and one still arriving.
 *
 * Solves: a cover about a boss nobody asked about stood open because one ordinary word of the question, such as
 * "first" in "the first troll in God of War", was also in the cover.
 *
 * Does not: find the thing in the question (the back end or extractAskedBeatEntity does), or know which names are
 * real. In doubt it says no: the cover stays shut, and one press opens it.
 *
 * How it works: an article in front and a word such as "easily" behind come off. What is left must hold at least one
 * word that is not ordinary, and all of it must stand in the cover as it was typed, with or without one more "s".
 * So "the first troll in God of War" opens nothing: the back end hands over the bare name when it knows one. No list
 * holds every ordinary word, so the cover must also write it as a name, with capitals: "the wizard" is no name, "the
 * Dung Defender" is. A capital that only starts a sentence counts when the name asked about has one too. The
 * name of the running game itself says nothing about what a cover holds.
 */

const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const setOf = (list: string): Set<string> => new Set(list.split(/\s+/));

/** Said after a name, and no part of it. */
const NOT_LAST = setOf(
  `early late fast faster quick quickly easily easy first again now here there safely solo alone properly cheaply
   reliably please better best myself then anyway`
);
const ARTICLES = setOf("the a an this that these those my your his her its their");

/** Written small inside a name. */
const SMALL_IN_NAMES = setOf("of the and in to for");

/** Words that name nothing by themselves. */
const ORDINARY = setOf(
  `the a an this that these those it its him her them me us you one ones two three four five six seven eight nine ten
   first second third fourth fifth sixth seventh eighth ninth tenth last final next previous other another same
   main real true whole every all any some many most more few
   big bigger biggest huge giant large small little tiny tall long short high low old new young good bad best worst
   better hard harder hardest easy easier tough strong stronger strongest weak fast slow quick
   red blue green black white yellow golden gold silver dark light bright
   fire ice water poison electric lightning wind earth stone rock metal iron wood flying invisible hidden secret
   spell magic casting shooting jumping moving spinning
   boss bosses miniboss fight fights fighting battle battles duel enemy enemies monster monsters creature
   creatures mob mobs beast beasts guy guys man men woman women boy girl kid people person player players hero
   heroes villain character characters friend friends king queen prince princess lord lords lady knight knights
   guard guards soldier soldiers warrior warriors master masters leader chief captain god gods father mother brother
   sister son daughter thing things something someone stuff way ways time times end ending start beginning
   middle part parts half bit phase phases stage stages wave waves round rounds level levels area areas zone zones
   room rooms place places map maps world door doors gate gates wall walls bridge tower castle city town village
   house cave dungeon temple forest mountain mountains river lake sea road path floor ceiling top bottom left right
   north south east west puzzle puzzles quest quests mission missions chapter chapters act story game games mode
   modes class classes weapon weapons sword swords bow gun guns shield armor armour item items key keys chest
   chests skill skills ability abilities power powers attack attacks move moves trick tricks health damage heal
   healing boss bosses enemy enemies fight fights money coin coins point points build builds upgrade upgrades clock record score day night
   how what where when why who which do does did can could should would get got go going make use beat kill
   defeat survive find play run walk help tip tips guide advice strategy problem error crash lag fps frame frames
   of and or no not dying death die dead in at on with without from near after before while if so because unless until
   but though against into onto than versus vs for during inside outside under over by to as is are was were be been
   i im my we our your his their he she they fast early late again now here there easily quickly please just only
   very really too also up down out off back away about around between through behind`
);

/** The words of the name in `asked`, or none when nothing in it is a name. */
function nameIn(asked: string): string[] {
  let name = words(asked);
  while (name.length > 0 && ARTICLES.has(name[0]!)) name = name.slice(1);
  while (name.length > 0 && NOT_LAST.has(name[name.length - 1]!)) name = name.slice(0, -1);
  return name.some((word) => word.length >= 3 && !ORDINARY.has(word) && !/^\p{N}+$/u.test(word)) ? name : [];
}

/** Whether `name` stands in `text` word for word and written as a name, its last word with or without one more "s". */
function standsAsName(text: string, name: string[], askedWithCapital: boolean): boolean {
  const found = [...text.matchAll(/[\p{L}\p{N}]+/gu)];
  return found.some((first, at) => {
    const here = found.slice(at, at + name.length).map((word) => word[0]);
    const same = name.every((word, i) => {
      const other = here[i]?.toLowerCase();
      return other === word || (i === name.length - 1 && other === `${word}s`);
    });
    if (!same) return false;
    const capitals = here.map((word, i) => SMALL_IN_NAMES.has(name[i]!) || !/^\p{Ll}/u.test(word));
    if (capitals.includes(false)) return false;
    const startsSentence = /(?:^|[.!?:\n])[^\p{L}\p{N}]*$/u.test(text.slice(0, first.index));
    return name.length > 1 || !startsSentence || askedWithCapital;
  });
}

/** Whether `cover` names the thing asked about. `gameName` is the game that runs, "" when none is known. */
export function coverNamesWhatWasAsked(cover: string, asked: string, gameName: string): boolean {
  const name = nameIn(asked);
  if (name.length === 0 || ` ${words(gameName).join(" ")} `.includes(` ${name.join(" ")} `)) return false;
  return standsAsName(cover, name, /\p{Lu}/u.test(asked));
}
