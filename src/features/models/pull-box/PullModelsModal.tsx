/**
 * Title: Pull models modal
 *
 * Purpose: The full-screen model catalog, reached from the AI tab's
 * "Browse models…" button (or embedded inline inside the AI models hub).
 * It lists every known model as a table you can filter, shows what is
 * already installed and how much space it uses, lets you queue several
 * models to download at once or type in any tag by hand, mark one as the
 * model Ask actually uses, and remove an installed one.
 *
 * Used for: Opened from Ollama / Settings flows via showModal, and reused
 * inline inside the AI models hub.
 *
 * Solves: A catalog too big to browse as a flat settings list gets a
 * dedicated screen with a table, filters, and its own fully wired D-pad
 * path through every row.
 *
 * Does not: Decide which model answers a given question. This screen installs
 * and removes models, can mark one as the current pick, and — when the box
 * hands it a host (tryOrderHost) — shows and changes each installed model's
 * place in the try order (see PullModelsTryOrder.tsx and useTryOrderPlaces.ts).
 * The New-badge record math lives in pullModelNewBadge.ts, the
 * shared request/prop types live in PullModelsModal.types.ts, the
 * table checks live in pullModelFilters.ts and the word buttons in
 * pullModelWords.ts — the first two are re-exported from this file so
 * nothing else needs to change its imports — and the filter strip itself
 * is PullModelsFiltersStrip.tsx.
 *
 * How it works:
 *
 *     ┌─ AI models   Installed (N) · X GB           [ Advanced › ] ┐  <- the hub's title row; the counts are
 *     │              Queue N · X GB   Offline sizes                  │     PullModelsCountLine.tsx, reported up
 *     │ [Fits (o)] [Open source (o)] [Pick a word or … ▾]  17 models │  <- the filter strip, folded
 *     │ Try order for [Text][Pictures] [Reset]   (only with a host)  │
 *     │ Pull│Model         │Size │Good for       │Deck fit│Try│Del   │
 *     │  ★  │tag…          │4 GB │Chat · Pictures│★★★     │1▲▼│ X    │
 *     │        Done / Pull selected (N) · X GB          Cancel        │
 *     └────────────────────────────────────────────────────────────────┘
 *
 *     Advanced <-> the strip's first switch, the same both ways (downFromAboveRef)
 *     Up from the first row (no switch) -> the strip; Up from the strip's first line -> Advanced (onMoveUpFromTop)
 *     Down past the strip's last line -> the switch or the first row (a transfer); past the last row -> Steam carries it to Done
 *
 * 1. refreshInstalledAndMeta() runs on mount: tests the connection to this
 *    Deck's own Ollama to learn which tags are already installed, then
 *    fetches live size metadata for every catalog tag — one after the other,
 *    falling back to offline data on any failure.
 *    Until this Deck's AI has answered, every row shows a question mark that cannot be ticked, the starter set and the
 *    suggestions are not offered, and the count line says "checking…", then "no answer" with a Try again button in the
 *    try-order row (AI on this Deck).
 * 2. Tags are matched against the catalog (isTagInstalled(),
 *    isCatalogModelTagInList()) and filtered — by the Fits this Deck switch
 *    (the Expert group is left out unless a model is installed) and the
 *    picked word (entryMatchesWord()) — into the grouped, sectioned table
 *    built by tableSections. The licence setting never removes a row: a model
 *    outside it is drawn dimmed (entryMatchesLicenceTier()), and an installed
 *    model is always drawn. Both switches and the words sit in the strip above
 *    the list, always on screen, the words behind a button of it. The word and Fits this Deck last for
 *    the session (pullModelsBoxMemory.ts); the licence is saved on Done by the hub.
 * 3. Pressing a row's star/checkmark either queues an uninstalled model
 *    with toggleSelected() (confirming first for a large "stretch"
 *    download, and for switching to Tier 2 if it is open-weight), or, for
 *    an already-installed model, calls pinModelForAsk() to move it to the
 *    front of the Ask try-order. With the AI on a PC that lacks the model, is off,
 *    is still being asked or has no address, the star is dimmed, the reason stands under the
 *    name (whyStarIsOff()), and a press does nothing.
 * 4. Its own X button calls confirmDelete(), which refuses to remove
 *    whichever tag is actively answering Ask right now.
 * 5. onPullSelected() sends every queued tag in one request, after the
 *    same Tier 2 confirmation if the queue holds an open-weight model
 *    under Tier 1; onPullCustomTag() is a separate one-off path for typing
 *    in any tag by hand, validated before it is ever sent.
 * 6. Every button on the table and in the strip wires its own
 *    Up/Down/Left/Right by hand (rowNavHandlers() for table cells, the strip's
 *    own measured moves for the strip) so the D-pad walks the grid in a fixed,
 *    predictable order instead of Steam's automatic guess. The ring crosses
 *    between the strip, the try-order switch and the list only by Steam's own
 *    transfer onto the other part's nav node (toStrip, toStripBottom,
 *    downFromStrip); Left from a row's star is held.
 * 7. The whole panel renders two ways: as its own modal by default
 *    (wrapped in ConfirmModal, with Pull selected/Cancel as its footer),
 *    or, when embedded is true, as a bare panel inside another modal (the
 *    AI models hub), reporting its own footer state up through
 *    onFooterStateChange() instead of drawing one.
 * 8. The opened strip's last pills are "Type a name", "Install the starter set" while the starter model is
 *    not installed (it asks first with the size, then starts the starter set's setup run), and the Suggested models. While no model is installed on this Deck the starter button stands in the
 *    try-order row instead, where it shows without opening anything.
 * 9. With a host given, a Text / Pictures switch sits above the list and every installed row
 *    gains a Try column (place number, up, down): usePullModelTryNav() draws them and the walking
 *    rules here (leaveListUp, moveDownPastSwitch, rowNavHandlers) reach them. A change is saved at
 *    once, like the star.
 *
 * Gotchas:
 * - The "New" badge is tracked entirely in the browser's own storage,
 *   since nothing on the backend ever records when a model was pulled.
 *   The first time it ever runs it has to treat every already-installed
 *   model as old rather than "just pulled," or a fresh install would badge
 *   everything New for a month — see the long comment above
 *   computeUpdatedPullRecord in pullModelNewBadge.ts for exactly how that is avoided.
 * - A row's delete (X) button is deliberately kept out of Steam's normal
 *   tab order (focusable={false}, tabIndex -1) and reached only by moving
 *   Right off that row's select/star button, so pressing Down through the
 *   list can never land on a destructive action by accident.
 * - Cancel and Pull selected are Steam's own footer buttons in the
 *   non-embedded modal, rendered outside this component's own DOM
 *   entirely, so they are found by searching the page for a button with a
 *   matching label (findModalFooterButton()) rather than by a ref.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type RefCallback } from "react";
import { Button, ConfirmModal, Focusable } from "@decky/ui";
import {
  PULL_MODEL_CATALOG,
  formatGtaStars,
  formatPullModelTags,
  formatPullModelTagsPlain,
  formatSizeGb,
  isDeckDailyPullModel,
  isEmbeddingOnlyTag,
  type PullModelEntry,
} from "../pullModelCatalog";
import { PullModelCommunityCopySlot, PullModelLicenceSlot } from "./PullModelLicenceSlot";
import { communityCopyKind, communityCopyListNote, communityCopyPassedOver } from "./communityCopy";
import { usePullModelsCountLine } from "./PullModelsCountLine";
import { FOLD, PullModelsFiltersStrip, type FiltersStripApi } from "./PullModelsFiltersStrip";
import { focusAndReveal, handRingTo, usePullModelsSessionFilters } from "./pullModelsBoxMemory";
import { nextAskModel, UNKNOWN_NOT_USED, unknownModelWords, whyAskPassesOver, whyStarIsOff } from "./nextAskModel";
import { PullModelNameCell } from "./PullModelNameCell";
import { PullModelsTableHeader } from "./PullModelsTableHeader";
import { SKIPPED_MARK, usePullModelTryNav } from "./PullModelsTryOrder";
import { isDeprioritizedOllamaTag } from "../deprioritizedModels";
import { PULL_MODEL_NEW_BADGE_STORAGE_KEY } from "../../../shared/storageKeys";
import { useListHeaderClearance } from "./pullModelsListClearance";
import { BonsaiModalScope } from "../../../shared/BonsaiModalScope";
import { registerRemoveControl } from "./pullModelsRemoveReturn";
import { recommendPullModelsForGaps } from "./pullModelRecommendations";
import { usePullModelTier2Confirm } from "./usePullModelTier2Confirm";
import { usePullModelToggleSelection } from "./usePullModelToggleSelection";
import { usePullModelDeleteConfirm } from "./usePullModelDeleteConfirm";
import { usePullModelPinForAsk } from "./usePullModelPinForAsk";
import { usePullModelSubmitSelected } from "./usePullModelSubmitSelected";
import { usePullModelTableData } from "./usePullModelTableData";
import { usePullModelCatalogRefresh } from "./usePullModelCatalogRefresh";
import { usePullModelOpenBookkeeping } from "./usePullModelOpenBookkeeping";
import { usePullModelEmbeddedFooterState } from "./usePullModelEmbeddedFooterState";
import { usePullModelWordsFold } from "./usePullModelWordsFold";
import {
  computeUpdatedPullRecord,
  isRecentPullModelTag,
  PULL_MODEL_NEW_BADGE_WINDOW_MS,
  type PullModelPullRecord,
} from "./pullModelNewBadge";
import type { PullModelsModalProps } from "./PullModelsModal.types";
export type { PullModelsFooterState, PullModelsModalProps } from "./PullModelsModal.types";
import { entryMatchesLicenceTier, findUnavailableRegistryTags, installedNameOf, isTagInstalled, resolveRowSizeGb } from "./pullModelFilters";
import type { NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
export { findUnavailableRegistryTags };

// "New" badge history (when each tag was first seen installed) — the record math and the
// first-run rule it protects live in pullModelNewBadge.ts; re-exported so existing imports of
// these names from this file keep working unchanged.
export {
  computeUpdatedPullRecord,
  isRecentPullModelTag,
  PULL_MODEL_NEW_BADGE_WINDOW_MS,
  type PullModelPullRecord,
};
export { PULL_MODEL_NEW_BADGE_STORAGE_KEY };

// The built-in list is the only list. One copy made at load, for the try-order code's writable type.
const BUILT_IN_CATALOG: PullModelEntry[] = [...PULL_MODEL_CATALOG];

/** The notice when a row's question mark is pressed. */
const DECK_ASKING_WHY = "bonsAI is still checking if this model is installed.";
const DECK_SILENT_WHY = "The AI did not answer. Not known if installed.";

const DECK_BROKEN_WHY = "The AI has an error. Not known if installed.";

/** On a dimmed row, and the notice when its star is pressed. */
const LICENCE_PASSES_OVER = "Your licence setting would not use this one.";

/**
 * The whole screen. See "How it works" in the file header for the flow. Pass to
 * `showModal()` when embedded is false or omitted — ConfirmModal supplies
 * Steam's modal chrome then. When embedded is true, render this directly
 * inside a parent's own modal body instead, and read onFooterStateChange
 * for what its footer should say and do.
 *
 * In: the tag Ask is actively using right now (so it can't be deleted),
 * the current model policy tier and a callback to raise it to Tier 2,
 * callbacks for nested-modal focus handoff, cancel, and "a pull was just
 * accepted," and, in embedded mode, a callback that reports this screen's
 * own footer state up to whatever is drawing the real footer.
 * Out: the catalog table and its controls, either as a full modal or as a
 * bare panel.
 *
 * What can go wrong: every backend call here (connection test, catalog
 * metadata, pull, delete, pin) is wrapped so a failure shows a toast and
 * clears its own busy flag rather than leaving a row stuck.
 */
export function PullModelsModal(props: PullModelsModalProps) {
  const {
    activeRoutingTag,
    modelPolicyTier = "open_source_only",
    onSelectModelPolicyTier,
    onApplyTier2Policy,
    onBeforeNestedDeckyModal,
    onCompleteNestedDeckyModalClose,
    onCancel,
    onPullAccepted,
    embedded = false,
    onFooterStateChange,
    onMoveUpFromTop,
    downFromAboveRef,
    onCountsChange,
  } = props;

  const mergedCatalog = BUILT_IN_CATALOG;
  const [installedTags, setInstalledTags] = useState<Set<string>>(() => new Set());
  const [selectedTags, setSelectedTags] = useState<Set<string>>(() => new Set());
  // The picked word and the Fits this Deck switch, kept for the session so a closed and reopened box shows the same list.
  const [filters, changeFilters] = usePullModelsSessionFilters();
  const [sizeSource, setSizeSource] = useState<"live" | "offline">("offline");
  const [liveSizeGbByTag, setLiveSizeGbByTag] = useState<Record<string, number>>({});
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [pullBusy, setPullBusy] = useState(false);
  const [deleteBusyTag, setDeleteBusyTag] = useState<string | null>(null);
  /** The first name of the saved text order, or the star pressed last; the full star itself is `askTag`. */
  const [pinnedAskTag, setPinnedAskTag] = useState<string | null>(null);
  const [savedTextOrder, setSavedTextOrder] = useState<string[]>([]);
  const [pinBusyTag, setPinBusyTag] = useState<string | null>(null);
  const [pullRecord, setPullRecord] = useState<PullModelPullRecord>({});
  const stretchConfirmedRef = useRef<Set<string>>(new Set());
  const openWeightTierConfirmedRef = useRef<Set<string>>(new Set());
  const shellRef = useRef<HTMLDivElement | null>(null);
  /** The strip's and the list's nav nodes (Steam fills them): the ring crosses between them by Steam's transfer. */
  const stripNavRef = useRef<NavRefHolder["current"]>(null);
  const listNavRef = useRef<NavRefHolder["current"]>(null);
  const stripApi = useRef<FiltersStripApi | null>(null);
  const footerPullRef = useRef<HTMLElement | null>(null);
  const selectCellRefs = useRef<(HTMLElement | null)[]>([]);
  const deleteCellRefs = useRef<(HTMLElement | null)[]>([]);
  const { listRef, headerRef: listHeaderRef, clearForRow: clearListHeader, showEndAfterLastRow } = useListHeaderClearance();

  // Lifted into usePullModelCatalogRefresh. It must stay at exactly this point in the hook
  // list: React matches hooks by the order they run, not by name.
  const { refreshInstalledAndMeta, deckList, deckFailure, focusAfterRedraw } = usePullModelCatalogRefresh({
    setInstalledTags,
    setSizeSource,
    setLiveSizeGbByTag,
    setLoadingMeta,
  });

  /** False until this Deck's AI has answered: every row is then a question mark, and nothing can be ticked or removed. */
  const deckKnown = deckList === "known";

  // Lifted into usePullModelOpenBookkeeping. It must stay at exactly this point in the hook
  // list: React matches hooks by the order they run, not by name.
  usePullModelOpenBookkeeping({ installedTags, setPinnedAskTag, setSavedTextOrder, setPullRecord });

  // Lifted into usePullModelTableData. It must stay at exactly this point in the hook list:
  // React matches hooks by the order they run, not by name.
  const { tableSections, flatRows, installedCatalogCount, installedTotalGb, selectedTotalGb, words, activeWord, offBigCount } =
    usePullModelTableData({
      mergedCatalog,
      installedTags,
      fitsDeck: filters.fitsDeck,
      word: filters.word,
      liveSizeGbByTag,
      selectedTags,
    });

  const orderKey = pinBusyTag ? "saving" : pinnedAskTag;
  // The Try column and switch (useTryOrderPlaces.ts); off, and drawing nothing, unless the box was given a host.
  const tryNav = usePullModelTryNav({ host: props.tryOrderHost, installedTags, loading: loadingMeta, deckList, deckFailure, refreshKey: orderKey, flatRows, reveal: focusAndReveal, catalog: mergedCatalog, tier: modelPolicyTier, word: activeWord, liveSizeGbByTag });
  // The full star: the model the next text question will use. A star pressed just now counts as first in the order
  // until the order has been read again after its save.
  const orderKnown = tryNav.enabled ? tryNav.textOrder : savedTextOrder;
  const pressedFirst = pinnedAskTag && (!tryNav.enabled || pinBusyTag || tryNav.readFor !== orderKey);
  const askSettings = {
    savedOrder: pressedFirst ? [pinnedAskTag, ...orderKnown] : orderKnown,
    installed: tryNav.enabled ? tryNav.answering : installedTags,
    tier: modelPolicyTier,
    allowBig: props.tryOrderHost?.modelAllowHighVramFallbacks !== false,
    catalog: mergedCatalog,
  };
  const askTag = nextAskModel(askSettings);
  const whyPassedOver = (tag: string) => {
    const why = whyAskPassesOver(tag, askSettings);
    const byLicence = whyAskPassesOver(tag, { ...askSettings, tier: "open_weight", allowBig: true }) === "licence" ? UNKNOWN_NOT_USED : LICENCE_PASSES_OVER;
    return why && { licence: byLicence, big: SKIPPED_MARK, missing: "" }[why];
  };
  /** The words under a dimmed star's name, null for a star that works. */
  const starOff = (name: string) => whyStarIsOff(name, tryNav.pcList, tryNav.answering);
  /** A press on an installed model's star. A dimmed one saves nothing. */
  const pressStar = (entry: PullModelEntry | null, name: string) => {
    if (starOff(name) === null) void pinModelForAsk(entry, name);
  };
  // While an installed community copy is in the list, the words under it say it is not checked and which levels use it
  // (one note for each kind of copy shown).
  const copyWhy = [
    ...new Set(
      [...flatRows.flatMap((r) => (r.kind === "other" ? [r.tag] : [])), ...tryNav.pcTags].flatMap((tag) => {
        const copy = communityCopyKind(tag);
        return copy ? [communityCopyListNote(copy)] : [];
      }),
    ),
  ].join(" ");
  const rowTotal = flatRows.length + tryNav.pcTags.length; // the Deck's rows, then the "On the PC" rows

  /** Up out of the top of the box (the strip's first line): the hub's Advanced link, else Steam's own move. */
  const leaveTop = useCallback((): boolean => onMoveUpFromTop?.() ?? false, [onMoveUpFromTop]);

  /** Onto the strip's first switch (Down from Advanced): Steam's transfer onto the strip, then a plain move inside it. */
  const toStrip = (): boolean => {
    if (!handRingTo(stripNavRef)) return false;
    stripApi.current?.focusStop(null);
    return true;
  };
  useEffect(() => {
    if (!downFromAboveRef) return;
    downFromAboveRef.current = toStrip;
    return () => {
      downFromAboveRef.current = null;
    };
  });
  /** Up from the switch row or the first row: onto the strip's last line, the stop nearest `near`. False leaves it to the caller. */
  const toStripBottom = (near: HTMLElement | null): boolean => {
    if (!handRingTo(stripNavRef)) return false;
    stripApi.current?.focusBottomNear(near);
    return true;
  };

  /** The folded words, and B while they are open: it may come from the list, so the ring crosses by Steam's transfer first. */
  const wordsFold = usePullModelWordsFold(() => {
    handRingTo(stripNavRef);
    stripApi.current?.focusStop(FOLD);
  });

  /**
   * Up out of the first row: the try-order switch above the list, else the strip, else the Advanced link. The list
   * goes back to its top first: walking down leaves it scrolled, and a first model left half under the sticky
   * column-header row is what the Deck shows otherwise (workshop:test-evidence/plan79-P79-M9-MODELS-BOX-TOP.json).
   */
  const leaveListUp = useCallback((): boolean => {
    if (listRef.current) listRef.current.scrollTop = 0;
    return tryNav.focusSwitch() || toStripBottom(null) || leaveTop();
  }, [leaveTop, tryNav.focusSwitch]);

  const findModalFooterButton = useCallback((labelPrefix: string): HTMLElement | null => {
    const shell = shellRef.current;
    if (!shell) return null;
    const prefix = labelPrefix.trim().toLowerCase();
    let parent: HTMLElement | null = shell.parentElement;
    for (let depth = 0; depth < 24 && parent; depth++) {
      const matches: HTMLElement[] = [];
      for (const btn of parent.querySelectorAll("button, [role=\"button\"]")) {
        const el = btn as HTMLElement;
        if (shell.contains(el)) continue;
        const text = el.textContent?.trim().toLowerCase() ?? "";
        if (text === prefix || text.startsWith(prefix)) matches.push(el);
      }
      if (matches.length) return matches[matches.length - 1];
      parent = parent.parentElement;
    }
    return null;
  }, []);

  const focusRowCell = useCallback((rowIndex: number, cell: "select" | "delete"): boolean => {
    if (!rowTotal) return false;
    const i = Math.max(0, Math.min(rowIndex, rowTotal - 1));
    const target =
      cell === "select" ? selectCellRefs.current[i] : deleteCellRefs.current[i];
    if (!target) return false;
    target.focus();
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
    // The Deck's scroll leaves a row that is partly under the sticky header where it is (pullModelsListClearance.ts).
    clearListHeader(target, i === 0);
    return true;
  }, [rowTotal, clearListHeader]);

  const focusNextRowSelect = useCallback(
    (fromIndex: number): boolean => {
      for (let j = fromIndex + 1; j < rowTotal; j++) {
        if (selectCellRefs.current[j]) return focusRowCell(j, "select");
      }
      return false;
    },
    [rowTotal, focusRowCell]
  );

  const focusPrevRowSelect = useCallback(
    (fromIndex: number): boolean => {
      for (let j = fromIndex - 1; j >= 0; j--) {
        if (selectCellRefs.current[j]) return focusRowCell(j, "select");
      }
      return false;
    },
    [focusRowCell]
  );

  const focusFooterPull = useCallback((): boolean => {
    const pull = footerPullRef.current ?? findModalFooterButton("pull selected");
    if (pull) {
      pull.focus();
      pull.scrollIntoView({ block: "nearest", inline: "nearest" });
      return true;
    }
    return false;
  }, [findModalFooterButton]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      footerPullRef.current = findModalFooterButton("pull selected");
    });
    return () => window.cancelAnimationFrame(id);
  }, [findModalFooterButton, selectedTags.size, pullBusy]);

  const rowNavHandlers = useCallback(
    (rowIndex: number, cell: "select" | "delete", installed: boolean) => ({
      onMoveUp: () => {
        if (cell === "delete") {
          if (focusPrevRowSelect(rowIndex)) return true;
          return leaveListUp();
        }
        if (focusPrevRowSelect(rowIndex)) return true;
        return leaveListUp();
      },
      onMoveDown: () => {
        if (focusNextRowSelect(rowIndex)) return true;
        /*
         * The last row hands Down back to Steam, which carries the ring out of this panel to the
         * dialog's own footer (Done, or Pull selected once something is queued), as in any Decky
         * dialog. Looking the footer up by the label "Pull selected", focusing it with a plain DOM
         * focus and swallowing the press either way does not work: inside the AI models hub that button
         * reads "Done" until something is queued, so nothing is found and Down goes nowhere; a
         * plain focus() does not carry the ring into another container in any case. Measured on the
         * Deck: Down stopped on the last model row with Done fully on screen below it
         * (workshop:test-evidence/plan64-MODELS-HUB-RETURN-01.json).
         */
        return false;
      },
      onMoveRight: () => {
        if (cell === "select" && installed) return tryNav.focusPlaceUp(rowIndex) || focusRowCell(rowIndex, "delete");
        return false;
      },
      onMoveLeft: () => {
        if (cell === "delete") return tryNav.focusPlaceDown(rowIndex) || focusRowCell(rowIndex, "select");
        // Nothing sits to the left of a star (the filters are above the list): the press is held.
        return true;
      },
    }),
    [leaveListUp, focusNextRowSelect, focusPrevRowSelect, focusRowCell, tryNav]
  );

  const recommendedEntries = useMemo(
    // While "Open source only" is on, only what it allows: without this the box suggested a model its own list
    // draws dimmed and marks "Research only", and Ask would not use it.
    () => recommendPullModelsForGaps(installedTags, { fossOnly: modelPolicyTier === "open_source_only", limit: 4, catalog: mergedCatalog }),
    [installedTags, mergedCatalog, modelPolicyTier]
  );

  /**
   * A on any control on this screen must run that control's own action and stop there, the same
   * as its `onClick` already does for a mouse -- this screen is a confirm box with its own OK, and
   * Steam delivers A through `onOKButton`, never a DOM click, so a control with only `onClick`
   * loses every A press straight to that OK, closing the whole screen instead of doing anything.
   * Every one of the affected controls wants the identical two-line wrapper, so it is written once
   * rather than inline at each (the filter strip gets it as a prop).
   */
  const okButtonRuns = (fn: () => void) => (evt: { stopPropagation: () => void }) => {
    evt.stopPropagation();
    fn();
  };

  /** Down past the try-order switch: the first table row. */
  const moveDownPastSwitch = (): boolean => focusRowCell(0, "select") || focusFooterPull();
  /** Up from the try-order switch: the strip's last line, else the Advanced link. */
  const moveUpFromSwitch = (): boolean => toStripBottom(tryNav.switchChip()) || leaveTop();
  /** Down from the strip: the try-order switch if there is one, else the first row by Steam's transfer onto the list. False leaves it to Steam (Done). */
  const downFromStrip = (): boolean => {
    if (tryNav.enterSwitch()) return true;
    if (!rowTotal || !handRingTo(listNavRef)) return false;
    return focusRowCell(0, "select");
  };
  const tryCell = (tag: string, rowIndex: number, installed: boolean) =>
    tryNav.cell({
      tag, rowIndex, installed, okButtonRuns,
      nav: rowNavHandlers(rowIndex, "select", installed),
      goSelect: () => focusRowCell(rowIndex, "select"),
      goDelete: () => focusRowCell(rowIndex, "delete"),
    });

  // Lifted into usePullModelTier2Confirm. It must stay at exactly this point in the hook list:
  // React matches hooks by the order they run, not by name.
  const { completeNestedModalClose, confirmOpenWeightTierIfNeeded } = usePullModelTier2Confirm({
    modelPolicyTier,
    onApplyTier2Policy,
    onBeforeNestedDeckyModal,
    onCompleteNestedDeckyModalClose,
    openWeightTierConfirmedRef,
  });

  // Lifted into usePullModelToggleSelection. It must stay at exactly this point in the hook
  // list: React matches hooks by the order they run, not by name.
  const { toggleSelected } = usePullModelToggleSelection({
    whyUnknown: deckKnown ? null : deckList === "silent" ? (deckFailure.broken ? DECK_BROKEN_WHY : DECK_SILENT_WHY) : DECK_ASKING_WHY,
    installedTags,
    liveSizeGbByTag,
    completeNestedModalClose,
    onBeforeNestedDeckyModal,
    confirmOpenWeightTierIfNeeded,
    setSelectedTags,
    stretchConfirmedRef,
  });

  // Lifted into usePullModelPinForAsk. It must stay at exactly this point in the hook list:
  // React matches hooks by the order they run, not by name.
  const { pinModelForAsk } = usePullModelPinForAsk({ whyPassedOver, pinnedAskTag: askTag, setPinBusyTag, setPinnedAskTag });

  // Lifted into usePullModelDeleteConfirm. It must stay at exactly this point in the hook list:
  // React matches hooks by the order they run, not by name.
  const { confirmDelete } = usePullModelDeleteConfirm({
    focusRemoveControl: focusAndReveal,
    enterList: () => handRingTo(listNavRef),
    activeRoutingTag,
    onBeforeNestedDeckyModal,
    completeNestedModalClose,
    refreshInstalledAndMeta,
    setSelectedTags, setInstalledTags,
    setDeleteBusyTag,
  });

  // Lifted into usePullModelSubmitSelected. It must stay at exactly this point in the hook list:
  // React matches hooks by the order they run, not by name.
  const { onPullSelected } = usePullModelSubmitSelected({
    selectedTags,
    modelPolicyTier,
    mergedCatalog,
    onApplyTier2Policy,
    completeNestedModalClose,
    onBeforeNestedDeckyModal,
    onPullAccepted,
    setPullBusy,
    openWeightTierConfirmedRef,
  });

  const bindSelectRef =
    (rowIndex: number): RefCallback<HTMLElement> =>
    (el) => {
      selectCellRefs.current[rowIndex] = el;
    };

  const bindDeleteRef =
    (rowIndex: number, tag: string): RefCallback<HTMLElement> =>
    (el) => {
      deleteCellRefs.current[rowIndex] = el;
      if (el) el.tabIndex = -1;
      // By model name, outside this component, so the Remove box can hand the ring back to the row
      // even when this screen was drawn again while the box was open (pullModelsRemoveReturn.ts).
      registerRemoveControl(tag, el);
    };

  const renderCatalogRow = (entry: PullModelEntry, rowIndex: number) => {
    const installed = isTagInstalled(entry.tag, installedTags);
    const selected = selectedTags.has(entry.tag);
    const sizeGb = resolveRowSizeGb(entry, liveSizeGbByTag);
    // What Ollama calls it ("llava-phi3:latest" for the catalogue's "llava-phi3"): what the star and Remove act on.
    const name = installedNameOf(entry.tag, installedTags);
    const inUse = activeRoutingTag === entry.tag || activeRoutingTag === name;
    const deleteDisabled = inUse || deleteBusyTag === name;
    const navSelect = rowNavHandlers(rowIndex, "select", installed);
    const navDelete = rowNavHandlers(rowIndex, "delete", installed);
    // Outside the licence setting: still listed (and an installed one is always listed), but dimmed.
    const outsideLicence = !entryMatchesLicenceTier(entry, modelPolicyTier);
    // In the list, but bonsAI does not know its licence: only the Advanced switch lets Ask use it.
    const notUsed = installed && outsideLicence && !entryMatchesLicenceTier(entry, "open_weight");
    const rowClass = [
      "bonsai-pullmodels-table-row",
      "bonsai-pullmodels-table-row--data",
      installed ? "bonsai-pullmodels-table-row--installed" : "",
      isDeckDailyPullModel(entry) ? "" : "bonsai-pullmodels-table-row--stretch",
      entry.needsPc ? "bonsai-pullmodels-table-row--big" : "",
      outsideLicence ? "bonsai-pullmodels-table-row--dim" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const pinned = askTag === name;
    const starWhy = installed ? starOff(name) : null;
    const isNew = installed && isRecentPullModelTag(pullRecord, name, Date.now());

    return (
      <div
        key={entry.tag}
        className={rowClass}
        role="row"
        data-row-index={rowIndex}
        title={outsideLicence ? LICENCE_PASSES_OVER : undefined}
      >
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--pull" role="cell">
          {installed ? (
            <Button
              ref={bindSelectRef(rowIndex)}
              focusable
              className={`bonsai-pullmodels-slot bonsai-pullmodels-slot--installed${pinned ? " bonsai-pullmodels-slot--pinned" : ""}`}
              disabled={pinBusyTag === name}
              aria-disabled={starWhy !== null || pinBusyTag === name}
              aria-label={pinned ? `${entry.tag} is used for Ask` : `Use ${entry.tag} for Ask`}
              onClick={(ev) => {
                ev.stopPropagation();
                ev.preventDefault();
                pressStar(entry, name);
              }}
              {...({
                ...navSelect,
                onOKButton: okButtonRuns(() => pressStar(entry, name)),
              } as unknown as Record<string, unknown>)}
            >
              {pinned ? "★" : "☆"}
            </Button>
          ) : (
            <Button
              ref={bindSelectRef(rowIndex)}
              focusable
              className={`bonsai-pullmodels-slot${selected ? " bonsai-pullmodels-slot--selected" : ""}${deckKnown ? "" : " bonsai-pullmodels-slot--unknown"}`}
              onClick={(ev) => toggleSelected(entry, ev)}
              aria-disabled={!deckKnown}
              aria-label={!deckKnown ? `Not known if ${entry.tag} is installed` : selected ? `Deselect ${entry.tag}` : `Select ${entry.tag} to pull`}
              {...({
                ...navSelect,
                onOKButton: okButtonRuns(() => toggleSelected(entry)),
              } as unknown as Record<string, unknown>)}
            >
              {!deckKnown ? "?" : selected ? "✔" : ""}
            </Button>
          )}
        </div>
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--model" role="cell">
          <span className="bonsai-pullmodels-model-line">
            <PullModelNameCell name={`${entry.tag}${isDeprioritizedOllamaTag(entry.tag) ? " !" : ""}`} isNew={isNew} starWhy={starWhy} />
            <PullModelLicenceSlot entry={entry} />
          </span>
        </div>
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--muted bonsai-pullmodels-col--size" role="cell">
          {formatSizeGb(sizeGb)}
          {entry.needsPc ? (
            <em className="bonsai-pullmodels-size-note bonsai-pullmodels-size-note--big">too big for this Deck</em>
          ) : !isDeckDailyPullModel(entry) ? (
            <em className="bonsai-pullmodels-size-note">slow on a Deck</em>
          ) : null}
        </div>
        <div
          className={`bonsai-pullmodels-col bonsai-pullmodels-col--muted bonsai-pullmodels-col--modes${notUsed ? " bonsai-pullmodels-col--unknown" : ""}`}
          role="cell"
          title={formatPullModelTags(entry.tags)}
        >
          {notUsed ? UNKNOWN_NOT_USED : formatPullModelTagsPlain(entry.tags)}
        </div>
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--stars" role="cell">
          {formatGtaStars(entry.rating)}
        </div>
        {tryCell(entry.tag, rowIndex, installed)}
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--del" role="cell">
          {installed ? (
            <Button
              ref={bindDeleteRef(rowIndex, name)}
              focusable={false}
              className="bonsai-pullmodels-delete-btn"
              disabled={deleteDisabled}
              aria-disabled={deleteDisabled}
              aria-label={
                inUse
                  ? "Wait for the answer to finish before removing this one."
                  : "Remove from Deck"
              }
              onClick={(ev) => {
                ev.preventDefault();
                confirmDelete(name, sizeGb);
              }}
              {...({
                ...navDelete,
                onOKButton: okButtonRuns(() => {
                  if (!deleteDisabled) confirmDelete(name, sizeGb);
                }),
              } as unknown as Record<string, unknown>)}
            >
              X
            </Button>
          ) : null}
        </div>
      </div>
    );
  };

  const renderOtherRow = (tag: string, rowIndex: number) => {
    const sizeGb = liveSizeGbByTag[tag] ?? 0;
    const deleteDisabled = Boolean(activeRoutingTag && activeRoutingTag === tag) || deleteBusyTag === tag;
    const navDelete = rowNavHandlers(rowIndex, "delete", true);
    const pinned = askTag === tag;
    const isNew = isRecentPullModelTag(pullRecord, tag, Date.now());
    /* An embedding model is installed to serve the knowledge base and can never answer a
       question, so pinning one for Ask would point it at something that cannot reply. The button
       stays present and focusable rather than being dropped: removing it would change the row's
       D-pad path, and a focus regression is a worse trade than a button that explains itself. */
    const embeddingOnly = isEmbeddingOnlyTag(tag);
    const starWhy = embeddingOnly ? null : starOff(tag);
    // A community copy carries the "Community copy" tag and is dimmed where the licence setting passes it over.
    const copyKind = communityCopyKind(tag);
    const copyPassedOver = copyKind !== null && communityCopyPassedOver(copyKind, modelPolicyTier);
    const unknownWords = unknownModelWords(tag, modelPolicyTier);
    const dim = copyPassedOver || unknownWords === UNKNOWN_NOT_USED;

    return (
      <div
        key={`other-${tag}`}
        className={`bonsai-pullmodels-table-row bonsai-pullmodels-table-row--data bonsai-pullmodels-table-row--installed${dim ? " bonsai-pullmodels-table-row--dim" : ""}`}
        role="row"
        data-row-index={rowIndex}
        title={copyPassedOver && copyKind ? communityCopyListNote(copyKind) : undefined}
      >
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--pull" role="cell">
          <Button
            ref={bindSelectRef(rowIndex)}
            focusable
            className={`bonsai-pullmodels-slot bonsai-pullmodels-slot--installed${pinned ? " bonsai-pullmodels-slot--pinned" : ""}`}
            disabled={pinBusyTag === tag}
            aria-disabled={starWhy !== null || pinBusyTag === tag}
            aria-label={
              embeddingOnly
                ? `${tag} cannot answer questions, so it cannot be used for Ask`
                : pinned
                  ? `${tag} is used for Ask`
                  : `Use ${tag} for Ask`
            }
            onClick={(ev) => {
              ev.stopPropagation();
              ev.preventDefault();
              if (embeddingOnly) return;
              pressStar(null, tag);
            }}
            {...({
              ...rowNavHandlers(rowIndex, "select", true),
              onOKButton: okButtonRuns(() => {
                if (embeddingOnly) return;
                pressStar(null, tag);
              }),
            } as unknown as Record<string, unknown>)}
          >
            {embeddingOnly ? "—" : pinned ? "★" : "☆"}
          </Button>
        </div>
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--model" role="cell">
          <span className="bonsai-pullmodels-model-line">
            <PullModelNameCell name={tag} isNew={isNew} starWhy={starWhy} />
            {copyKind ? <PullModelCommunityCopySlot /> : <span className="bonsai-pullmodels-foss-slot" aria-hidden={true} />}
          </span>
        </div>
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--muted bonsai-pullmodels-col--size" role="cell">
          {sizeGb > 0 ? formatSizeGb(sizeGb) : "?"}
        </div>
        <div className={`bonsai-pullmodels-col bonsai-pullmodels-col--muted bonsai-pullmodels-col--modes${unknownWords ? " bonsai-pullmodels-col--unknown" : ""}`} role="cell">
          {unknownWords ?? "Other"}
        </div>
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--stars" role="cell">—</div>
        {tryCell(tag, rowIndex, true)}
        <div className="bonsai-pullmodels-col bonsai-pullmodels-col--del" role="cell">
          <Button
            ref={bindDeleteRef(rowIndex, tag)}
            focusable={false}
            className="bonsai-pullmodels-delete-btn"
            disabled={deleteDisabled}
            aria-disabled={deleteDisabled}
            aria-label={
              deleteDisabled && activeRoutingTag === tag
                ? "Wait for the answer to finish before removing this one."
                : "Remove from Deck"
            }
            onClick={(ev) => {
              ev.preventDefault();
              confirmDelete(tag, sizeGb);
            }}
            {...({
              ...navDelete,
              onOKButton: okButtonRuns(() => {
                if (!deleteDisabled) confirmDelete(tag, sizeGb);
              }),
            } as unknown as Record<string, unknown>)}
          >
            X
          </Button>
        </div>
      </div>
    );
  };

  let rowCounter = 0;
  const strOKButtonText =
    selectedTags.size > 0
      ? `Pull selected (${selectedTags.size}) · ${formatSizeGb(selectedTotalGb)}`
      : "Pull selected";

  // Lifted into usePullModelEmbeddedFooterState. It must stay at exactly this point in the
  // hook list: React matches hooks by the order they run, not by name.
  usePullModelEmbeddedFooterState({
    embedded,
    onFooterStateChange,
    strOKButtonText,
    selectedTags,
    pullBusy,
    onPullSelected,
  });

  const countLine = usePullModelsCountLine(
    {
      installedWord: deckKnown ? null : deckList === "silent" ? (deckFailure.broken ? "error" : "no answer") : "checking…",
      installedCount: installedCatalogCount,
      installedGb: installedTotalGb,
      pcList: tryNav.pcList,
      pcCount: tryNav.pcModels?.count ?? null,
      pcGb: tryNav.pcModels?.totalGb ?? 0,
      queueCount: selectedTags.size,
      queueGb: selectedTotalGb,
      sizesLive: sizeSource === "live",
    },
    onCountsChange
  );

  const panelBody = (
        <BonsaiModalScope shellRef={shellRef} className="bonsai-pullmodels-shell bonsai-prose">
          {countLine}

          {/* One Focusable laid out as a column: the filter strip, the try-order switch and the list, top to bottom.
              A Down that none of them takes leaves the group for the dialog's footer (Done). B is the group's only
              while the words are open (usePullModelWordsFold.ts). */}
          <Focusable
            className="bonsai-pullmodels-main"
            flow-children="column"
            {...((wordsFold.onB ? { onCancelButton: wordsFold.onB } : {}) as Record<string, unknown>)}
          >
            <PullModelsFiltersStrip
              open={wordsFold.open}
              setOpen={wordsFold.setOpen}
              navRef={stripNavRef}
              apiRef={stripApi}
              filters={filters}
              changeFilters={changeFilters}
              tier={modelPolicyTier}
              onSelectTier={onSelectModelPolicyTier}
              matchCount={rowTotal}
              words={words}
              activeWord={activeWord}
              installedTags={installedTags}
              starterOutside={tryNav.starterInRow || !deckKnown}
              suggested={deckKnown ? recommendedEntries : []}
              selectedTags={selectedTags}
              onToggleSuggested={toggleSelected}
              pullBusy={pullBusy}
              onPullAccepted={onPullAccepted}
              focusAfterRedraw={focusAfterRedraw}
              okButtonRuns={okButtonRuns}
              downFromStrip={downFromStrip}
              upFromTop={leaveTop}
            />
            {tryNav.bar({ okButtonRuns, onMoveUp: moveUpFromSwitch, onMoveDown: moveDownPastSwitch, onAskDeck: () => void refreshInstalledAndMeta(), nested: { before: onBeforeNestedDeckyModal, complete: completeNestedModalClose } })}
            <Focusable
              ref={listRef}
              className="bonsai-pullmodels-list"
              aria-busy={loadingMeta}
              // Steam's own moves into the list (Up from Done) land without focusRowCell; clear the header and edge for them too.
              onFocus={(e: FocusEvent<HTMLElement>) => clearListHeader(e.target, false)}
              // The ring leaving the list from any stop of the last model (Down to Done): show the list's end, the words after the last row.
              onBlur={(e: FocusEvent<HTMLElement>) => showEndAfterLastRow(e.target, e.relatedTarget as Node | null)}
              {...({ navRef: listNavRef } as Record<string, unknown>)}
            >
              {rowTotal > 0 ? (
                <div className={`bonsai-pullmodels-table${tryNav.enabled ? " bonsai-pullmodels-table--try" : ""}`} role="table">
                  <PullModelsTableHeader headerRef={listHeaderRef} withTry={tryNav.enabled} />
                  <div role="rowgroup">
                    {tableSections.map((section) => (
                      <div key={section.title}>
                        {section.showTitle ? <div className="bonsai-pullmodels-group-title">{section.title}</div> : null}
                        {section.rows.map((row) => {
                          const rowIndex = rowCounter++;
                          if (row.kind === "catalog") {
                            return renderCatalogRow(row.entry, rowIndex);
                          }
                          return renderOtherRow(row.tag, rowIndex);
                        })}
                      </div>
                    ))}
                    {tryNav.pcGroup({ startIndex: rowCounter, bindSelect: bindSelectRef, nav: (i) => rowNavHandlers(i, "select", false), okButtonRuns })}
                  </div>
                </div>
              ) : (
                <div className="bonsai-pullmodels-empty">
                  <b>Nothing matches.</b> Press the picked word again, or turn a switch off.
                </div>
              )}
              {tryNav.endNote()}
              {offBigCount > 0 ? (
                <div className="bonsai-pullmodels-more-note">
                  {offBigCount} bigger {offBigCount === 1 ? "model is" : "models are"} off: turn off Fits this Deck.
                </div>
              ) : null}
              {/* After the last model, so it takes none of the list's window. */}
              <div className="bonsai-pullmodels-legend">
                Dimmed: your licence setting would not use it.{copyWhy ? ` ${copyWhy}` : ""} <i>Orange edge: slow on a Deck. Red edge: too big for this Deck.</i>
              </div>
            </Focusable>
          </Focusable>
        </BonsaiModalScope>
  );

  if (embedded) {
    return panelBody;
  }

  return (
    <ConfirmModal
      strTitle="Pull models"
      strDescription={panelBody}
      strOKButtonText={strOKButtonText}
      strCancelButtonText="Cancel"
      onOK={() => {
        if (selectedTags.size === 0 || pullBusy) return;
        void onPullSelected();
      }}
      onCancel={onCancel}
    />
  );
}
