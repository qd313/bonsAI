/**
 * Title: Every link to a permission, there and back
 * Purpose: The Deck check TABS-JUMP at its own level. A on each "turn this on"
 *          link in the plugin ends on Settings with the Permissions section open and Steam's ring on the right switch,
 *          and B ends back at the link, also when the link was in Settings itself. The real shell, the real Settings and
 *          Developer tabs and the real links, with the page's focus present and lost; Steam's mark comes a moment after
 *          a transfer, as on the Deck. The microphone message, the screenshot list and the save box show their links under
 *          the Kids lock only (otherwise a card asks there), so those are followed with the lock on. The microphone
 *          message is the real main screen's, so what takes it away on the way out is in the walk. Voice input's two links
 *          are followed with "Open sections as you walk" on too: the walk shuts their section while the ring is on the
 *          switch, so B comes back to a link drawn anew.
 * Used for: usePermissionJump.ts, permissionLinks.ts, bonsaiSettingJump.ts, useSearchShortcut.ts (B).
 * Does not: Draw the whole main screen for the other links there: they are drawn by themselves beside a question box
 *           and the chat's name.
 *           Does not model the pane's scroll (bonsaiSettingJump.inView.test.tsx does).
 */
import React, { useEffect, useRef } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({ opened: null as React.ReactElement | null, close: vi.fn() }));
/** Every control the jump kept in view, in order. */
const kept = vi.hoisted(() => [] as HTMLElement[]);
vi.mock("../../shared/dpad/useTabBodyFocusScroll", async (importOriginal) => {
  const real = await importOriginal<typeof import("../../shared/dpad/useTabBodyFocusScroll")>();
  return { ...real, keepTabBodyStopInView: (el: HTMLElement, since: number) => (kept.push(el), real.keepTabBodyStopInView(el, since)) };
});

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const Focusable = withPanelNav(stubs.Focusable);
  /* Steam's switch row: a stop of its own; a click is A, which hands the switch the flipped value. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked, onChange, description: _d, disabled: _x, ...rest } = p;
    const press = () => (onChange as (v: boolean) => void)(!checked);
    return <Focusable {...rest} focusable tabIndex={0} aria-label={stubs.wordsOf(label)} onClick={press} data-decky-ui="ToggleField" />;
  };
  const showModal = (el: React.ReactElement) => {
    box.opened = el;
    return { Close: box.close };
  };
  return { ...stubs, Focusable, ToggleField, showModal, Button: withPanelNav(stubs.Button), ButtonItem: withPanelNav(stubs.ButtonItem) };
});

import { Button, Focusable } from "@decky/ui";
import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { developerProps, settingsProps } from "../../test-harness/ringTestProps";
import { resetNavFocusRegistry, registerNavFocus, unregisterNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { rememberModalReturnFocus, resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { DeveloperTab } from "../developer/DeveloperTab";
import { resetAutoFoldForTests } from "../folded-tabs/autoFold";
import { isSectionOpen, openSection, resetFoldedTabsForTests } from "../folded-tabs/foldedTabsStore";
import { publishOpenSectionsAsYouWalk, resetOpenSectionsAsYouWalkForTests } from "../settings/openSectionsAsYouWalkSignal";
import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { MainTabScreenshotBrowser } from "../media/MainTabScreenshotBrowser";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { useBonsaiPluginShell } from "../plugin-shell/useBonsaiPluginShell";
import { resetBonsaiSettingJump, startBonsaiSettingJump } from "../search-tab/bonsaiSettingJump";
import { BONSAI_SETTINGS_INDEX } from "../search-tab/bonsaiSettingsIndex";
import { clearBonsaiSettingRowNavs } from "../search-tab/bonsaiSettingRowNav";
import { registerSearchTabSwitch, resetSearchJump } from "../search-tab/searchJumpStore";
import { useSearchShortcut } from "../search-tab/useSearchShortcut";
import type { BonsaiCapabilities } from "../settings/bonsaiSettingsSchema";
import { SettingsTab } from "../settings/SettingsTab";
import { publishScreenshotNotice, resetScreenshotNoticeForTests } from "../settings/screenshotNoticeSignal";
import { settingsSectionIds } from "../settings/settingsTabFolds";
import { useDesktopNoteSaveModal } from "../user-notes/useDesktopNoteSaveModal";
import { PermissionDenyAction, type PermissionDenyActionProps } from "./PermissionDenyAction";
import { setPermissionBridge } from "./savePermission";
import { usePermissionJump } from "./usePermissionJump";

const OFF: BonsaiCapabilities = {
  filesystem_write: false,
  media_library_access: false,
  steam_logs_read: false,
  microphone_access: false,
  internet_downloads: false,
};

type Shell = ReturnType<typeof useBonsaiPluginShell>;
let page: PanelPage;
let shell: Shell;
let openSaveBox: () => void;

/** A stop with a registered node, as the question box and the chat's name have on the main screen. */
function NamedStop({ id, name }: { id: "unified-input" | "chat-name"; name: string }): React.ReactElement {
  const navRef = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    registerNavFocus(id, navRef);
    return () => unregisterNavFocus(id, navRef);
  }, [id]);
  return (
    <Focusable {...({ navRef } as object)}>
      <Button>{name}</Button>
    </Focusable>
  );
}

/** Which of the main screen's links is showing. */
type MainLink = "mic" | "screenshots" | "askbar" | "none";

/** The plugin in miniature: the real shell, jump and B listener, and one tab at a time. */
function Plugin({ mainLink, noteOff, inBody }: { mainLink: MainLink; noteOff?: boolean; inBody?: boolean }): React.ReactElement {
  shell = useBonsaiPluginShell({ getSessionSnapshot: () => ({ unifiedInput: "", lastExchange: null }) as never });
  const { currentTab, selectTab, characterPickerReturnTabRef: returnTabRef } = shell;
  const [capabilities, setCapabilities] = React.useState(OFF);
  useEffect(() => registerSearchTabSwitch(selectTab), [selectTab]);
  useSearchShortcut(currentTab);
  /* The press of the microphone with it off, which the plugin's root remembers across tabs. */
  const [micAsked, setMicAsked] = React.useState(true);
  const [mainCalls] = React.useState(newMainTabCalls);
  const jumpToPermission = usePermissionJump({ currentTab, returnTabRef });
  openSaveBox = useDesktopNoteSaveModal({
    filesystemWrite: capabilities.filesystem_write,
    lastExchange: null,
    jumpToPermission,
    currentTab,
    finalizeShowModalAndRestoreActiveTab: shell.finalizeShowModalAndRestoreActiveTab,
    returnTabRef,
  });
  useEffect(() => {
    if (noteOff) publishScreenshotNotice(false, false, () => {});
  }, [noteOff]);
  if (currentTab === "settings") {
    /* The tab body hears the ring's landings, which is what "Open sections as you walk" works from. */
    const Body = inBody ? TabBodyFocusRoot : React.Fragment;
    return (
      <Body {...((inBody ? { id: "settings" } : {}) as { id: "settings" })}>
      <SettingsTab
        {...settingsProps()}
        microphoneAccessEnabled={capabilities.microphone_access}
        onJumpToPermission={jumpToPermission}
        movedSections={{
          permissions: { capabilities, setCapabilities, kidsLockActive: false },
          about: settingsProps().movedSections.about,
        }}
      />
      </Body>
    );
  }
  if (currentTab === "developer") return <DeveloperTab {...developerProps()} onJumpToPermission={jumpToPermission} />;
  if (currentTab === "search") return <Button>Search</Button>;
  if (mainLink === "mic") {
    return (
      <MainTabHarness
        calls={mainCalls}
        overrides={{
          micPermissionDenied: micAsked,
          onDismissMicPermissionDeny: () => setMicAsked(false),
          onMicInput: () => {},
          onNavigateToPermissions: jumpToPermission,
          unifiedInputHostRef: { current: null },
        }}
      />
    );
  }
  return (
    <>
      <NamedStop id="chat-name" name="The chat's name" />
      <NamedStop id="unified-input" name="The question box" />
      {mainLink === "askbar" ? <PermissionDenyAction capability="media_library_access" message="No." onJump={jumpToPermission} /> : null}
      {mainLink === "screenshots" ? (
        <MainTabScreenshotBrowser
          fullBleedRowStyle={{}}
          presetButtonSurface={{}}
          screenshotBrowserHostRef={{ current: null }}
          onCloseScreenshotBrowser={() => {}}
          loadRecentScreenshots={async () => {}}
          mediaError=""
          mediaLibraryEnabled={false}
          recentScreenshots={[]}
          isLoadingRecentScreenshots={false}
          onSelectRecentScreenshot={() => {}}
          setUnifiedInput={() => {}}
          onNavigateToPermissions={jumpToPermission}
        />
      ) : null}
    </>
  );
}

const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const nameOf = (el: HTMLElement | null) => (el ? (el.getAttribute("aria-label") ?? el.textContent ?? "").trim() : "nothing");
const sectionOf = (el: HTMLElement | null) => el?.closest("[data-bonsai-fold-section]")?.getAttribute("data-bonsai-fold-section") ?? null;
const buttons = () => Array.from(page.host.querySelectorAll<HTMLElement>('button, [data-decky-ui="ToggleField"]'));
const find = (name: string) => buttons().find((b) => nameOf(b) === name)!;
const ids = settingsSectionIds();
const openNow = () => ids.filter((id) => isSectionOpen("settings", ids, id));

/** The ring onto the control called `name`, then A. */
async function pressA(name: string): Promise<void> {
  /* The press comes after the ring's arrival has been heard, as a thumb's does. */
  await act(async () => page.steamMove(find(name)));
  await act(async () => void fireEvent.click(find(name)));
}
async function pressB(): Promise<CustomEvent> {
  const evt = new CustomEvent("vgp_onbuttondown", { detail: { button: 2 }, bubbles: true, cancelable: true });
  await act(async () => void page.doc.body.dispatchEvent(evt));
  return evt;
}
async function start(tab: string, section: string | null, o: { mainLink?: MainLink; noteOff?: boolean; inBody?: boolean } = {}): Promise<void> {
  render(<Plugin mainLink={o.mainLink ?? "none"} noteOff={o.noteOff} inBody={o.inBody} />, { container: page.host });
  if (tab !== "main") act(() => shell.selectTab(tab));
  if (section) act(() => openSection(tab, [], section));
  await wait(1000);
}
function expectOnSwitch(name: string): void {
  expect(nameOf(page.ring())).toBe(name);
  expect(sectionOf(page.ring())).toBe("permissions");
  expect(page.active(), "the page's focus is with the ring").toBe(page.ring());
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  box.opened = null;
  kept.length = 0;
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
  resetModalReturnFocusRegistry();
  resetSearchJump();
  resetBonsaiSettingJump();
  resetScreenshotNoticeForTests();
  clearBonsaiSettingRowNavs();
  resetAutoFoldForTests();
  resetOpenSectionsAsYouWalkForTests();
  page = mountPanelPage();
});
afterEach(() => {
  setPermissionBridge(null);
  resetBonsaiSettingJump();
  cleanup();
  page.remove();
  document.body.innerHTML = "";
  vi.useRealTimers();
});

const underKidsLock = () =>
  setPermissionBridge({
    enabled: false,
    kidsLockActive: true,
    capabilities: OFF,
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });

/** Each link: where it is, what is pressed, the switch it is about, and where B ends. */
const LINKS: Array<{ link: string; tab: string; section: string | null; mainLink?: MainLink; noteOff?: boolean; kids?: boolean; press: string; row: string; back: string }> = [
  { link: "the microphone message under the question box", tab: "main", section: null, mainLink: "mic", kids: true, press: "Open Permissions", row: "Microphone", back: "Open Permissions" },
  { link: "the screenshot picker's message", tab: "main", section: null, mainLink: "screenshots", kids: true, press: "Open Permissions", row: "Screenshots and game logs", back: "Back" },
  { link: "the message under the question box about a screenshot", tab: "main", section: null, mainLink: "askbar", press: "Open Permissions", row: "Screenshots and game logs", back: "The question box" },
  { link: "Voice input's Open Permissions", tab: "settings", section: "voiceinput", press: "Open Permissions", row: "Microphone", back: "Open Permissions" },
  { link: "Voice input's install button", tab: "settings", section: "voiceinput", press: "Reinstall voice engine", row: "Microphone", back: "Reinstall voice engine" },
  { link: "the greyed screenshot notice switch", tab: "settings", section: "screenshot", noteOff: true, press: "Offer to ask about new screenshots", row: "Screenshots and game logs", back: "Offer to ask about new screenshots" },
  { link: "the Developer tab's Open Permissions", tab: "developer", section: "logging", press: "Open Permissions", row: "Save files to Desktop", back: "Open Permissions" },
];

describe.each([
  ["the page has its focus", true],
  ["the page has lost its focus", false],
])("%s", (_name, focused) => {
  it.each(LINKS)("$link: the ring on its switch, and B back", async (l) => {
    if (l.kids) underKidsLock();
    await start(l.tab, l.section, l);
    if (!focused) page.setFocused(false);
    await pressA(l.press);
    await wait(1000);
    expect(shell.currentTab).toBe("settings");
    expectOnSwitch(l.row);
    const b = await pressB();
    expect(b.defaultPrevented, "B is the plugin's, not Steam's").toBe(true);
    await wait(1000);
    expect(shell.currentTab).toBe(l.tab);
    expect(nameOf(page.ring())).toBe(l.back);
    if (l.section) expect(sectionOf(page.ring())).toBe(l.section);
  });

  it("the save box, shown under the Kids lock: its link closes the box and lands on the switch, and B goes to the chat's name", async () => {
    underKidsLock();
    await start("main", null);
    if (!focused) page.setFocused(false);
    act(() => {
      rememberModalReturnFocus("desktop-note-save");
      openSaveBox();
    });
    /* The link sits inside the box's own wrappers: BonsaiModalScope, which brings the white frame's rule, and a div. */
    type Wrapper = React.ReactElement<{ children: React.ReactElement<PermissionDenyActionProps> }>;
    const link = (box.opened!.props as { children: Wrapper }).children.props.children;
    await act(async () => link.props.onJump(link.props.capability));
    expect(box.close).toHaveBeenCalled();
    await wait(1000);
    expect(shell.currentTab).toBe("settings");
    expectOnSwitch("Save files to Desktop");
    await pressB();
    await wait(1000);
    expect(shell.currentTab).toBe("main");
    expect(nameOf(page.ring())).toBe("The chat's name");
  });
});

describe.each([
  ["the page has its focus", true],
  ["the page has lost its focus", false],
])('with "Open sections as you walk" on, %s', (_name, focused) => {
  it.each(LINKS.filter((l) => l.section === "voiceinput"))("$link: B is back on the link, in its section", async (l) => {
    act(() => publishOpenSectionsAsYouWalk(true, () => {}));
    await start(l.tab, l.section, { inBody: true });
    if (!focused) page.setFocused(false);
    await pressA(l.press);
    await wait(1000);
    expectOnSwitch(l.row);
    expect(openNow(), "the walk shut the section the link is in").not.toContain("voiceinput");
    await pressB();
    await wait(1000);
    expect(nameOf(page.ring())).toBe(l.back);
    expect(sectionOf(page.ring())).toBe("voiceinput");
  });
});

describe("a link from inside Settings", () => {
  it("leaves the section it was in open, so the page is as it was when B goes back", async () => {
    await start("settings", "screenshot", { noteOff: true });
    expect(openNow()).toEqual(["screenshot"]);
    await pressA("Offer to ask about new screenshots");
    await wait(1000);
    expect(openNow()).toEqual(["screenshot", "permissions"]);
  });

  it("never turns the page back to the link while the ring is on its way to the switch", async () => {
    await start("settings", "voiceinput");
    const link = find("Open Permissions");
    kept.length = 0;
    await pressA("Open Permissions");
    await wait(1000);
    expect(kept.map(nameOf)).toContain("Microphone");
    expect(kept.includes(link), "the page is not placed for the link again").toBe(false);
  });

  it("goes back to the section's own row when the permission was turned on and the link is gone", async () => {
    await start("settings", "voiceinput");
    await pressA("Open Permissions");
    await wait(1000);
    await pressA("Microphone");
    await pressB();
    await wait(1000);
    expect(find("Open Permissions")).toBeUndefined();
    expect(sectionOf(page.ring())).toBe("voiceinput");
    expect(nameOf(page.ring())).toBe("tiny.en (faster, less accurate)");
  });

  it("opens its section again when it was closed meanwhile", async () => {
    await start("settings", "voiceinput");
    await pressA("Open Permissions");
    await wait(1000);
    act(() => void fireEvent.click(page.host.querySelector('[data-bonsai-fold-line="voiceinput"]')!));
    expect(openNow()).toEqual(["permissions"]);
    await pressB();
    await wait(1000);
    expect(sectionOf(page.ring())).toBe("voiceinput");
  });

  it("B is the link's once: the next B is Steam's again", async () => {
    await start("settings", "voiceinput");
    await pressA("Open Permissions");
    await wait(1000);
    expect((await pressB()).defaultPrevented).toBe(true);
    await wait(1000);
    expect((await pressB()).defaultPrevented).toBe(false);
  });
});

describe("Search", () => {
  it("lands on the switch inside Settings the same way, and B is back on Search", async () => {
    await start("search", null);
    const entry = BONSAI_SETTINGS_INDEX.find((e) => e.label === "Internet downloads")!;
    await act(async () => void startBonsaiSettingJump(entry, { word: "internet", game: null, matchKey: "k" }));
    await wait(1000);
    expectOnSwitch("Internet downloads");
    expect(openNow()).toEqual(["permissions"]);
    await pressB();
    expect(shell.currentTab).toBe("search");
  });
});
