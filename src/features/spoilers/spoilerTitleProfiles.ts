/**
 * Title: Which games get extra spoiler protection
 *
 * Purpose: When the AI's answer wraps something in a spoiler fence, the
 * screen normally hides it behind a tap-to-reveal. For some games that tap
 * is pointless — the AI's answers about, say, Deep Rock Galactic almost
 * never contain a real story spoiler, so hiding routine tips behind a tap
 * only adds friction. This file is the fixed list of which games fall into
 * each of two groups: "low narrative" games where a spoiler fence opens on
 * its own, and "protect progression" games (Baldur's Gate 3, Hades, and
 * other story-heavy titles) where it stays hidden until tapped, because
 * getting that judgment wrong the other way — showing a real story spoiler
 * by mistake — cannot be taken back. A game in neither list behaves the same
 * as "protect progression": it stays hidden until tapped.
 *
 * Used for: deciding, right before an answer is drawn on screen, whether a
 * spoiler fence in it should already be open.
 *
 * Solves: this decision needs to work for two different situations — a game
 * that is currently running, which has a Steam App ID, and a game named in
 * the question itself with no App ID to look up (an emulated game, for
 * instance) — so games are listed twice over, once by App ID and once by
 * name.
 *
 * Does not: decide anything about the AI's own answer, or about what counts
 * as a spoiler in the first place — the AI is told to wrap possible spoilers
 * as it writes, on the computer or Deck side
 * (`py_modules/backend/spoilers/spoiler_title_profiles.py`, which keeps its
 * own copy of this same list). This file only decides, after the answer
 * already has its fences, whether one of them should start open or closed.
 *
 * Gotchas:
 *   - If a game's name happens to match an entry in both lists, "protect
 *     progression" wins. That is the conservative answer on purpose: an
 *     unnecessary tap can just be tapped, but a spoiler shown by mistake
 *     cannot be un-shown.
 */

export type SpoilerTitleProfile = "low_narrative" | "protect_progression" | "unknown";

/** Keep in sync with LOW_NARRATIVE_APP_IDS in spoiler_title_profiles.py */
export const LOW_NARRATIVE_APP_IDS = new Set([
  "2321470", // Deep Rock Galactic: Survivor
  "550", // Left 4 Dead 2
  "1222670", // The Sims 4
  "782330", // DOOM Eternal — named bosses, no reveal
  "1942280", // Brotato — wave-survival, no story
  "413150", // Stardew Valley — farming and friendships, no story to give away
  "2868840", // Slay the Spire 2 — a run-based card game, its bosses are shown on the map
  "1794680", // Vampire Survivors — waves and unlocks, no story
]);

/** Keep in sync with PROTECT_PROGRESSION_APP_IDS in spoiler_title_profiles.py */
export const PROTECT_PROGRESSION_APP_IDS = new Set([
  "1086940", // Baldur's Gate 3
  "377160", // Fallout 4
  "1145360", // Hades
  "1091500", // Cyberpunk 2077
  "1547000", // GTA: San Andreas DE
  "1174180", // Red Dead Redemption 2
  "220", // Half-Life 2
  "620", // Portal 2 — puzzles spoil nothing, the late reveal does; see the Python table
  // Reasons in the Python table. GTA V has two Steam builds.
  "362890", // Black Mesa
  "367520", // Hollow Knight
  "3240220", // Grand Theft Auto V Enhanced
  "271590", // Grand Theft Auto V Legacy
  "12210", // Grand Theft Auto IV: The Complete Edition
  "22380", // Fallout: New Vegas
  "1623730", // Palworld — Tower fights gate real story progression
  "489830", // The Elder Scrolls V: Skyrim Special Edition — story-driven main quest
  "1245620", // Elden Ring — built on discovery
  "1030300", // Hollow Knight: Silksong — built on discovery, like the first game
  "292030", // The Witcher 3: Wild Hunt — a story of choices
  "1868140", // Dave the Diver — a chapter story with bosses that surprise
  "582010", // Monster Hunter: World — its late monsters are reveals
  "1313140", // Cult of the Lamb — a story that turns at the end
]);

/**
 * Same two profiles, reachable by title name, because a title recognised from the
 * question text has no AppID to look up. Keep in sync with _LOW_NARRATIVE_TITLES /
 * _PROTECT_PROGRESSION_TITLES in spoiler_title_profiles.py — tests/contracts/spoiler-title-profiles.json
 * asserts both languages against the same cases.
 */
const LOW_NARRATIVE_TITLES = [
  "state of emergency",
  "deep rock galactic",
  "left 4 dead 2",
  "the sims 4",
  // Emulated shortcuts have no AppID, so the name is the handle.
  "doom eternal",
  "doom 64",
  "super mario 64",
  "mario kart 64",
  "smash bros",
  "pikmin 2",
  // The five Mario Party emulated shortcuts. Party rounds and
  // minigames are not a discovered story, so "mario party" covers all five by substring.
  "mario party",
  // Three more emulated N64 shortcuts with no AppID, all light on plot the way their
  // shelf-mates above are.
  "donkey kong 64",
  "yoshi's story",
  "diddy kong racing",
  // Brotato is on the id list above, but with nothing running a turn has no id, so its name
  // is the only handle (tests/contracts/spoiler-title-profiles.json names every id-list game).
  "brotato",
  // With nothing running these have no number either.
  "stardew valley",
  "slay the spire",
  "vampire survivors",
];

const PROTECT_PROGRESSION_TITLES = [
  "ocarina of time",
  "ship of harkinian",
  "baldur's gate 3",
  "baldurs gate 3",
  "fallout 4",
  "hades",
  "cyberpunk 2077",
  "san andreas",
  "red dead redemption 2",
  "half-life 2",
  "half life 2",
  "portal 2",
  // "gta v" also catches Vice City, the right side to err on.
  "black mesa",
  "hollow knight",
  "grand theft auto v",
  "grand theft auto iv",
  "gta v",
  "gta iv",
  "gta 5",
  "gta 4",
  "paper mario",
  "thousand-year door",
  "new vegas",
  // GTA III - The Definitive Edition has a Steam AppID, but
  // this title-name fallback is added to match its siblings above (San Andreas, IV, V), which
  // all carry both an AppID entry and a name entry.
  "grand theft auto iii",
  "gta iii",
  // The maintainer's own copy runs from a non-Steam shortcut named "Palworld" with no real
  // Steam AppID, so the name is the only handle.
  "palworld",
  // Skyrim has a Steam AppID too; the name matches its story-driven siblings.
  "skyrim",
  // Silksong in full too, as in the Python table: the longest name wins there.
  "elden ring",
  "hollow knight: silksong",
  "hollow knight silksong",
  "silksong",
  "the witcher 3",
  "witcher 3",
  "dave the diver",
  "monster hunter: world",
  "monster hunter world",
  "cult of the lamb",
  "grand theft auto vi",
  "gta vi",
  "gta 6",
];

function normalizeTitle(name: string): string {
  return (name || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function resolveTitleSpoilerProfile(
  appId?: string | null,
  appName?: string
): SpoilerTitleProfile {
  const aid = String(appId || "").trim();
  if (aid && LOW_NARRATIVE_APP_IDS.has(aid)) return "low_narrative";
  if (aid && PROTECT_PROGRESSION_APP_IDS.has(aid)) return "protect_progression";
  const title = normalizeTitle(appName || "");
  if (!title) return "unknown";
  // Protect first: when a name matches both tables the conservative answer wins, because
  // over-fencing annoys and under-fencing cannot be taken back.
  if (PROTECT_PROGRESSION_TITLES.some((known) => title.includes(known))) {
    return "protect_progression";
  }
  if (LOW_NARRATIVE_TITLES.some((known) => title.includes(known))) return "low_narrative";
  return "unknown";
}

/**
 * The one game the notes attached to a turn belong to, as the library spells it ("" when there are none, a
 * note names no game, or the notes name two different games). With nothing running a turn has no game id or
 * name on the screen, but the back end has already worked out the game to pick its notes from, and each note
 * carries that game's title -- the one place the screen can read it. Two games means the
 * question was about both, so nothing is claimed.
 */
export function gameNameFromAttachedNotes(notes: readonly { game_title?: string | null }[] | null | undefined): string {
  const titles = new Map<string, string>();
  for (const n of notes ?? []) {
    const title = (n.game_title ?? "").trim();
    if (title) titles.set(normalizeTitle(title), title);
  }
  return titles.size === 1 ? [...titles.values()][0]! : "";
}

/**
 * True when the question text itself names a story game from the protect table. Whole-word match
 * on the same names the title fallback uses ("hades" fires on "beat hades", not on "shades").
 * Mirror of `question_names_protected_title` in spoiler_title_profiles.py.
 */
export function questionNamesProtectedTitle(question?: string | null): boolean {
  const text = normalizeTitle(question || "");
  if (!text) return false;
  const isWordChar = (ch: string | undefined) => ch !== undefined && /[a-z0-9]/.test(ch);
  return PROTECT_PROGRESSION_TITLES.some((known) => {
    let at = text.indexOf(known);
    while (at !== -1) {
      if (!isWordChar(text[at - 1]) && !isWordChar(text[at + known.length])) return true;
      at = text.indexOf(known, at + 1);
    }
    return false;
  });
}

/**
 * The profile one turn is judged by: the game's own, unless a no-story game is running and the
 * question itself names a story game. Only ever moves toward more caution.
 */
export function resolveTurnTitleSpoilerProfile(
  appId?: string | null,
  appName?: string,
  question?: string | null
): SpoilerTitleProfile {
  const profile = resolveTitleSpoilerProfile(appId, appName);
  if (profile === "low_narrative" && questionNamesProtectedTitle(question)) {
    return "protect_progression";
  }
  return profile;
}

/** Whether this turn's own profile is "no story", the question's named game taken into account. */
export function turnProfileIsLowNarrative(
  appId?: string | null,
  appName?: string,
  question?: string | null
): boolean {
  return resolveTurnTitleSpoilerProfile(appId, appName, question) === "low_narrative";
}
