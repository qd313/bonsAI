/**
 * Title: Settings' two new sections, Permissions and About, with the switch turned on (plan 117, lane G3)
 * Purpose: Permissions and About are moving inside Settings. Until they are filled they are hidden behind one
 *          switch (sections/permissionsAndAboutSwitch.ts). This file turns it on and pins the Deck check: both
 *          lines stand where board 22 draws them, show its summaries, open and close on A, and the D-pad meets
 *          them going Down and Up, with Steam's scroll, both while they are empty and with rows inside.
 * Used for: SettingsTab.tsx, settingsTabFolds.ts, useSettingsTabFocus.ts.
 * Does not: Cover the switch off (the Settings tab's other tests are that) or the panel without the browser's
 *           focus (SettingsTab.newSections.lostFocus.test.tsx).
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* The rows the two sections will hold, stood in: a first and a last control, wired as a filled section must be. */
const standIn = vi.hoisted(() => ({ rows: false }));

vi.mock("./sections/permissionsAndAboutSwitch", () => ({ PERMISSIONS_AND_ABOUT_IN_SETTINGS: true }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing({ toggleField: true }),
);
vi.mock("./sections/PermissionsSection", async (importOriginal) => {
  const real = await importOriginal<typeof import("./sections/PermissionsSection")>();
  const { Button, Focusable } = await import("@decky/ui");
  const PermissionsSection: typeof real.PermissionsSection = (p) =>
    standIn.rows ? (
      <>
        <Focusable {...({ onMoveUp: p.onMoveUpFromFirst } as object)}>
          <Button>Permissions first row</Button>
        </Focusable>
        <Focusable {...({ onMoveDown: p.onMoveDownFromLast } as object)}>
          <Button>Permissions last row</Button>
        </Focusable>
      </>
    ) : (
      <real.PermissionsSection {...p} />
    );
  return { ...real, PermissionsSection };
});
vi.mock("./sections/AboutSection", async (importOriginal) => {
  const real = await importOriginal<typeof import("./sections/AboutSection")>();
  const { Button, Focusable } = await import("@decky/ui");
  const AboutSection: typeof real.AboutSection = (p) =>
    standIn.rows ? (
      <>
        <Focusable {...({ onMoveUp: p.onMoveUpFromFirst } as object)}>
          <Button>About first row</Button>
        </Focusable>
        <Focusable {...({ onMoveDown: p.onMoveDownFromLast } as object)}>
          <Button>About last row</Button>
        </Focusable>
      </>
    ) : (
      <real.AboutSection {...p} />
    );
  return { ...real, AboutSection };
});

import { SettingsTab, type SettingsTabProps } from "./SettingsTab";
import { settingsProps } from "../../test-harness/ringTestProps";
import { closeAllSettingsSections, openAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { SETTINGS_FOLD_TAB, SETTINGS_SECTIONS } from "./settingsTabFolds";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { stripHeightFor } from "../folded-tabs/foldedTabs";
import { walkFoldedTab, type FoldedLanding } from "../../test-harness/foldedTabWalk";
import type { BonsaiCapabilities } from "./bonsaiSettingsSchema";
import { PLUGIN_VERSION } from "../../pluginVersion";

const DECK_PANE = 430;
const TAIL = 120;

const capabilities = (on: Partial<BonsaiCapabilities> = {}): BonsaiCapabilities => ({
  filesystem_write: false,
  media_library_access: false,
  steam_logs_read: false,
  microphone_access: false,
  internet_downloads: false,
  ...on,
});

function props(o: { caps?: BonsaiCapabilities; kidsLock?: boolean } = {}): SettingsTabProps {
  return {
    ...settingsProps(),
    showDeveloperTab: true,
    aiCharacterEnabled: true,
    microphoneAccessEnabled: true,
    movedSections: {
      permissions: {
        capabilities: o.caps ?? capabilities(),
        setCapabilities: () => {},
        permissionJumpReturnTab: null,
        onReturnFromPermissionJump: () => {},
        kidsLockActive: o.kidsLock ?? false,
      },
      about: {
        replyLanguage: "follow_system",
        onReplyLanguageChange: () => {},
        onReplyLanguageMenuOpened: () => {},
        effectiveLang: "en",
        steamClientLanguageLabel: "English",
        t: (key) => key,
      },
    },
  };
}

const lines = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".bonsai-fold-line"));
const lineOf = (c: HTMLElement, id: string) => c.querySelector<HTMLElement>(`[data-bonsai-fold-line="${id}"]`)!;
const summaryOf = (c: HTMLElement, id: string) => lineOf(c, id)?.querySelector(".bonsai-fold-line__summary")?.textContent;
/** Each landing's name, a section line's cut back to its title. */
const names = (landings: FoldedLanding[]) => landings.map((l) => l.name.replace(/ section(:.*)?$/, ""));
/** Stops, not names: a section and its one switch can share a name. */
const stopsSeenTwice = (landings: FoldedLanding[]) => landings.length - new Set(landings.map((l) => l.stop)).size;
const walk = () =>
  walkFoldedTab({
    tabId: SETTINGS_FOLD_TAB,
    tab: <SettingsTab {...props()} />,
    viewport: DECK_PANE,
    steam: "centerIfHidden",
    stripHeight: stripHeightFor,
    tail: TAIL,
  });

beforeEach(() => {
  standIn.rows = false;
  resetNavFocusRegistry();
});
afterEach(() => cleanup());

describe("Settings with the switch on: the two new lines", () => {
  const ORDER = ["screenshot", "textsize", "remember", "spoilers", "chips", "voiceinput", "character", "permissions", "data", "about"];

  it("stand where board 22 draws them: Permissions before the reset section, About last", () => {
    closeAllSettingsSections();
    const { container } = render(<SettingsTab {...props()} />);
    expect(lines(container).map((l) => l.dataset.bonsaiFoldLine)).toEqual(ORDER);
    expect(SETTINGS_SECTIONS.map((s) => s.id)).toEqual(ORDER);
    const nameOfLine = (id: string) => lineOf(container, id).querySelector(".bonsai-fold-line__name")?.textContent;
    expect(nameOfLine("permissions")).toBe("Permissions");
    expect(nameOfLine("about")).toBe("About");
  });

  it("show board 22's summaries: how many of the four switches are on, and the version", () => {
    closeAllSettingsSections();
    const two = capabilities({ media_library_access: true, steam_logs_read: true, internet_downloads: true });
    const view = render(<SettingsTab {...props({ caps: two })} />);
    expect(summaryOf(view.container, "permissions")).toBe("2 of 4 on");
    expect(summaryOf(view.container, "about")).toBe(`Version ${PLUGIN_VERSION}`);
    /* The first switch is two settings; with only one of them on it shows off, and counts as off. */
    view.rerender(<SettingsTab {...props({ caps: capabilities({ media_library_access: true, filesystem_write: true }) })} />);
    expect(summaryOf(view.container, "permissions")).toBe("1 of 4 on");
    /* The Kids lock shows every switch off. */
    view.rerender(<SettingsTab {...props({ caps: two, kidsLock: true })} />);
    expect(summaryOf(view.container, "permissions")).toBe("0 of 4 on");
  });

  it.each(["permissions", "about"])("A opens the %s section and closes it again, the others untouched", (id) => {
    closeAllSettingsSections();
    const { container } = render(<SettingsTab {...props()} />);
    fireEvent.click(lineOf(container, id));
    expect(lines(container).filter((l) => l.dataset.open === "true").map((l) => l.dataset.bonsaiFoldLine)).toEqual([id]);
    fireEvent.click(lineOf(container, id));
    expect(lines(container).every((l) => l.dataset.open === "false")).toBe(true);
  });
});

describe("Settings with the switch on: the D-pad meets both sections", () => {
  it("closed: Down walks every line once, then the Open all button; Up walks every line back", () => {
    closeAllSettingsSections();
    const w = walk();
    const titles = SETTINGS_SECTIONS.map((s) => s.title);
    const down = [w.enter(), ...w.walk("down")];
    expect(names(down)).toEqual([...titles, "Open all sections"]);
    expect(names(w.walk("up"))).toEqual([...titles].reverse());
    w.unmount();
  });

  it("open and still empty: each line leads on to the next stop, and Up from the button lands on About", () => {
    openAllSettingsSections();
    const w = walk();
    const downLandings = [w.enter(), ...w.walk("down")];
    const down = names(downLandings);
    expect(down[down.indexOf("Permissions") + 1]).toBe("Data");
    expect(down.slice(-2)).toEqual(["About", "Close all sections"]);
    const upLandings = w.walk("up");
    const up = names(upLandings);
    expect(up[0]).toBe("About");
    expect(stopsSeenTwice(upLandings)).toBe(0);
    w.unmount();
  });

  it("open with rows: Down goes line, first row, last row, next line; Up comes back the same way", () => {
    standIn.rows = true;
    openAllSettingsSections();
    const w = walk();
    const downLandings = [w.enter(), ...w.walk("down")];
    const down = names(downLandings);
    const at = down.indexOf("Permissions");
    expect(down.slice(at, at + 4)).toEqual(["Permissions", "Permissions first row", "Permissions last row", "Data"]);
    expect(down.slice(-4)).toEqual(["About", "About first row", "About last row", "Close all sections"]);
    expect(stopsSeenTwice(downLandings)).toBe(0);
    const upLandings = w.walk("up");
    const up = names(upLandings);
    expect(up.slice(0, 3)).toEqual(["About last row", "About first row", "About"]);
    const back = up.indexOf("Permissions last row");
    expect(up.slice(back - 1, back + 3)).toEqual(["Data", "Permissions last row", "Permissions first row", "Permissions"]);
    expect(stopsSeenTwice(upLandings)).toBe(0);
    w.unmount();
  });

  it("the button's own Down still holds with About open (the last section)", () => {
    openAllSettingsSections();
    const w = walk();
    w.enter();
    w.walk("down");
    let moved: FoldedLanding | null = null;
    act(() => {
      moved = w.press("down");
    });
    expect(moved).toBeNull();
    w.unmount();
  });
});
