/**
 * Title: Reading a game's achievements from Steam
 *
 * Purpose: Asks Steam for one game's achievements, keeps only the fields the plugin draws, orders the ones still
 * missing, and says which picture addresses may be loaded.
 *
 * Used for: achievementsStore.ts (the list and the count on the game's name) and AchievementsView.tsx (the order
 * and the pictures).
 *
 * Solves: Steam's call is not part of anything the plugin controls: it may be missing, throw, answer with a
 * failure or never answer at all, and each of those has to read as "no list", never as an error. It gives the
 * list with Steam offline too.
 *
 * Does not: Keep or cache anything, or draw anything. Steam hands over the names and words of hidden
 * achievements as well; covering them is the list's job.
 */

export type Achievement = {
  id: string;
  name: string;
  description: string;
  /** Steam hides it until it is won; the list covers it. */
  hidden: boolean;
  unlocked: boolean;
  /** How many players have it, 0 to 100. */
  share: number;
  /** How far along, when Steam counts it; null when it does not. */
  progress: { done: number; total: number } | null;
  /** The picture's address as Steam gave it, unchecked. */
  picture: string;
};

/** How long a call may stay silent before it counts as no answer. */
const ANSWER_LIMIT_MS = 10000;

type RawAchievement = {
  strID?: unknown;
  strName?: unknown;
  strDescription?: unknown;
  strImage?: unknown;
  bAchieved?: unknown;
  bHidden?: unknown;
  flAchieved?: unknown;
  flMinProgress?: unknown;
  flCurrentProgress?: unknown;
  flMaxProgress?: unknown;
};

type AchievementsApi = {
  GetMyAchievementsForApp: (appId: string) => Promise<{ result?: number; data?: { rgAchievements?: RawAchievement[] } } | undefined>;
};

/** Steam's "it worked". */
const RESULT_OK = 1;

function getAchievementsApi(): AchievementsApi | undefined {
  const apps = (globalThis as { SteamClient?: { Apps?: Partial<AchievementsApi> } }).SteamClient?.Apps;
  return typeof apps?.GetMyAchievementsForApp === "function" ? (apps as AchievementsApi) : undefined;
}

const words = (v: unknown): string => (typeof v === "string" ? v : "");
const count = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

function toAchievement(raw: RawAchievement, at: number): Achievement {
  const min = count(raw.flMinProgress);
  const max = count(raw.flMaxProgress);
  const done = Math.min(Math.max(count(raw.flCurrentProgress) - min, 0), max - min);
  return {
    id: words(raw.strID) || String(at),
    name: words(raw.strName),
    description: words(raw.strDescription),
    hidden: raw.bHidden === true,
    unlocked: raw.bAchieved === true,
    share: count(raw.flAchieved),
    progress: max > min ? { done, total: max - min } : null,
    picture: words(raw.strImage),
  };
}

/**
 * In: the game's number.
 * Out: its achievements (empty for a game without any), or null for no answer: no such call, a throw, a failure,
 *      an answer without a list, or ten seconds of silence.
 * Can go wrong: nothing is thrown.
 */
export async function readSteamAchievements(appId: string): Promise<Achievement[] | null> {
  const api = getAchievementsApi();
  if (!api) return null;
  let timer: number | undefined;
  try {
    const silence = new Promise<undefined>((give) => {
      timer = window.setTimeout(() => give(undefined), ANSWER_LIMIT_MS);
    });
    const answer = await Promise.race([api.GetMyAchievementsForApp(appId), silence]);
    const list = answer?.result === RESULT_OK ? answer.data?.rgAchievements : undefined;
    return Array.isArray(list) ? list.map(toAchievement) : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

const howFar = (a: Achievement): number => (a.progress ? a.progress.done / a.progress.total : 0);

/** The ones still missing: the started ones first, the nearest to done at the top, then the ones most players have. */
export function missingInOrder(list: readonly Achievement[]): Achievement[] {
  return list.filter((a) => !a.unlocked).sort((a, b) => howFar(b) - howFar(a) || b.share - a.share);
}

/** Steam's own hosts: its picture servers and the client's local one. */
const STEAM_HOSTS = /(^|\.)(steamstatic\.com|steamcommunity\.com)$|^steamcdn-a\.akamaihd\.net$|^steamloopback\.host$/;

/** The address when it is a secure one on Steam's own hosts, else null and the list draws a trophy. */
export function steamPictureAddress(url: string): string | null {
  try {
    const at = new URL(url);
    return at.protocol === "https:" && STEAM_HOSTS.test(at.hostname) ? url : null;
  } catch {
    return null;
  }
}
