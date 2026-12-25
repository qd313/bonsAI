/**
 * Title: Reading Steam's achievements
 * Purpose: The call gets the running game's number and gives the fields the list draws; a Steam that has no such
 *          call, throws, answers with a failure or stays silent gives "no answer" and never an error; nearly
 *          finished achievements come first, then the ones most players have where Steam says that of every one,
 *          else Steam's own order; a picture is shown only from Steam's own addresses.
 * Used for: steamAchievements.ts.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { entry, hollowKnightAnswer, removeSteamAchievements, stubSteamAchievements } from "./achievementsTestKit";
import { missingInOrder, readSteamAchievements, steamPictureAddress } from "./steamAchievements";

afterEach(() => {
  removeSteamAchievements();
  vi.useRealTimers();
});

describe("readSteamAchievements", () => {
  it("asks Steam for that game and hands back the fields", async () => {
    const call = stubSteamAchievements([
      entry({ strName: "Grubfriend", bHidden: true, flAchieved: 12.4, flCurrentProgress: 19, flMaxProgress: 23 }),
    ]);
    const list = await readSteamAchievements("367520");
    expect(call).toHaveBeenCalledWith("367520");
    expect(list).toEqual([
      expect.objectContaining({
        id: "ID_Grubfriend",
        name: "Grubfriend",
        description: "What Grubfriend asks for",
        hidden: true,
        unlocked: false,
        share: 12.4,
        progress: { done: 19, total: 23 },
      }),
    ]);
  });

  it("reads the shape Steam gave on the Deck", async () => {
    stubSteamAchievements(hollowKnightAnswer());
    const list = (await readSteamAchievements("367520"))!;
    expect(list).toHaveLength(63);
    expect(list.filter((a) => !a.unlocked)).toHaveLength(61);
    expect(list.filter((a) => !a.unlocked && a.hidden)).toHaveLength(24);
    expect(list.every((a) => a.progress === null)).toBe(true);
  });

  it.each([
    ["has no such call", null],
    ["throws", () => { throw new Error("no"); }],
    ["rejects", () => Promise.reject(new Error("no"))],
    ["answers with a failure", () => Promise.resolve({ result: 2, data: { rgAchievements: [] } })],
    ["answers with nothing", () => Promise.resolve(undefined)],
    ["answers without a list", () => Promise.resolve({ result: 1, data: {} })],
  ] as const)("gives no answer, not an error, when Steam %s", async (_name, answer) => {
    if (answer) stubSteamAchievements(answer as () => Promise<unknown>);
    await expect(readSteamAchievements("367520")).resolves.toBeNull();
  });

  it("gives up after ten seconds of silence", async () => {
    vi.useFakeTimers();
    stubSteamAchievements(() => new Promise(() => {}));
    let got: unknown = "waiting";
    void readSteamAchievements("367520").then((r) => (got = r));
    await vi.advanceTimersByTimeAsync(9999);
    expect(got).toBe("waiting");
    await vi.advanceTimersByTimeAsync(1);
    expect(got).toBeNull();
  });
});

describe("missingInOrder", () => {
  it("leaves out the won ones, puts the started ones first by how far they are, then the share of players", async () => {
    stubSteamAchievements([
      entry({ strName: "Common", flAchieved: 71 }),
      entry({ strName: "Won", bAchieved: true, flAchieved: 99 }),
      entry({ strName: "Half", flAchieved: 1, flCurrentProgress: 5, flMaxProgress: 10 }),
      entry({ strName: "Nearly", flAchieved: 2, flCurrentProgress: 19, flMaxProgress: 23 }),
      entry({ strName: "Rare", flAchieved: 3 }),
      entry({ strName: "Not started", flAchieved: 60, flMaxProgress: 10 }),
    ]);
    const list = (await readSteamAchievements("1"))!;
    expect(missingInOrder(list).map((a) => a.name)).toEqual(["Nearly", "Half", "Common", "Not started", "Rare"]);
  });

  /* Steam often has no share of players to give (13 of 40 games on the Deck, 39 of 40 after a Steam restart). */
  it.each([
    ["no share at all", 0],
    ["a share for only some", 80],
  ])("keeps Steam's own order, after the started ones, with %s", async (_name, last) => {
    stubSteamAchievements([
      entry({ strName: "First", flAchieved: 0 }),
      entry({ strName: "Second", flAchieved: 0 }),
      entry({ strName: "Half", flAchieved: 0, flCurrentProgress: 5, flMaxProgress: 10 }),
      entry({ strName: "Third", flAchieved: last }),
      entry({ strName: "Nearly", flAchieved: 0, flCurrentProgress: 9, flMaxProgress: 10 }),
    ]);
    const list = (await readSteamAchievements("1"))!;
    expect(missingInOrder(list).map((a) => a.name)).toEqual(["Nearly", "Half", "First", "Second", "Third"]);
  });

  it("is not stopped from sorting by a won one without a share", async () => {
    stubSteamAchievements([
      entry({ strName: "Rare", flAchieved: 3 }),
      entry({ strName: "Won", bAchieved: true, flAchieved: 0 }),
      entry({ strName: "Common", flAchieved: 71 }),
    ]);
    const list = (await readSteamAchievements("1"))!;
    expect(missingInOrder(list).map((a) => a.name)).toEqual(["Common", "Rare"]);
  });
});

describe("steamPictureAddress", () => {
  it.each([
    "https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/367520/a.jpg",
    "https://shared.steamstatic.com/a.jpg",
    "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/367520/a.jpg",
    "https://steamcommunity.com/a.jpg",
    "https://steamloopback.host/assets/367520/a.jpg",
  ])("takes %s", (url) => expect(steamPictureAddress(url)).toBe(url));

  it.each(["", "http://cdn.steamstatic.com/a.jpg", "https://example.com/a.jpg", "https://steamstatic.com.example.com/a.jpg", "https://evilsteamstatic.com/a.jpg", "data:image/png;base64,AAAA", "nonsense"])(
    "refuses %s",
    (url) => expect(steamPictureAddress(url)).toBeNull(),
  );
});
