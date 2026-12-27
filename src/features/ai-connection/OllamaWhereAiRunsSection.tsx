/**
 * Title: The "AI and models" section (the file keeps its old name, "Where AI runs")
 *
 * Purpose: The "AI and models" panel at the top of the AI tab, where
 * you choose whether the AI runs on this Deck itself or on a PC somewhere
 * on your home network — and everything involved in setting that up:
 * installing or updating Ollama on the Deck, picking a starter
 * set of models to start with, finding a PC's Ollama on the network automatically,
 * testing the connection either way, and the one "AI models" button into the AI models box.
 *
 * Used for: OllamaTab, the first section drawn.
 *
 * Solves: One place that owns both halves of "which machine answers" — the
 * Deck-local install-and-setup flow, and the LAN-host find-and-connect
 * flow — since only one of the two ever shows at a time, depending on the
 * toggle.
 *
 * Does not: Pull, browse, or manage individual models one at a time, or
 * decide the try-order between them — that is the AI models box its button
 * opens. This section only installs or updates Ollama and,
 * on a Deck with no models, offers the starter models in the same box flow.
 *
 * How it works:
 *
 *     ┌─ AI and models ────────────────────────────────────┐
 *     │ [ Run the AI on this Deck ]     toggle              │
 *     │ [ Start the AI with the Deck ]  toggle (autostart)  │
 *     │  — if Run-on-Deck is ON — (OllamaLocalSetupBlock)    │
 *     │ [ Install Ollama / Repair the AI / Update the AI ]   │
 *     │   while a setup runs, it gives way to one job card   │
 *     │   with Cancel at its top right (JobCard)             │
 *     │ [ AI models    <licence level>  › ]                  │
 *     │ last result / sites line                             │
 *     │ ( the connection line )                              │
 *     │  — if Run-on-Deck is OFF —                            │
 *     │ Saved Ollama hosts (LAN)  <- quick-pick buttons      │
 *     │ Save current PC address as quick host                │
 *     │ PC address [______________________________________]  │   (the row's whole width)
 *     │ its hint             [Test connection] [Find LAN]    │   (Find LAN: everyone)
 *     │ This Deck's IP: …                                    │
 *     │ Found on LAN (mDNS)  <- Use / Save per host          │
 *     │ Connected · Ollama vX · N models  /  Unreachable     │
 *     │ [ AI models    <licence level>  › ]                  │
 *     └────────────────────────────────────────────────────────┘
 *
 * 1. onTestConnection() probes whichever host is currently selected — this
 *    Deck's own loopback address, or the typed PC address — and records
 *    the result; it auto-runs once, quietly, on mount, so the
 *    Install/Update button already knows whether Ollama is reachable
 *    before anyone presses Test.
 * 2. openLocalSetupConfirm() asks first, then starts the install/update run.
 *    With no models installed it then asks a second question, whether to add
 *    the starter models; yes runs the engine-then-models setup, no installs
 *    the engine only.
 * 3. While a local setup runs, a poll every 1.5 seconds reads its status
 *    and the job card shows it in plain words (ollamaSetupJob.ts); once it
 *    reports done with no error, a separate effect runs the connection test
 *    again automatically and, if this was an update, refreshes the model catalog.
 * 4. runMdnsDiscovery() searches the local network for other Ollama
 *    services advertised over mDNS/Bonjour — offered to everyone, but only
 *    when Ask is not already pointed at this Deck.
 * 5. Any host found this way, or a manually typed PC address, can be saved
 *    as one of a short list of named quick-pick buttons (namedOllamaHosts)
 *    so an address used before never needs retyping.
 *
 * Gotchas:
 * - The Deck-local setup buttons form one fixed vertical chain — toggle →
 *   Start-at-boot toggle → Install/Update → AI models → Test connection — and
 *   Up/Down on every one of them is wired by hand to match it, because
 *   Steam's own automatic layout guess does not follow it correctly here.
 *   While a setup runs, the job card's Cancel stands in for Install/Update,
 *   and the chain is Start-at-boot toggle → Cancel → AI models → Test connection.
 *   With the AI on a PC the chain is Start-at-boot toggle → saved PCs' row (with saved PCs) →
 *   Save row → PC address → Test connection
 *   (Find LAN while Test is greyed; Right from Test reaches Find LAN beside it, Left comes back) →
 *   each found PC's row → AI models, the section's last stop; Up walks the same stops back.
 * - The "AI models" button (OllamaModelsButton.tsx) is the one way into the
 *   AI models box and its one return-focus owner ("ollama-models-hub"): only one
 *   copy is drawn, by the setup block on the Deck or below the connection row on a PC.
 * - A connection test against this Deck's own loopback address gets a much
 *   longer timeout than a LAN test, because probing it can itself start
 *   the Ollama service if it was not already running.
 *
 * The result shapes and the props type live in OllamaWhereAiRunsSection.types.ts; the fixed
 * numbers and canned modal copy live in OllamaWhereAiRunsSection.constants.tsx.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  PanelSection,
  PanelSectionRow,
  TextField,
  Button,
  Focusable,
} from "@decky/ui";
import { toaster } from "@decky/api";
import { OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP, MAX_NAMED_OLLAMA_HOSTS } from "../settings/bonsaiSettingsSchema";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "../../shared/deckyCall";
import {
  consumeOllamaTabLocalPending,
  peekOllamaTabLocalPending,
  registerOllamaTabLocalGetter,
  unregisterOllamaTabLocalGetter,
} from "./ollamaTabLocalSurvival";
import { tryMoveUpWithPanelScroll } from "../../shared/dpad/settingsPanelScroll";
import { registerModalReturnFocusOwner } from "../../shared/dpad/modalReturnFocusRegistry";
import { OllamaSavedHostsRows } from "./OllamaSavedHostsRows";
import { OllamaLocalSetupBlock, type LocalSetupEntry } from "./OllamaLocalSetupBlock";
import { buttonAiState, checkThatFailed, deckAiState, needsRepair, noteDeckAiCheck, type DeckAiState } from "./deckAiState";
import { FailureLines, RealError } from "../../shared/failureWords";
import { OllamaConnectionLine } from "./OllamaConnectionLine";
import { OllamaModelsButton, type OllamaModelsButtonHandle } from "./OllamaModelsButton";
import { lastRunningOllamaSetupStatus, noteOllamaSetupStatus, useOllamaSetupStatusReader } from "./ollamaSetupJob";
import { useOllamaLocalAutostart } from "./useOllamaLocalAutostart";
import { useMdnsOllamaDiscovery } from "./useMdnsOllamaDiscovery";
import { tabMdnsDiscovery } from "./mdnsDiscoveryStore";
import { useLocalOllamaSetupFlow } from "./useLocalOllamaSetupFlow";
import { useSettingsLoadedFlag } from "../settings/useSettingsLoadedFlag";
import { isHttpsOllamaAddress, OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE } from "./ollamaAddress";
import { statusForAddress, useAddressBox, type TestedConnection } from "./testedConnection";
import type {
  MdnsOllamaHost,
  LocalOllamaSetupStatus,
  OllamaLocalAutostartStatus,
  ConnectionStatus,
} from "./OllamaWhereAiRunsSection.types";
import type { OllamaWhereAiRunsSectionProps } from "./OllamaWhereAiRunsSection.types";
import {
  TEST_CONNECTION_TIMEOUT_SECONDS,
  LOCAL_LOOPBACK_CONNECTION_TEST_RPC_EXTRA_MS,
  LOCAL_OLLAMA_SETUP_PROFILE_UPDATE_INSTALLED,
  LOCAL_OLLAMA_SETUP_PROFILE_REPAIR,
} from "./OllamaWhereAiRunsSection.constants";
import { FOCUS_RING_BTN_CLASS, SETTINGS_GLASS_BTN } from "../../styles/settingsGlassButton";
import { takeStopInTabBody } from "../../shared/dpad/takeStopInTabBody";
import { focusInTabBody } from "../../shared/dpad/useTabBodyFocusScroll";
import { textPx } from "../../styles/textPx";
import { DenseSwitchRow } from "../folded-tabs/DenseRow";
import { OLLAMA_ROW_HELP } from "./ollamaTabFolds";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";

export type { OllamaWhereAiRunsSectionProps } from "./OllamaWhereAiRunsSection.types";

/** Steam calls a Focusable's move handlers (never a Decky Button's); the typings do not list them, hence the cast. */
function focusableMoves(onMoveUp: () => boolean, onMoveDown: (() => void) | (() => boolean) | undefined): Record<string, unknown> {
  return { onMoveUp, onMoveDown };
}

/** The object Steam puts in a Focusable's `navRef` once its node is mounted. */
type SteamNode = { TakeFocus?: (gamepad?: boolean) => unknown } | null;

/**
 * The ring onto `target`: Steam's own transfer onto the node of the row around it first, then the target's own
 * focus if that did not land it (a sibling inside one container, where a plain focus is safe). False with no target.
 */
function takeRowThenFocus(node: { current: SteamNode }, target: HTMLElement | null | undefined): boolean {
  if (!target) return false;
  if (!takeStopInTabBody(node, target)) focusInTabBody(target);
  return true;
}

/** Steam's own transfer onto another row's node: the only safe move across rows. False with no node, or a refusal. */
function takeSteamNode(node: SteamNode): boolean {
  if (!node || typeof node.TakeFocus !== "function") return false;
  try {
    return node.TakeFocus(true) !== false;
  } catch {
    return false;
  }
}

const STOP_QUERY = "[tabindex], button, input";

/** The innermost stop inside `host` (a switch inside the wrapper that holds its moves), never the wrapper itself. */
function innermostStop(host: HTMLElement | null): HTMLElement | null {
  // focus-patterns-allow: element-scoped query on this component's own row ref, never the page.
  const all = host ? Array.from(host.querySelectorAll<HTMLElement>(STOP_QUERY)) : [];
  // focus-patterns-allow: element-scoped query inside the same row, to skip a wrapper that holds a stop.
  return all.find((el) => !el.querySelector(STOP_QUERY)) ?? null;
}

/**
 * The whole panel. See "How it works" above for the layout and flow.
 *
 * In: the current host settings (local-on-Deck, autostart, the typed PC
 * address, saved LAN hosts), callbacks to change and persist each of them,
 * a callback reporting the last connection test result up to the parent,
 * callbacks for opening the models hub and nested-modal focus handoff, and
 * a couple of optional refs/callbacks so the section above or below can
 * hand the D-pad in and out cleanly.
 * Out: the panel section described above.
 *
 * What can go wrong: every backend call here (connection test, local
 * setup, mDNS discovery, autostart toggle) is wrapped so a failure shows a
 * toast or a status line rather than leaving a button stuck in a busy
 * state forever.
 */
export const OllamaWhereAiRunsSection: React.FC<OllamaWhereAiRunsSectionProps> = ({
  ollamaIp,
  onOllamaIpChange,
  onPersistOllamaIp,
  ollamaLocalOnDeck,
  setOllamaLocalOnDeck,
  ollamaLocalAutostart,
  setOllamaLocalAutostart,
  onLastConnectionStatus,
  namedOllamaHosts,
  setNamedOllamaHosts,
  onBeforeDeckyModal,
  onCompleteDeckyModalClose,
  onOpenOllamaModelsHub,
  onMoveUpFromFirst,
  onMoveDownFromConnectionRow,
  connectionTestBtnRef,
  modelPolicyTier,
  modelsHandleRef,
}) => {
  // Not a prop -- see settingsLoadedSignal.ts for why the automatic connection check below
  // needs this without index.tsx threading a value down through the tab's own payload hook.
  const settingsLoaded = useSettingsLoadedFlag();
  // Find LAN, its found-hosts list and its message: for everyone whenever the AI runs on a PC.
  const findLanShown = !ollamaLocalOnDeck;
  const [deckIp, setDeckIp] = useState<string>("...");
  const [tested, setTested] = useState<TestedConnection>(() => {
    const kept = peekOllamaTabLocalPending();
    return { status: kept?.connectionStatus ?? null, address: kept?.testedAddress };
  });
  /* The address a test goes to now. Everything below reads only the result that was tested with it. */
  const address = ollamaLocalOnDeck ? OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP : ollamaIp.trim();
  const connectionStatus = statusForAddress(tested, address);
  const boxStillHolds = useAddressBox("tab", ollamaIp, ollamaLocalOnDeck);
  /*
   * The newest result, also kept outside React's state, so a press that waited for a check reads its answer at once
   * (the state's new value only arrives with the next render). Written by `recordStatus` with the state, always.
   */
  const latestTestedRef = useRef<TestedConnection>(tested);
  const recordStatus = (status: ConnectionStatus | null, testedAddress: string | null | undefined) => {
    const next = { status, address: testedAddress };
    latestTestedRef.current = next;
    noteDeckAiCheck(status, testedAddress);
    setTested(next);
  };
  /** The check running now, so an Install press made before it answered can wait for it. */
  const probeInFlightRef = useRef<Promise<void> | null>(null);
  /** True while an Install / Update press waits for that check; the button reads "Checking…" and a second press does nothing. */
  const [checkingBeforeStart, setCheckingBeforeStart] = useState(false);
  const [connectionTesting, setConnectionTesting] = useState(false);
  /** True while any check is out, the quiet one when the tab opens included: the connection line reads "Checking". */
  const [probing, setProbing] = useState(false);
  const [mdnsDiscovering, setMdnsDiscovering] = useState(false);
  const [mdnsHosts, setMdnsHosts] = useState<MdnsOllamaHost[]>(
    () => peekOllamaTabLocalPending()?.mdnsHosts ?? []
  );
  const [mdnsDiscoveryMessage, setMdnsDiscoveryMessage] = useState<string | null>(
    () => peekOllamaTabLocalPending()?.mdnsDiscoveryMessage ?? null
  );
  /*
   * The setup run's status. A tab rebuilt mid-run (a Decky box closing, the section opened again) starts from the run
   * it was showing, so the job card is there at once; every status also goes to the job card's memory
   * (ollamaSetupJob.ts), which keeps reading it while this tab is not on screen.
   */
  const [localSetupStatus, setLocalSetupStatusState] = useState<LocalOllamaSetupStatus | null>(lastRunningOllamaSetupStatus);
  /* What the last check says of this Deck's AI (a run seen before any answer is called an update). */
  const aiStateRef = useRef<DeckAiState>("unchecked");
  const setLocalSetupStatus = useCallback((st: LocalOllamaSetupStatus | null) => {
    /*
     * null is "Run the AI on this Deck" going off: the block is hidden, but the run the back end is doing is not stopped, so
     * the job card's memory keeps it (the bar shows it, with Cancel) and reads its status itself until it ends.
     */
    if (st !== null) noteOllamaSetupStatus(st, aiStateRef.current);
    setLocalSetupStatusState(st);
  }, []);
  /* This tab reads the run's status only while the switch is on; with it off the job reads the status itself. */
  useOllamaSetupStatusReader(ollamaLocalOnDeck);
  const localSetupBusy = localSetupStatus?.phase === "running";
  const setupAutoTestRanRef = useRef(false);
  const onTestConnectionRef = useRef<(opts?: { quiet?: boolean }) => Promise<void>>(async () => {});
  const onSetupDoneRef = useRef<() => void>(() => {});
  /*
   * Which mode -- Ollama on this Deck (true) or on the network (false) -- the automatic probe last
   * ran for; null before the first. Keyed on the mode rather than "ran once" because after a plugin
   * reload this tab can mount before settings arrive, while `ollamaLocalOnDeck` still reads its
   * default false: a probe then goes to the saved network address (or the "192.168.1."
   * placeholder), fails, and the tab would show "Could not reach Ollama" and offer Install Ollama
   * with Ollama answering on this Deck the whole time. When settings land and the mode flips, the
   * probe runs again for it.
   */
  // A kept result switches the check on opening off only when it is for the address in the box now.
  const autoProbeModeRef = useRef<boolean | null>(connectionStatus != null ? ollamaLocalOnDeck : null);
  /** Only the newest probe may set the status: an older one finishing late must not overwrite it. */
  const probeSeqRef = useRef(0);
  const [autostartStatus, setAutostartStatus] = useState<OllamaLocalAutostartStatus | null>(null);
  const [autostartBusy, setAutostartBusy] = useState(false);

  const ollamaIpConnectionNavRef = useRef<HTMLDivElement>(null);
  const ollamaLocalToggleNavRef = useRef<HTMLDivElement>(null);
  const ollamaAutostartToggleNavRef = useRef<HTMLDivElement>(null);
  /* The "Local Ollama setup" block's way in: Update (or the job card's Cancel) from above, AI models from below. */
  const localSetupEntryRef = useRef<LocalSetupEntry>(null);

  /*
   * The two switches' Steam nodes: the Focusable each switch's moves sit on (DenseSwitchRow's `navOnWrapper`). Steam
   * does not honour a ToggleField's own move handler: its own move runs after it, which on the Deck took Down
   * from "Start the AI with the Deck" past Update onto Browse. A move onto a
   * switch is Steam's transfer onto its wrapper, then a plain focus on the switch itself if that did not land it.
   */
  const runSwitchNavRef = bonsaiSettingRowNav("run-on-deck") as { current: SteamNode };
  const bootSwitchNavRef = bonsaiSettingRowNav("autostart") as { current: SteamNode };
  const focusLocalToggle = useCallback(
    (): boolean => takeRowThenFocus(runSwitchNavRef, innermostStop(ollamaLocalToggleNavRef.current)),
    [],
  );
  const focusAutostartToggle = useCallback(
    (): boolean => takeRowThenFocus(bootSwitchNavRef, innermostStop(ollamaAutostartToggleNavRef.current)),
    [],
  );

  /*
   * Test connection is greyed exactly when its own `disabled` prop below says so: only with the AI on a PC. On this
   * Deck it is the connection line, a stop in every state (a check, or a setup run, going included), so the chain
   * through it is the same both ways. A greyed Decky button is not a disabled control: it keeps its place in Steam's
   * graph and takes the ring (measured on the Deck), so the plugin's own state decides, never `disabled`.
   */
  const testConnectionGreyed = !ollamaLocalOnDeck && (connectionTesting || !ollamaIp.trim());

  /* Find LAN's own Steam node: after its box closes the ring comes back through Steam's transfer, then a plain focus if that did not land it. */
  const findLanNavRef = bonsaiSettingRowNav("find-on-lan") as { current: SteamNode };
  const findLanBtnRef = useRef<HTMLButtonElement | null>(null);
  const takeFindLan = useCallback((): boolean => takeRowThenFocus(findLanNavRef, findLanBtnRef.current), []);
  /*
   * Up from the connection row (Find LAN, Test connection) with the AI on a PC: the PC address box, else the Save
   * row, never past them. Steam's own move skips both (seen on the Deck);
   * with the tab scrolled, the panel scroll takes the press and the ring stays put. Both moves go through the stop's own Steam node (the box's `navRef`, the shape the
   * Search tab's find box uses). The address box is a sibling of the buttons inside the row, so a plain focus is
   * a safe second try there; the Save row is another row, so only Steam's transfer moves the ring onto it.
   */
  const addressNavRef = useRef<SteamNode>(null);
  /* The input inside Steam's text field: a `ref` on the field itself would hold Steam's component, not an element. */
  const addressInputRef = useRef<HTMLInputElement | null>(null);
  const saveRowNavRef = useRef<SteamNode>(null);
  /* The saved PCs' row above the Save row (drawn only with saved PCs): one stop going Up and Down, another row. */
  const savedRowNavRef = useRef<SteamNode>(null);
  const takeAddress = useCallback((): boolean => takeRowThenFocus(addressNavRef, addressInputRef.current), []);
  const takeSaveRow = useCallback((): boolean => takeSteamNode(saveRowNavRef.current), []);
  const takeSavedRow = useCallback(
    (): boolean => namedOllamaHosts.length > 0 && takeSteamNode(savedRowNavRef.current),
    [namedOllamaHosts.length],
  );
  /* The connection row's Steam nodes, so a move onto Test connection (Down from the address, Left from Find LAN) is a transfer. */
  const testRowNavRef = bonsaiSettingRowNav("test-connection") as { current: SteamNode };
  const takeTestConnection = useCallback(
    (): boolean => takeRowThenFocus(testRowNavRef, connectionTestBtnRef?.current),
    [connectionTestBtnRef],
  );

  const focusConnectionTestBtn = useCallback(
    (): boolean => !testConnectionGreyed && takeTestConnection(),
    [takeTestConnection, testConnectionGreyed],
  );

  /*
   * The AI models button with the AI on a PC: the section's last stop, after the
   * connection row. With the AI on this Deck the setup block draws it instead, under Update.
   */
  const pcModelsRef = useRef<OllamaModelsButtonHandle>(null);
  /** Down to the AI models button with the AI on a PC, else on to the next section. */
  const moveDownToModelsOrOn = useCallback((): boolean => {
    if (!ollamaLocalOnDeck && pcModelsRef.current?.take()) return true;
    onMoveDownFromConnectionRow?.();
    return true;
  }, [ollamaLocalOnDeck, onMoveDownFromConnectionRow]);

  /*
   * The PCs Find LAN found, one row each ("Use <name>", "Save"), between the connection row and AI models. Each row
   * is its own Focusable with its own Steam node, so Down and Up hand the ring from row to row through Steam's
   * transfer, then a plain focus on the row's Use if that did not land it. Steam's own move, and a hand-wired
   * Down from the connection row, would pass over them.
   */
  const foundCount = findLanShown ? mdnsHosts.length : 0;
  const foundRowNavs = useRef<{ current: SteamNode }[]>([]);
  const foundUseBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const foundRowNav = (i: number) => (foundRowNavs.current[i] ??= { current: null });
  const takeFoundRow = useCallback(
    (i: number): boolean => i >= 0 && i < foundCount && takeRowThenFocus(foundRowNav(i), foundUseBtns.current[i]),
    [foundCount],
  );
  /** Down out of the connection row: the first found PC when the list shows, else AI models, else the next section. */
  const moveDownPastConnection = useCallback(
    (): boolean => takeFoundRow(0) || moveDownToModelsOrOn(),
    [moveDownToModelsOrOn, takeFoundRow],
  );

  /** Down from the last button of the chain: Test connection, or (it is disabled while a setup runs) on past it. */
  const moveDownToTestOrOn = useCallback((): boolean => {
    if (focusConnectionTestBtn()) return true;
    return moveDownPastConnection();
  }, [focusConnectionTestBtn, moveDownPastConnection]);

  /**
   * Down from the PC address box: Test connection (the first stop of the row), else Find LAN when Test is
   * greyed, else on to the next section. Steam's own geometry skips both.
   */
  const handleMoveDownFromAddress = useCallback((): boolean => {
    if (!testConnectionGreyed && takeTestConnection()) return true;
    if (findLanShown && takeFindLan()) return true;
    return moveDownPastConnection();
  }, [findLanShown, moveDownPastConnection, takeFindLan, takeTestConnection, testConnectionGreyed]);

  /** Up onto the connection row from under it: Test connection, else Find LAN (Test greyed), else the address. */
  const moveUpToConnectionRow = useCallback(
    (): boolean => (!testConnectionGreyed && takeTestConnection()) || takeFindLan() || takeAddress() || takeSaveRow(),
    [takeAddress, takeFindLan, takeSaveRow, takeTestConnection, testConnectionGreyed],
  );
  /** Up from the AI models button with the AI on a PC: the last found PC when the list shows, else the connection row. */
  const handleMoveUpFromPcModels = useCallback(
    (): boolean => takeFoundRow(foundCount - 1) || moveUpToConnectionRow(),
    [foundCount, moveUpToConnectionRow, takeFoundRow],
  );

  /** Right from Test connection: Find LAN. Left from Find LAN: Test connection. */
  const handleMoveRightFromTest = useCallback((): boolean => (findLanShown ? takeFindLan() : false), [findLanShown, takeFindLan]);
  const handleMoveLeftFromFindLan = useCallback(
    (): boolean => (testConnectionGreyed ? false : takeTestConnection()),
    [takeTestConnection, testConnectionGreyed],
  );

  /**
   * Local Deck setup vertical chain: toggle → Start-at-boot toggle → Install/Update → AI models → Test.
   * While a setup runs the job card's Cancel stands in for Install/Update (OllamaLocalSetupBlock.tsx).
   * The startup-entry toggle sits right under "Run the AI on this Deck" in both branches (local install
   * UI shown or not), so both the "on" fallback and the "off" plain fallback land on it rather than
   * back on the first toggle.
   */
  const handleMoveUpFromConnection = useCallback((): boolean => {
    if (ollamaLocalOnDeck && localSetupEntryRef.current?.enterFromBottom()) return true;
    if (!ollamaLocalOnDeck && (takeAddress() || takeSaveRow())) return true;
    return tryMoveUpWithPanelScroll(ollamaIpConnectionNavRef.current, focusAutostartToggle);
  }, [focusAutostartToggle, ollamaLocalOnDeck, takeAddress, takeSaveRow]);

  /* Up from the first switch goes to the section's own line, which the tab hands in. */
  const handleMoveUpFromLocalToggle = useCallback((): boolean => {
    return onMoveUpFromFirst?.() || tryMoveUpWithPanelScroll(ollamaLocalToggleNavRef.current);
  }, [onMoveUpFromFirst]);

  const handleMoveDownFromLocalToggle = useCallback((): boolean => {
    return focusAutostartToggle();
  }, [focusAutostartToggle]);

  const handleMoveUpFromAutostartToggle = useCallback((): boolean => {
    return focusLocalToggle();
  }, [focusLocalToggle]);

  /*
   * Down from "Start the AI with the Deck". With the AI on a PC: the saved PCs' row when there are saved PCs, else the
   * Save row, else the PC address box, the stops Up visits. Going straight to Test connection would pass them all.
   */
  const handleMoveDownFromAutostartToggle = useCallback((): boolean => {
    if (ollamaLocalOnDeck && localSetupEntryRef.current?.enterFromTop()) return true;
    if (!ollamaLocalOnDeck && (takeSavedRow() || takeSaveRow() || takeAddress())) return true;
    return moveDownToTestOrOn();
  }, [moveDownToTestOrOn, ollamaLocalOnDeck, takeAddress, takeSavedRow, takeSaveRow]);

  useLayoutEffect(() => {
    const local = consumeOllamaTabLocalPending();
    if (!local) return;
    recordStatus(local.connectionStatus, local.testedAddress);
    setMdnsHosts(local.mdnsHosts);
    setMdnsDiscoveryMessage(local.mdnsDiscoveryMessage);
  }, []);

  useEffect(() => {
    registerOllamaTabLocalGetter(() => ({
      connectionStatus: tested.status,
      testedAddress: tested.address,
      mdnsHosts,
      mdnsDiscoveryMessage,
      // The Install options menu is gone; the snapshot's field stays for its shape.
      localInstallMenuOpen: false,
    }));
    return () => unregisterOllamaTabLocalGetter();
  }, [tested, mdnsHosts, mdnsDiscoveryMessage]);

  useEffect(() => {
    callDeckyWithTimeout<[], string>("get_deck_ip", [], DECKY_RPC_TIMEOUT_MS)
      .then((ip) => {
        setDeckIp(ip ?? "unknown");
      })
      .catch(() => {
        setDeckIp("unknown");
      });
  }, []);

  const onTestConnection = async (opts?: { quiet?: boolean }) => {
    const quiet = opts?.quiet === true;
    const target = address;
    if (!target) return;
    if (isHttpsOllamaAddress(target)) {
      // Refused, not tried: bonsAI only speaks plain http to Ollama, and an https address must
      // never be sent as http behind the person's back. The back end refuses it the same way.
      ++probeSeqRef.current;
      const refused = { reachable: false, error: OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE };
      recordStatus(refused, target);
      onLastConnectionStatus?.(refused);
      return;
    }
    const loopbackLikelyProbe =
      ollamaLocalOnDeck ||
      /^\s*127\.0\.0\.1\s*(:\s*\d+)?\s*$/i.test(target) ||
      /^\s*localhost\s*(:\s*\d+)?\s*$/i.test(target);
    const rpcDeadlineMs =
      TEST_CONNECTION_TIMEOUT_SECONDS * 1000 +
      (loopbackLikelyProbe ? LOCAL_LOOPBACK_CONNECTION_TEST_RPC_EXTRA_MS : 3000);

    const seq = ++probeSeqRef.current;
    if (!quiet) {
      setConnectionTesting(true);
      recordStatus(null, target);
    }
    let finish: () => void = () => {};
    const running = new Promise<void>((r) => (finish = r));
    probeInFlightRef.current = running;
    setProbing(true);
    try {
      const result = await callDeckyWithTimeout<[string, number], ConnectionStatus>(
        "test_ollama_connection",
        [target, TEST_CONNECTION_TIMEOUT_SECONDS],
        rpcDeadlineMs
      );
      if (seq !== probeSeqRef.current || (!ollamaLocalOnDeck && !boxStillHolds(target))) return;
      recordStatus(result, target);
      onLastConnectionStatus?.(result);
      if (result.reachable && !ollamaLocalOnDeck) onPersistOllamaIp(target);
    } catch (e: unknown) {
      if (seq !== probeSeqRef.current || (!ollamaLocalOnDeck && !boxStillHolds(target))) return;
      const failed = checkThatFailed(formatDeckyRpcError(e), ollamaLocalOnDeck);
      recordStatus(failed, target);
      onLastConnectionStatus?.(failed);
    } finally {
      if (!quiet) setConnectionTesting(false);
      if (probeInFlightRef.current === running) probeInFlightRef.current = null;
      if (seq === probeSeqRef.current) setProbing(false);
      finish();
    }
  };

  onTestConnectionRef.current = onTestConnection;

  /*
   * Install / Update. Whether this Deck has any model decides what the press does (none: a box offers the starter
   * models; some: the update runs), and that is only known once the quiet check has answered. A press made before
   * it answered must not read "no answer" as "has models", or it would start the engine-only update with no models
   * at all. So the press waits for the check, the button reading "Checking…", and a second press meanwhile does
   * nothing. An AI that is there and does not answer is not "no models": it is repaired, and its models stay.
   * A press on "Checking…" asked for nothing by name, so it opens a box only for what is wrong: if the AI turns out
   * to work (the check restarts a frozen one itself), the button just reads "Update the AI" and the next press asks.
   */
  const pressInstallOrUpdate = async () => {
    if (localSetupBusy || checkingBeforeStart) return;
    const pressedOnChecking = buttonAiState(statusForAddress(latestTestedRef.current, address)) === "unchecked";
    if (statusForAddress(latestTestedRef.current, address) == null) {
      setCheckingBeforeStart(true);
      try {
        await (probeInFlightRef.current ?? onTestConnectionRef.current({ quiet: true }));
      } finally {
        setCheckingBeforeStart(false);
      }
    }
    const known = statusForAddress(latestTestedRef.current, address);
    const state = deckAiState(known);
    if (pressedOnChecking && (state === "ready" || state === "unchecked")) return;
    const profile = needsRepair(state) ? LOCAL_OLLAMA_SETUP_PROFILE_REPAIR : LOCAL_OLLAMA_SETUP_PROFILE_UPDATE_INSTALLED;
    runLocalSetupInPlace(profile, "ollama-local-setup", {
      offerStarterModels: state === "missing" || (state === "ready" && !known?.models?.length),
      installedModels: known?.models ?? [],
    });
  };

  // Auto-probe on mount, and again when the on-Deck / network mode changes, so the Install/Update
  // label reflects reachability without Test connection. Typing a new host still waits for an
  // explicit Test connection.
  //
  // Waits for settingsLoaded first: this tab can mount before the plugin's saved settings come
  // back, while ollamaLocalOnDeck and ollamaIp still read this render's opening defaults rather
  // than what is actually saved. Probing then went to the wrong host and logged a failure it
  // caused itself, even though Ollama was answering normally the whole time. Once settings do land, this effect
  // re-runs from the settingsLoaded dependency and probes exactly once, for the real values.
  useEffect(() => {
    if (!settingsLoaded) return;
    // Back on this Deck with nothing held for it (a PC's test took its place): check again, or the button stays "Checking…".
    const nothingHeld = ollamaLocalOnDeck && !probeInFlightRef.current && statusForAddress(latestTestedRef.current, address) == null;
    if (autoProbeModeRef.current === ollamaLocalOnDeck && !nothingHeld) return;
    const target = ollamaLocalOnDeck ? OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP : ollamaIp.trim();
    if (!target) return;
    autoProbeModeRef.current = ollamaLocalOnDeck;
    void onTestConnectionRef.current({ quiet: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the mode (and settings
    // being loaded) alone, on purpose; ollamaIp is read fresh via the ref above.
  }, [ollamaLocalOnDeck, settingsLoaded]);

  aiStateRef.current = deckAiState(connectionStatus);

  const { openMdnsDiscoveryConfirm } = useMdnsOllamaDiscovery({
    mdnsDiscovering,
    setMdnsDiscovering,
    setMdnsHosts,
    setMdnsDiscoveryMessage,
    ollamaLocalOnDeck,
    localSetupBusy,
    onBeforeDeckyModal,
    onCompleteDeckyModalClose,
    // A search outlives this copy of the tab: the box closing rebuilds it.
    store: tabMdnsDiscovery,
    returnFocusId: "ollama-find-lan",
  });

  const { runLocalSetupInPlace } = useLocalOllamaSetupFlow({
    ollamaLocalOnDeck,
    localSetupStatus,
    setLocalSetupStatus,
    localSetupBusy,
    setupAutoTestRanRef,
    onBeforeDeckyModal,
    onCompleteDeckyModalClose,
    onTestConnectionRef,
    onSetupDoneRef,
  });

  const { handleToggleAutostart, refreshAutostartStatus } = useOllamaLocalAutostart({
    setAutostartStatus,
    setAutostartBusy,
    setOllamaLocalAutostart,
  });
  onSetupDoneRef.current = refreshAutostartStatus;

  return (
      <PanelSection>
        {/* One line per switch; each one's longer text shows in the tab's help strip. */}
        <PanelSectionRow>
          <div
            ref={ollamaLocalToggleNavRef}
            className="bonsai-settings-bleed"
            style={{ width: "100%", maxWidth: "100%", minWidth: 0 }}
          >
            <DenseSwitchRow
              label="Run the AI on this Deck"
              help={OLLAMA_ROW_HELP.runOnDeck}
              checked={ollamaLocalOnDeck}
              onChange={(c) => setOllamaLocalOnDeck(c)}
              nav={{
                onMoveUp: () => handleMoveUpFromLocalToggle(),
                onMoveDown: () => handleMoveDownFromLocalToggle(),
                navRef: runSwitchNavRef,
              }}
              navOnWrapper
            />
          </div>
        </PanelSectionRow>
        <PanelSectionRow>
          <div
            ref={ollamaAutostartToggleNavRef}
            className="bonsai-settings-bleed"
            style={{ width: "100%", maxWidth: "100%", minWidth: 0 }}
          >
            <DenseSwitchRow
              label="Start the AI with the Deck"
              help={OLLAMA_ROW_HELP.autostart}
              checked={ollamaLocalAutostart}
              disabled={autostartBusy}
              onChange={(c) => handleToggleAutostart(c)}
              nav={{
                onMoveUp: () => handleMoveUpFromAutostartToggle(),
                onMoveDown: () => handleMoveDownFromAutostartToggle(),
                navRef: bootSwitchNavRef,
              }}
              navOnWrapper
            >
            {autostartStatus?.reason ? (
              <div
                className="bonsai-prose"
                style={{ fontSize: textPx(10), color: "#8fa0b4", lineHeight: 1.35, marginTop: 4, userSelect: "none" }}
                aria-live="polite"
              >
                {autostartStatus.reason}
              </div>
            ) : autostartStatus?.installed ? (
              <div
                className="bonsai-prose"
                style={{ fontSize: textPx(10), color: "#8fa0b4", lineHeight: 1.35, marginTop: 4, userSelect: "none" }}
                aria-live="polite"
              >
                Set up and answering questions.
              </div>
            ) : null}
            </DenseSwitchRow>
          </div>
        </PanelSectionRow>
        {ollamaLocalOnDeck ? (
          <PanelSectionRow>
            <OllamaLocalSetupBlock
              connectionStatus={connectionStatus}
              localSetupStatus={localSetupStatus}
              localSetupBusy={localSetupBusy}
              checkingBeforeStart={checkingBeforeStart}
              onPressInstallOrUpdate={() => void pressInstallOrUpdate()}
              onOpenModels={() => onOpenOllamaModelsHub()}
              modelPolicyTier={modelPolicyTier}
              modelsHandleRef={modelsHandleRef}
              onMoveUpOut={focusAutostartToggle}
              onMoveDownOut={moveDownToTestOrOn}
              entryRef={localSetupEntryRef}
            />
          </PanelSectionRow>
        ) : null}
        {!ollamaLocalOnDeck ? (
          <OllamaSavedHostsRows
            namedOllamaHosts={namedOllamaHosts}
            setNamedOllamaHosts={setNamedOllamaHosts}
            ollamaIp={ollamaIp}
            onOllamaIpChange={onOllamaIpChange}
            onPersistOllamaIp={onPersistOllamaIp}
            saveRowNavRef={saveRowNavRef}
            onMoveDownFromSave={takeAddress}
            onMoveUpFromSave={() => takeSavedRow() || focusAutostartToggle()}
            savedRowNavRef={savedRowNavRef}
            onMoveUpFromSaved={focusAutostartToggle}
            onMoveDownFromSaved={takeSaveRow}
          />
        ) : null}
        <PanelSectionRow>
          <div
            ref={ollamaIpConnectionNavRef}
            className="bonsai-settings-connection-host bonsai-settings-bleed"
            style={{
              width: "100%",
              maxWidth: "100%",
              minWidth: 0,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            {ollamaLocalOnDeck ? (
              <OllamaConnectionLine
                status={connectionStatus}
                checking={connectionTesting || probing}
                starting={localSetupBusy && (localSetupStatus?.stage === "restart" || localSetupStatus?.stage === "service")}
                address={OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP}
                // A check while a setup runs could start the service under the installer, so the press does nothing until it ends.
                onTest={() => void (localSetupBusy || connectionTesting ? undefined : onTestConnection())}
                navRef={testRowNavRef}
                onMoveUp={handleMoveUpFromConnection}
                onMoveDown={() => {
                  onMoveDownFromConnectionRow?.();
                  return true;
                }}
                buttonRef={connectionTestBtnRef}
              />
            ) : (
            <Focusable
              className="bonsai-settings-connection-row"
              flow-children="horizontal"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-end",
                gap: "0 8px",
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
                boxSizing: "border-box",
              }}
            >
              {/* The box has the row's whole width: a full address with its port is too long for the room beside the buttons. */}
              <div
                ref={(box) => {
                  // focus-patterns-allow: element-scoped query on this component's own wrapper, for the input Steam's text field draws (the Search find box does the same).
                  addressInputRef.current = box?.querySelector("input") ?? null;
                }}
                style={{
                  flex: "0 0 100%",
                  minWidth: 0,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    fontVariant: "small-caps",
                    letterSpacing: "0.06em",
                    fontSize: textPx(11),
                    fontWeight: 600,
                    color: "#b8c6d6",
                    marginBottom: 2,
                  }}
                >
                  PC address
                </div>
                <TextField
                  label=""
                  aria-label="PC address"
                  value={ollamaIp}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => onOllamaIpChange(e.target.value)}
                  {...({ onMoveDown: handleMoveDownFromAddress, onMoveUp: takeSaveRow, navRef: addressNavRef } as Record<string, unknown>)}
                  style={{
                    width: "100%",
                    minWidth: 0,
                    maxWidth: "100%",
                  }}
                />
              </div>
              <div style={{ flex: "0 0 100%", minWidth: 0, overflow: "hidden" }}>
                <div className="bonsai-prose" style={{ fontSize: textPx(10), color: "#6b7c90", marginTop: 4, lineHeight: 1.35 }}>
                  {OLLAMA_ROW_HELP.pcAddressShort}
                </div>
                {isHttpsOllamaAddress(ollamaIp) ? (
                  <div className="bonsai-prose" style={{ fontSize: textPx(11), color: "tomato", marginTop: 4 }}>
                    {OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE}
                  </div>
                ) : null}
              </div>
              {/* A Decky Button never passes move handlers on, so Steam's moves are caught on this wrapper. */}
              <Focusable
                {...focusableMoves(() => handleMoveUpFromConnection(), moveDownPastConnection)}
                {...({ onMoveRight: handleMoveRightFromTest, navRef: testRowNavRef } as Record<string, unknown>)}
                style={{ display: "flex", flex: "1 1 0%", minWidth: 0, marginTop: 6 }}
              >
              <Button
                className={FOCUS_RING_BTN_CLASS}
                ref={(el) => {
                  if (connectionTestBtnRef) connectionTestBtnRef.current = el as HTMLButtonElement | null;
                }}
                onClick={() => void onTestConnection()}
                disabled={testConnectionGreyed}
                style={{
                  marginBottom: 2,
                  minHeight: 38,
                  // Half the row whatever it says, so it holds still while the word is "Testing".
                  width: "100%",
                  minWidth: 0,
                  whiteSpace: "nowrap",
                  height: 38,
                  padding: "0 4px",
                  fontSize: textPx(11),
                  fontWeight: 600,
                  borderRadius: 4,
                  border: "1px solid rgba(255,255,255,0.22)",
                  background: "linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%)",
                  color: "#e8eef5",
                }}
                aria-label={connectionTesting ? "Testing Ollama connection" : "Test connection to Ollama"}
              >
                {connectionTesting ? "Testing" : "Test connection"}
              </Button>
              </Focusable>
              {findLanShown ? (
                /* Its own Focusable, so Steam has a node to hand the ring back to when its box closes. */
                <Focusable
                  style={{ display: "flex", flex: "1 1 0%", minWidth: 0, marginTop: 6 }}
                  {...focusableMoves(() => handleMoveUpFromConnection(), moveDownPastConnection)}
                  {...({ onMoveLeft: handleMoveLeftFromFindLan, navRef: findLanNavRef } as Record<string, unknown>)}
                >
                <Button
                  className={FOCUS_RING_BTN_CLASS}
                  ref={(el) => {
                    findLanBtnRef.current = el as HTMLButtonElement | null;
                    // Its box (Search / Cancel) rebuilds this tab on close; the ring comes back here.
                    registerModalReturnFocusOwner("ollama-find-lan", el as HTMLElement | null, takeFindLan);
                  }}
                  onClick={openMdnsDiscoveryConfirm}
                  disabled={mdnsDiscovering || connectionTesting || localSetupBusy}
                  style={{
                    marginBottom: 2,
                    minHeight: 38,
                    width: "100%",
                    minWidth: 0,
                    height: 38,
                    padding: "0 4px",
                    whiteSpace: "nowrap",
                    fontSize: textPx(11),
                    fontWeight: 600,
                    borderRadius: 4,
                    border: "1px solid rgba(255,255,255,0.18)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#c8d4e0",
                  }}
                  aria-label={mdnsDiscovering ? "Searching LAN for Ollama" : "Find Ollama on LAN via mDNS"}
                >
                  {mdnsDiscovering ? "…" : "Find LAN"}
                </Button>
                </Focusable>
              ) : null}
            </Focusable>
            )}
            {!ollamaLocalOnDeck ? (
              <div
                className="bonsai-prose"
                style={{
                  fontSize: textPx(10),
                  color: "#6b7c90",
                  lineHeight: 1.35,
                  userSelect: "none",
                  pointerEvents: "none",
                }}
                title="Network address of this Steam Deck (informational)"
                aria-live="polite"
              >
                {"This Deck's IP: "}
                <span style={{ color: "#8fa0b4", fontVariantNumeric: "tabular-nums" }}>{deckIp}</span>
              </div>
            ) : null}
          </div>
        </PanelSectionRow>
        {findLanShown && mdnsHosts.length > 0 ? (
          <PanelSectionRow>
            <div style={{ fontSize: textPx(11), color: "#9fb7d5", marginBottom: 6 }}>Found on LAN (mDNS)</div>
            <Focusable flow-children="vertical" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {mdnsHosts.map((entry, i) => (
                <Focusable
                  key={`${entry.label}-${entry.host}`}
                  flow-children="horizontal"
                  style={{ display: "flex", flexWrap: "wrap", gap: 6 }}
                  {...focusableMoves(
                    () => takeFoundRow(i - 1) || moveUpToConnectionRow(),
                    () => takeFoundRow(i + 1) || moveDownToModelsOrOn(),
                  )}
                  {...({ navRef: foundRowNav(i) } as Record<string, unknown>)}
                >
                  <Button
                    className={FOCUS_RING_BTN_CLASS}
                    ref={(el) => {
                      foundUseBtns.current[i] = el as HTMLButtonElement | null;
                    }}
                    aria-label={`Use ${entry.label}`}
                    onClick={() => {
                      onOllamaIpChange(entry.host);
                      onPersistOllamaIp(entry.host);
                      toaster.toast({
                        title: "PC address set",
                        body: entry.host,
                        duration: 2500,
                      });
                    }}
                    style={{ ...SETTINGS_GLASS_BTN, minHeight: 32, fontSize: textPx(11), flex: "1 1 auto" }}
                  >
                    Use {entry.label}
                    {entry.verified ? " ✓" : ""}
                  </Button>
                  <Button
                    className={FOCUS_RING_BTN_CLASS}
                    disabled={namedOllamaHosts.length >= MAX_NAMED_OLLAMA_HOSTS}
                    aria-label={`Save ${entry.label} as a quick host`}
                    onClick={() => {
                      const host = entry.host.trim();
                      const label =
                        entry.label.length > 24 ? `${entry.label.slice(0, 21)}…` : entry.label || host;
                      setNamedOllamaHosts((prev) => {
                        const next = prev.filter((h) => h.host !== host);
                        next.push({ label, host });
                        return next.slice(-MAX_NAMED_OLLAMA_HOSTS);
                      });
                      onOllamaIpChange(host);
                      onPersistOllamaIp(host);
                      toaster.toast({ title: "Host saved", body: label, duration: 2500 });
                    }}
                    style={{ ...SETTINGS_GLASS_BTN, minHeight: 32, fontSize: textPx(10) }}
                  >
                    Save
                  </Button>
                </Focusable>
              ))}
            </Focusable>
          </PanelSectionRow>
        ) : null}
        {findLanShown && mdnsDiscoveryMessage ? (
          <PanelSectionRow>
            <div className="bonsai-prose bonsai-settings-bleed" style={{ fontSize: textPx(11), color: "#8fa0b4" }}>
              <FailureLines text={mdnsDiscoveryMessage} />
            </div>
          </PanelSectionRow>
        ) : null}
        {/* With the AI on this Deck the connection line above says all of this itself. */}
        {connectionStatus &&
        !ollamaLocalOnDeck &&
        !(
          connectionStatus.error === OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE &&
          !ollamaLocalOnDeck &&
          isHttpsOllamaAddress(ollamaIp)
        ) && (
          <PanelSectionRow>
            {connectionStatus.reachable ? (
              <div className="bonsai-settings-bleed" style={{ fontSize: textPx(12), color: "#81c784" }}>
                <div>
                  Connected · Ollama v{connectionStatus.version}
                  {connectionStatus.models && connectionStatus.models.length > 0
                    ? ` · ${connectionStatus.models.length} model${connectionStatus.models.length === 1 ? "" : "s"}`
                    : ""}
                </div>
                {connectionStatus.recovery_attempted ? (
                  <div className="bonsai-prose" style={{ fontSize: textPx(10), color: "#7d8fa3", marginTop: 4 }}>
                    Started or woke the local AI service for this check.
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="bonsai-prose bonsai-settings-bleed" style={{ fontSize: textPx(12), color: "tomato" }}>
                Unreachable — {connectionStatus.error}
                <RealError text={connectionStatus.real_error ?? ""} />
              </div>
            )}
          </PanelSectionRow>
        )}
        {/* With the AI on a PC, AI models comes after the connection row and its result. */}
        {!ollamaLocalOnDeck ? (
          <PanelSectionRow>
            <OllamaModelsButton
              modelPolicyTier={modelPolicyTier}
              onOpen={() => onOpenOllamaModelsHub()}
              onMoveUp={handleMoveUpFromPcModels}
              onMoveDown={() => {
                onMoveDownFromConnectionRow?.();
                return true;
              }}
              handleRef={pcModelsRef}
              tabHandleRef={modelsHandleRef}
            />
          </PanelSectionRow>
        ) : null}
      </PanelSection>
  );
};
