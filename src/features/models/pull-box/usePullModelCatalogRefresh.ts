/**
 * Title: Pull models — refreshing installed tags and catalog metadata
 *
 * Purpose: Owns the round trip that learns which tags are actually on this Deck (a connection test
 * against local Ollama) and how big each catalog tag is (live size metadata), run one after the
 * other and run once on mount, plus `focusAfterRedraw`, which a few other pieces of the screen use to move the
 * ring onto something their own state change is about to draw.
 *
 * Used for: PullModelsModal.tsx's own mount effect (there is no manual Refresh button), and every other
 * hook/handler on the screen that needs to move the ring once a state change has been drawn.
 *
 * Solves: keeps the two RPCs, run one after the other, and their shared busy/error handling in one place,
 * since they always run together and always fall back to the offline catalog the same way on
 * failure. It also keeps what is known about the Deck's list (`deckList`): a Deck whose AI does not answer is
 * "silent", never a Deck with no model, and an answer that comes after the deadline is still taken.
 *
 * Does not: decide when to run — the caller's mount effect and the remove-a-model path are both
 * just calls to the returned function.
 *
 * Caution: Lifted out of PullModelsModal.tsx with the order of its own hooks unchanged, because
 * React only tolerates a fixed hook order. It is called from exactly the position the block used
 * to occupy, right after the component's own refs and right before the pinned-tag and New-badge
 * effects. Keep it there.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { toaster } from "@decky/api";
import { PULL_MODEL_CATALOG, bytesToGb } from "../pullModelCatalog";
import { OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP } from "../../settings/bonsaiSettingsSchema";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "../../../shared/deckyCall";
import { loadSavedIp } from "../../plugin-shell/pluginStorage";
import { getCatalogTags, isCatalogModelTagInList } from "./mergePullModelCatalog";
import { normalizeInstalledSet } from "./pullModelFilters";
import type { CatalogMetadataResponse, ConnectionTestResult } from "./PullModelsModal.types";
import { errorLine } from "../../../shared/failureWords";
import { NO_FAILURE, type DeckListFailure, type DeckListState } from "../useTryOrderPlaces";

const TEST_CONNECTION_TIMEOUT_SECONDS = 10;
const LOCAL_LOOPBACK_CONNECTION_TEST_RPC_EXTRA_MS = 42000;

export type UsePullModelCatalogRefreshArgs = {
  setInstalledTags: Dispatch<SetStateAction<Set<string>>>;
  setSizeSource: Dispatch<SetStateAction<"live" | "offline">>;
  setLiveSizeGbByTag: Dispatch<SetStateAction<Record<string, number>>>;
  setLoadingMeta: Dispatch<SetStateAction<boolean>>;
};

export type PullModelCatalogRefresh = {
  /** Asks which models are on this Deck, then their sizes. Asking also starts the Deck's AI when it is off (the back end does). */
  refreshInstalledAndMeta: () => Promise<void>;
  deckList: DeckListState;
  /** Why the list is "silent". */
  deckFailure: DeckListFailure;
  /** Runs `fn` right after the redraw the caller's own state change asked for (see `pendingFocusRef`). */
  focusAfterRedraw: (fn: () => void) => void;
};

/** Own the after-redraw focus move and the installed-tags/catalog-metadata refresh. */
export function usePullModelCatalogRefresh(a: UsePullModelCatalogRefreshArgs): PullModelCatalogRefresh {
  const { setInstalledTags, setSizeSource, setLiveSizeGbByTag, setLoadingMeta } = a;

  /**
   * Several places here (opening/closing the custom-tag field)
   * change state and then move the ring onto something that change draws. A move that waits
   * for the next animation frame and assumes the redraw has landed by then fails when the frame comes
   * first -- a busy machine, or a press Steam delivers outside React's own batching -- the target
   * does not exist yet, the move finds nothing, and nothing tries again: the ring lands nowhere
   * (in tests that failed about one full run in three).
   *
   * So the move is kept until the very commit the caller's state change produces, and runs in a
   * layout effect right after it: the `focusTick` bump is batched with that state change, so the
   * commit that runs the effect is the one that drew the target. An unmounted screen runs no
   * effects, which is the guard a frame-based move would need a mounted flag for.
   */
  const pendingFocusRef = useRef<(() => void) | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  useLayoutEffect(() => {
    const fn = pendingFocusRef.current;
    pendingFocusRef.current = null;
    fn?.();
  }, [focusTick]);
  function focusAfterRedraw(fn: () => void): void {
    pendingFocusRef.current = fn;
    setFocusTick((t) => t + 1);
  }

  const [deckList, setDeckList] = useState<DeckListState>("asking");
  const [deckFailure, setDeckFailure] = useState<DeckListFailure>(NO_FAILURE);
  // Looks are numbered: `latest` is the one the screen waits for, `taken` the newest one whose list is drawn. Two can be
  // out at once (Try again while a slow look is still running); a list is taken from either, a silence only from the latest.
  const lookRef = useRef({ last: 0, latest: 0, taken: 0 });

  const refreshInstalledAndMeta = useCallback(
    async () => {
      const looks = lookRef.current;
      const mine = ++looks.last;
      looks.latest = mine;
      const current = () => looks.latest === mine;
      const catalog = PULL_MODEL_CATALOG;

      const readSizes = async (installedList: string[]) => {
        try {
          const otherInstalled = installedList.filter((t) => !isCatalogModelTagInList(catalog, t));
          const metaTags = Array.from(new Set([...getCatalogTags(catalog), ...otherInstalled]));

          // The PC address this Deck last saved travels with the look: the back end trims the saved try
          // order to what the Deck holds here, and must keep a name that PC still has (it is not in the
          // saved hosts, so only the screen knows it). Without it this look undid a removal's keep.
          const meta = await callDeckyWithTimeout<[string[], string], CatalogMetadataResponse>(
            "fetch_ollama_catalog_metadata",
            [metaTags, loadSavedIp().trim()],
            DECKY_RPC_TIMEOUT_MS
          );
          if (!current()) return;
          setSizeSource(meta.source === "live" ? "live" : "offline");
          const next: Record<string, number> = {};
          for (const [tag, info] of Object.entries(meta.tags ?? {})) {
            const b = info?.size_bytes;
            if (typeof b === "number" && b > 0) next[tag] = bytesToGb(b);
          }
          setLiveSizeGbByTag(next);
        } catch (e) {
          if (current()) couldNotRefresh(e);
        } finally {
          if (current()) setLoadingMeta(false);
        }
      };
      const couldNotRefresh = (e: unknown) => {
        setSizeSource("offline");
        toaster.toast({
          title: "Could not refresh models",
          body: formatDeckyRpcError(e),
          duration: 5000,
        });
      };

      /** A list, or "Ollama is not on this Deck", which is an empty one. Null: it did not answer. */
      const listIn = (res: ConnectionTestResult): string[] | null => {
        if (res.reachable && Array.isArray(res.models)) return res.models;
        return res.not_installed ? [] : null;
      };
      const take = (list: string[]): Promise<void> | void => {
        if (mine < looks.taken) return;
        looks.taken = mine;
        looks.latest = mine;
        setInstalledTags(normalizeInstalledSet(list));
        setDeckList("known");
        return readSizes(list);
      };

      setLoadingMeta(true);
      setDeckList((was) => (was === "silent" ? "askingAgain" : was));
      try {
        // Which tags are actually on this Deck has to come before the size lookup: a model
        // installed outside the curated catalog (typed by hand, or pulled from an entry the list no longer has) still needs a real size, or the confirm-to-remove
        // box and the header's own total both undercount it as 0 -- "< 0.1 GB" for a 17 GB model,
        // as seen on the Deck (workshop:test-evidence/plan64-ROUTING-MERGE-01-top-try2.json). Sequencing
        // these two RPCs (instead of Promise.all) is the cost of asking for the right tags.
        const connRes = await callDeckyWithTimeout<[string, number], ConnectionTestResult>(
          "test_ollama_connection",
          [OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP, TEST_CONNECTION_TIMEOUT_SECONDS],
          TEST_CONNECTION_TIMEOUT_SECONDS * 1000 + LOCAL_LOOPBACK_CONNECTION_TEST_RPC_EXTRA_MS,
          (late) => {
            const list = listIn(late);
            if (list) void take(list);
          }
        );
        const list = listIn(connRes);
        if (list) {
          await take(list);
          return;
        }
        if (!current()) return;
        setDeckFailure({ broken: connRes.failure === "error" || connRes.failure === "bad_reply", error: connRes.real_error ?? "" });
        setDeckList((was) => (was === "known" ? was : "silent"));
        await readSizes([]);
      } catch (e) {
        if (!current()) return;
        // With no list yet the box itself says that there was no answer; a list that could not be read again is a notice.
        if (looks.taken > 0) couldNotRefresh(e);
        setDeckFailure({ broken: false, error: errorLine(formatDeckyRpcError(e)) });
        setDeckList((was) => (was === "known" ? was : "silent"));
        setLoadingMeta(false);
      }
    },
    []
  );

  useEffect(() => {
    void refreshInstalledAndMeta();
  }, [refreshInstalledAndMeta]);

  return { refreshInstalledAndMeta, deckList, deckFailure, focusAfterRedraw };
}
