/**
 * Title: OK on the first-time popup jumps to the Main tab, with the ring on the question box
 *
 * Purpose: Plan 109, lane G8-b (board 8, tab 8, "After OK", card A): a person is on another tab (Settings here) when
 * the first-time "where the AI runs" popup comes up. They press Left twice from Not now and A on "OK, install on this
 * Deck". The popup closes, Quick Access shows the Main tab with the setup's card and its Stop, and Steam's own ring is
 * on the question box with no press needed (the card draws it there: "The ring is on the question box"). Up walks
 * the chips to the card's Stop and on to the tab bar; Down walks back. Not now and B keep today's behaviour: the
 * person stays on the tab they were on, and a B during OK's save leaves no jump waiting for the next box's close.
 *
 * Used for: useBonsaiPluginShell.ts (the jump on the popup's close) and FirstRunWhereAiRunsModal.tsx (OK asks for it).
 *
 * Solves: a jump that changes the tab in the hook but leaves the ring on Decky's back arrow, or comes back on Settings
 * because the screen rebuilt from the note taken as the popup opened (it names Settings), passes a test one step from
 * the screen and does nothing on the Deck. So this draws what the Deck draws: the real gate opens the real popup over
 * the plugin screen; Decky throws the plugin screen away and builds a fresh one, as the box opens or as it closes
 * (both run); the fresh screen reads the real session note through the real restore; Steam lands the ring on the
 * back arrow as the box goes; the ring moves only by Steam's own transfer (test-harness/steamRing.tsx); and after
 * every landing Steam's glide runs (deckAnswerWalk.ts, every rule) and the stop must be wholly on screen.
 *
 * Does not: draw the whole Main tab (the chips and the question box are one stop each, wired as the real ones hand
 * the ring on: the box's Up to the chips, the chips' Up through the real chipRowExitUp) or the Settings tab's real
 * sections (two stops stand in). The setup card, the popup, the gate, the shell and the restore are the real ones.
 */
import React, { useEffect, useRef } from "react";
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ world: null as null | { showBox: (el: React.ReactElement) => { Close: () => void } } }));

vi.mock("@decky/ui", async () => {
  const popup = await import("../ai-connection/first-run/firstRunPopupTestKit");
  return { ...popup.deckyUiForFirstRunPopup(), showModal: (el: React.ReactElement) => hoisted.world!.showBox(el) };
});
/* The note carries no settings in this world; the restore only passes them along. */
vi.mock("../settings/settingsPayload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../settings/settingsPayload")>()),
  toBonsaiSettingsPayload: () => ({}),
}));

import { useBonsaiPluginShell } from "./useBonsaiPluginShell";
import { useDisclaimerAndLocalRuntimeGates } from "./useDisclaimerAndLocalRuntimeGates";
import { useSessionRestoreAfterRemount } from "./useSessionRestoreAfterRemount";
import { buildInitialSessionSnapshot } from "./initialSessionSnapshot";
import { clearBonsaiSessionSurvival } from "./bonsaiSessionSurvival";
import { loadLastTab, saveLastTab } from "./pluginStorage";
import { FirstRunSetupCardOrEmpty } from "../main-tab/FirstRunSetupCard";
import { resetFirstRunSetupForTests } from "../main-tab/firstRunSetupStore";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { permissionBridge } from "../ai-connection/first-run/firstRunTestBridge";
import { press as pressPopup, pressB } from "../ai-connection/first-run/firstRunPopupTestKit";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { registerNavFocus, resetNavFocusRegistry, takeNavFocus, unregisterNavFocus, type NavFocusId, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { SteamRingFocusable, putSteamRingOn, steamRingHolder, type SteamEl } from "../../test-harness/steamRing";
import { steamGlide, WALK_RULES, type SteamScrollRule } from "../../test-harness/deckAnswerWalk";

/* ---- the Deck's screen, in its numbers (deckAnswerWalk.ts): the pane from y 88, the dock from y 262 to 454 ---- */
const PANE_TOP = 88;
const DOCK_TOP = 262;
const SCREEN_BOTTOM = 454;
const noop = () => undefined;
const stableSlots = { restoreRememberedSlot: async () => undefined };

/** Where each stop sits: [top, bottom] on screen; `inPane` boxes follow the Main pane's scroll. */
const BOXES: Record<string, { box: [number, number]; inPane: boolean }> = {
  "Tab bar": { box: [52, 84], inPane: false },
  "Stop the setup": { box: [196, 226], inPane: true },
  Chips: { box: [266, 292], inPane: false },
  "Question box": { box: [300, 336], inPane: false },
};

let mainPane: HTMLElement | null = null;
function placeBox(el: HTMLElement, name: string): void {
  const spec = BOXES[name];
  if (!spec) return;
  el.getBoundingClientRect = () => {
    const shift = spec.inPane && mainPane ? mainPane.scrollTop : 0;
    const [top, bottom] = [spec.box[0] - shift, spec.box[1] - shift];
    return { top, bottom, left: 0, right: 300, width: 300, height: bottom - top, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
  };
}

/** One stop, registered under a nav id when it has one, with Steam's move handlers on it. */
function Stop({ name, id, ...handlers }: { name: string; id?: NavFocusId } & Record<string, unknown>) {
  const navRef = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    if (!id) return;
    const holder = navRef as NavRefHolder;
    registerNavFocus(id, holder);
    return () => unregisterNavFocus(id, holder);
  }, [id]);
  return (
    <SteamRingFocusable aria-label={name} navRef={navRef} focusable ref={(el: HTMLDivElement | null) => void (el && placeBox(el, name))} {...handlers}>
      {name}
    </SteamRingFocusable>
  );
}

function MainBody() {
  return (
    <div data-bonsai-tab-body="main">
      <div ref={(el) => void (mainPane = el)} data-testid="main-pane">
        <FirstRunSetupCardOrEmpty>
          <div>Ask anything — this slot keeps its own history.</div>
        </FirstRunSetupCardOrEmpty>
      </div>
      <Stop name="Chips" id="preset-carousel" onMoveUp={() => chipRowExitUp()} onMoveDown={() => takeNavFocus("unified-input")} />
      <Stop name="Question box" id="unified-input" onMoveUp={() => takeNavFocus("preset-carousel")} onMoveDown={() => true} />
    </div>
  );
}

function SettingsBody() {
  return (
    <div data-bonsai-tab-body="settings">
      <Stop name="Screenshot quality" />
      <Stop name="Text size" />
    </div>
  );
}

/** Where the AI runs as the popup opens (off this Deck, OK's save first, held open), and the shell on screen now. */
const scene = {
  aiOnDeck: true,
  releaseSave: null as null | (() => void),
  liveShell: null as null | ReturnType<typeof useBonsaiPluginShell>,
};
const saveSettingsNow = (patch?: unknown) =>
  patch && !scene.aiOnDeck ? new Promise<void>((done) => (scene.releaseSave = done)) : undefined;

/** The plugin screen as index.tsx wires the parts this touches: the shell, the restore, the first-run gate. */
function PluginScreen() {
  const snapRef = useRef(buildInitialSessionSnapshot);
  const shell = useBonsaiPluginShell({ getSessionSnapshot: () => snapRef.current() });
  scene.liveShell = shell;
  snapRef.current = () => ({ ...buildInitialSessionSnapshot(), currentTab: shell.currentTab });
  useSessionRestoreAfterRemount({
    pluginDataClearSeenRef: useRef(0),
    pendingSessionRestoreFinalizeRef: useRef(false),
    activeSlotIdRef: useRef(null),
    chatSlots: stableSlots,
    setCurrentTab: shell.setCurrentTab,
    setUnifiedInput: noop,
    setNavigationMessage: noop,
    restoreScreenshotBrowserSnapshot: noop,
    restorePluginHelpDismissed: noop,
    setOllamaIp: noop,
    hydrateFromSettings: noop,
    restoreSessionSnapshot: noop,
  } as never);
  useDisclaimerAndLocalRuntimeGates(true, scene.aiOnDeck, {
    onBeforeDeckyModal: shell.captureSessionBeforeModal,
    onCompleteDeckyModalClose: shell.onCompleteDeckyModalClose,
    saveSettingsNow,
    whereAiRuns: {
      ollamaLocalAutostart: false,
      ollamaIp: "",
      setOllamaLocalOnDeck: noop,
      setOllamaLocalAutostart: noop,
      setOllamaIp: noop,
      persistOllamaIp: noop,
    },
    firstRun: false,
  });
  return (
    <>
      <Stop name="Tab bar" id="tab-bar" />
      {shell.currentTab === "main" ? <MainBody /> : shell.currentTab === "settings" ? <SettingsBody /> : null}
    </>
  );
}

type RebuildWhen = "as the box opens" | "as the box closes";

/** Decky: the back arrow, the plugin screen (thrown away and rebuilt around the box), and the box's own tree. */
class World {
  readonly arrow: HTMLElement;
  private screen: HTMLElement | null = null;
  private unmountScreen: (() => void) | null = null;
  private unmountBox: (() => void) | null = null;
  private arrowHost: HTMLElement;

  constructor(private readonly when: RebuildWhen) {
    this.arrowHost = document.body.appendChild(document.createElement("div"));
    this.arrow = this.arrowHost.appendChild(document.createElement("button"));
    this.arrow.setAttribute("aria-label", "Decky's back arrow");
    hoisted.world = this;
    this.build();
  }

  private build(): void {
    this.screen = document.body.appendChild(document.createElement("div"));
    const host = this.screen;
    act(() => {
      this.unmountScreen = render(<PluginScreen />, { container: host }).unmount;
    });
  }

  private throwAway(): void {
    act(() => this.unmountScreen?.());
    this.unmountScreen = null;
    this.screen?.remove();
    mainPane = null;
  }

  showBox(el: React.ReactElement): { Close: () => void } {
    if (this.when === "as the box opens") queueMicrotask(() => this.throwAwayAndBuild());
    const boxHost = document.body.appendChild(document.createElement("div"));
    queueMicrotask(() => act(() => void (this.unmountBox = render(el, { container: boxHost }).unmount)));
    let closed = false;
    return {
      Close: () => {
        if (closed) return;
        closed = true;
        this.unmountBox?.();
        boxHost.remove();
        if (this.when === "as the box closes") this.throwAwayAndBuild();
        /* Steam lands the ring itself as the box goes (on the arrow, as the Deck measured after other boxes). */
        putSteamRingOn(this.arrow);
      },
    };
  }

  private throwAwayAndBuild(): void {
    this.throwAway();
    this.build();
  }

  tabShown(): string {
    return this.screen?.querySelector("[data-bonsai-tab-body]")?.getAttribute("data-bonsai-tab-body") ?? "none";
  }

  dispose(): void {
    this.throwAway();
    this.arrowHost.remove();
    hoisted.world = null;
  }
}

/* In small steps, each its own act: the popup's ring lands two frames after it is drawn; the jump's ring at 80 ms and later. */
const advance = async (ms: number) => {
  for (let done = 0; done < ms; done += 10) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
  }
};

/** What a person would say the ring is on. */
const ringIs = (): string => steamRingHolder()?.getAttribute("aria-label") ?? "nothing";

/** A press on the stop with the ring, as Steam calls it (the nearest handler at or above the ring). */
function press(key: "onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight" | "onOKButton"): void {
  act(() => {
    let el = steamRingHolder() as SteamEl | null;
    while (el) {
      const handler = el.__nav?.[key];
      if (handler) {
        handler();
        return;
      }
      el = el.parentElement as SteamEl | null;
    }
  });
}

/** Steam's glide after a landing, then: is the stop wholly on screen and, unless it lives in the dock, above it? */
function landedInSight(rule: SteamScrollRule | undefined): boolean {
  const el = steamRingHolder();
  if (!el) return false;
  // The card's Stop is the real card's own button: it is given its place on the screen here.
  placeBox(el, el.getAttribute("aria-label") ?? "");
  if (mainPane && el.closest('[data-testid="main-pane"]')) steamGlide(el, mainPane, rule, { paneTop: PANE_TOP, dockTop: DOCK_TOP });
  const r = el.getBoundingClientRect();
  const inDock = r.top >= DOCK_TOP;
  return r.top >= 52 && r.bottom <= (inDock ? SCREEN_BOTTOM : DOCK_TOP);
}

/** Opens the plugin on Settings with the popup up, the ring on Not now, as the Deck does on a first open. */
async function openOnSettings(when: RebuildWhen): Promise<World> {
  saveLastTab("settings");
  const world = new World(when);
  await advance(60);
  expect(ringIs()).toBe("Not now");
  expect(world.tabShown()).toBe("settings");
  return world;
}

/** Left twice from Not now, then A on OK: the presses on the Deck; then `ms` of time. */
async function pressOk(ms = 500): Promise<void> {
  act(() => void pressPopup("onMoveLeft"));
  expect(ringIs()).toBe("Use the AI on my PC");
  act(() => void pressPopup("onMoveLeft"));
  expect(ringIs()).toBe("OK, install on this Deck");
  await act(async () => void pressPopup("onOKButton"));
  await advance(ms);
}

let world: World | null = null;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false });
  scene.aiOnDeck = true;
  scene.releaseSave = null;
  scene.liveShell = null;
  window.localStorage.clear();
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  resetModalReturnFocusRegistry();
  resetFirstRunSetupForTests();
  clearBonsaiSessionSurvival();
  resetSettingsLoadedSignalForTests();
  markSettingsLoaded();
  permissionBridge(true);
  setRpcHandler("start_local_ollama_setup", () => ({ accepted: true, phase: "running", progress_text: "Checking…" }));
  setRpcHandler("get_local_ollama_setup_status", () => new Promise(() => {}));
  putSteamRingOn(null);
});

afterEach(() => {
  world?.dispose();
  world = null;
  act(() => resetFirstRunSetupForTests());
  vi.useRealTimers();
});

const ORDERS: RebuildWhen[] = ["as the box opens", "as the box closes"];

describe.each(ORDERS)("OK on the first-time popup, Decky rebuilding the screen %s", (when) => {
  it("shows the Main tab with the setup card and its Stop, and Steam's ring on the question box, with no press", async () => {
    world = await openOnSettings(when);
    await pressOk();

    expect(world.tabShown()).toBe("main");
    const card = document.querySelector("[data-bonsai-first-run-card]");
    expect(card?.textContent).toContain("Stop");
    expect(ringIs()).toBe("Question box");
    expect(landedInSight(undefined)).toBe(true);
    // Reopening Quick Access resumes on Main, the tab now shown.
    expect(loadLastTab()).toBe("main");
  });

  it.each(WALK_RULES)("from there Up reaches the card's Stop, then the tab bar, and Down comes back; no stop twice (glide %s)", async (rule) => {
    world = await openOnSettings(when);
    await pressOk();
    expect(ringIs()).toBe("Question box");

    const walk = (key: "onMoveUp" | "onMoveDown", limit = 8): string[] => {
      const seen = [ringIs()];
      for (let i = 0; i < limit; i++) {
        press(key);
        expect(landedInSight(rule)).toBe(true);
        const at = ringIs();
        if (at === seen[seen.length - 1]) return seen;
        expect(seen).not.toContain(at);
        seen.push(at);
      }
      return seen;
    };
    expect(walk("onMoveUp")).toEqual(["Question box", "Chips", "Stop the setup", "Tab bar"]);
    // The tab bar's Down is Steam's own walk (not modelled here): start back down from the card's Stop.
    act(() => void takeNavFocus("first-run-setup-card"));
    expect(walk("onMoveDown")).toEqual(["Stop the setup", "Chips", "Question box"]);
  });
});

describe.each(ORDERS)("Not now and B keep today's behaviour (Decky rebuilding %s)", (when) => {
  it.each(["Not now", "B"])("%s: the popup closes and the person stays on Settings", async (how) => {
    world = await openOnSettings(when);
    await act(async () => void (how === "B" ? pressB(document.body) : pressPopup("onOKButton")));
    await advance(500);
    expect(world.tabShown()).toBe("settings");
    expect(ringIs()).not.toBe("Question box");
  });

  it("OK, then B before OK's save answers, then another box closes: the person is never thrown to Main", async () => {
    scene.aiOnDeck = false; // OK must save "the AI runs on this Deck" before it starts, and the save is held open
    world = await openOnSettings(when);
    await pressOk(0);
    expect(scene.releaseSave).not.toBeNull();
    await act(async () => pressB(document.body));
    await advance(200);
    expect(world.tabShown()).toBe("settings");
    // The save answers: OK's own close comes after the box is already gone.
    await act(async () => scene.releaseSave!());
    await advance(200);
    expect(world.tabShown()).toBe("settings");
    // Later another box (a confirm box, the character picker) opens and closes on Settings.
    act(() => {
      scene.liveShell!.captureSessionBeforeModal();
      scene.liveShell!.onCompleteDeckyModalClose(noop);
    });
    await advance(500);
    expect(world.tabShown()).toBe("settings");
  });
});
