/**
 * Title: A stand-in for Steam's achievements answer
 *
 * Purpose: Builds answers shaped like the one Steam gave on the Deck for Hollow Knight: 63 entries, 61 of them
 * missing, 24 of those hidden (with their names and words), 58 with a picture address, every one with a share of
 * players and none with a progress number. It also puts the call on `SteamClient.Apps`, where the plugin looks.
 *
 * Used for: The achievements tests.
 *
 * Solves: One copy of the stand-in, so the reader, the store and the list are tested against the same answer.
 *
 * Does not: Run any test, or talk to Steam.
 */
import { vi } from "vitest";

export type SteamEntry = {
  strID: string;
  strName: string;
  strDescription: string;
  strImage: string;
  bAchieved: boolean;
  bHidden: boolean;
  flAchieved: number;
  flMinProgress: number;
  flCurrentProgress: number;
  flMaxProgress: number;
  rtUnlocked: number;
};

export const PICTURE = "https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/367520/";

export function entry(over: Partial<SteamEntry> & { strName: string }): SteamEntry {
  return {
    strID: `ID_${over.strName}`,
    strDescription: `What ${over.strName} asks for`,
    strImage: `${PICTURE}${encodeURIComponent(over.strName)}.jpg`,
    bAchieved: false,
    bHidden: false,
    flAchieved: 50,
    flMinProgress: 0,
    flCurrentProgress: 0,
    flMaxProgress: 0,
    rtUnlocked: 0,
    ...over,
  };
}

const two = (n: number) => String(n).padStart(2, "0");

/** 63 entries: 37 open and missing, 24 hidden and missing (all named), 2 won. Shares fall with the number. */
export function hollowKnightAnswer(): SteamEntry[] {
  const open = Array.from({ length: 37 }, (_, i) => entry({ strName: `Open ${two(i + 1)}`, flAchieved: 90 - i }));
  const hidden = Array.from({ length: 24 }, (_, i) =>
    entry({ strName: `Secret ${two(i + 1)}`, strDescription: `Hidden words ${two(i + 1)}`, bHidden: true, flAchieved: 30 - i }),
  );
  const won = [entry({ strName: "Won A", bAchieved: true }), entry({ strName: "Won B", bAchieved: true })];
  const all = [...won, ...hidden, ...open];
  all.slice(all.length - 5).forEach((a) => (a.strImage = ""));
  return all;
}

/** Puts `GetMyAchievementsForApp` on the stand-in Steam; `answer` is the list, or what the call should do instead. */
export function stubSteamAchievements(answer: SteamEntry[] | (() => Promise<unknown>)) {
  const call = vi.fn((_appId: string) =>
    typeof answer === "function" ? answer() : Promise.resolve({ result: 1, data: { rgAchievements: answer } }),
  );
  (globalThis.SteamClient as unknown as { Apps?: unknown }).Apps = { GetMyAchievementsForApp: call };
  return call;
}

export function removeSteamAchievements(): void {
  delete (globalThis.SteamClient as unknown as { Apps?: unknown }).Apps;
}
