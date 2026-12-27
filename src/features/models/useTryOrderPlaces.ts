/**
 * Title: The AI models box's try-order places
 *
 * Purpose: Gives the Browse screen in the AI models box what it needs to show each installed model's
 * place in the order bonsAI tries them in, for text questions or for questions with a picture, and
 * to move a model one place up or down. It works out which computer's models count (this Deck's own,
 * or the PC the AI runs on), reads the saved order fresh from disk, and saves every change at once.
 *
 * Used for: PullModelsModal.tsx (through usePullModelTryNav in PullModelsTryOrder.tsx), when the box
 * is opened with the AI-on-this-Deck choice and PC address it needs to know about.
 *
 * Solves: One place for the rules both try orders (text and picture) share, so no screen of its own repeats a
 * connection test, a fresh read of the saved order and a save. Those rules: the answering computer's list, a note-search model never gets a place, a move starts from
 * the order on disk now (so a star pressed meanwhile is not undone), and a save also patches the
 * session snapshot Decky restores from when a popup closes.
 *
 * Does not: Draw the switch or the buttons, or decide which rows the table shows. A model the table's
 * filters hide keeps its place; placeCountHidden() only counts them. It does not undo a move on Cancel:
 * a place change is saved the moment it is made, like the star beside it.
 *
 * Gotchas:
 * - With the AI on a PC the box's own list of installed models is the Deck's, so the list that gets
 *   places comes from one connection test to the PC instead (the Deck's list is used as it is when the
 *   AI runs on the Deck, so no second probe starts the local server twice).
 *   That test also carries each model's size (`pcSizeGbByTag`), so a PC model of 15 GB or more is
 *   marked skipped even when its name is not on the heavy list.
 * - Moves are queued one behind another: each reads the order on disk, swaps, saves, so two quick
 *   presses do not both start from the same old order.
 * - The saved order is one list for whichever computer answers. A move keeps the saved names this
 *   machine does not show (models only the other machine has), after the visible ones, so changing a
 *   place on a PC does not wipe the Deck's places and the other way round.
 * - A press changes the places on screen at once, as a best guess from the order the screen shows. What is
 *   saved is still worked out inside the queued job from a fresh read, and when the last queued job ends
 *   the screen shows what is really saved. A save that fails shows a notice, and the places go back to
 *   what is saved.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toaster } from "@decky/api";

import type { BonsaiSettings } from "../settings/bonsaiSettingsSchema";
import { bytesToGb, isEmbeddingOnlyTag } from "./pullModelCatalog";
import { patchPendingSessionSettingsSnapshot } from "../plugin-shell/bonsaiSessionSurvival";
import { errorLine } from "../../shared/failureWords";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "../../shared/deckyCall";
import { buildPickerOrder } from "./modelRoutingOrder";

export type TryOrderKind = "text" | "vision";

/** What the box needs to know about the computer that answers, and the order as the tab holds it. */
export type TryOrderHost = {
  ollamaLocalOnDeck: boolean;
  ollamaIp: string;
  /** The tab's copies of the saved orders: used only when a fresh read of the settings file fails. */
  textModelRoutingOrder: string[];
  visionModelRoutingOrder: string[];
  /** Whether Ask may try big models: with it off, a big model keeps its place but is skipped when someone asks. */
  modelAllowHighVramFallbacks: boolean;
};

/**
 * What the box knows about the models on this Deck. "asking": the first look is out; "silent": the AI did not answer;
 * "askingAgain": Try again was pressed; "known": it answered, and the list it gave stays for as long as the box is open.
 */
/** Why this Deck's AI gave no list: it is there but answers wrongly (`broken`), or nothing came; and the real error. */
export type DeckListFailure = { broken: boolean; error: string };
export const NO_FAILURE: DeckListFailure = { broken: false, error: "" };
export type DeckListState = "asking" | "silent" | "askingAgain" | "known";

type TryOrderStatus = "off" | "loading" | "ready" | "refused";

export type TryOrderPlaces = {
  status: TryOrderStatus;
  /** Plain words for a refusal, shown in the box where the places would be. */
  refusal: string | null;
  /** The real error under those words, "" when there is none (shared/failureWords.tsx draws it). */
  refusalError: string;
  /** True when the AI runs on this Deck and no model that can answer is installed on it: there is nothing to order yet. */
  noModelOnDeck: boolean;
  /** True when the AI runs on this Deck and did not answer, also while it is asked again: the row shows Try again. */
  noAnswerOnDeck: boolean;
  kind: TryOrderKind;
  setKind: (kind: TryOrderKind) => void;
  /** Every model that can be tried for this kind, first choice first (filters do not remove any). */
  order: string[];
  /** The 1-based place of a table row's model, or null when it has none in this order. */
  placeOf: (tag: string) => number | null;
  move: (tag: string, delta: -1 | 1) => Promise<void>;
  /** The saved text order as the screen knows it (a place just moved included), whichever kind is shown. */
  textOrder: string[];
  /** The models that can answer on the computer the AI runs on. */
  answering: string[];
  /** The `refreshKey` the saved orders were last read for: while it differs, a star pressed since is not in them yet. */
  readFor: string | null;
  /** True while the saved order is empty, meaning "automatic". */
  isAutomatic: boolean;
  reset: () => Promise<void>;
  /** True when the AI runs on a PC, so the list belongs to that computer. */
  onPc: boolean;
  /**
   * With the AI on a PC: how far its answer to "which models do you have" is ("refused": none came; "noAddress": none was
   * asked, because no address is typed in). Null with the AI on this Deck.
   */
  pcList: PcList["state"] | "noAddress" | null;
  /** With the AI on a PC: each of its models' size in GB, as that PC reports it (empty otherwise or when unknown). */
  pcSizeGbByTag: Record<string, number>;
  /** With the AI on a PC that answered: how many models it has (note-search ones too) and their sizes added up. */
  pcModels: { count: number; totalGb: number } | null;
};

const CONNECTION_TEST_TIMEOUT_SECONDS = 10;
const REMOTE_PROBE_EXTRA_MS = 3000;
/** A fresh read of the saved order gives up after this long and uses the tab's copy. */
const FRESH_ORDER_READ_MS = 1500;

const OFF: TryOrderPlaces = {
  status: "off",
  refusal: null,
  refusalError: "",
  noModelOnDeck: false,
  noAnswerOnDeck: false,
  kind: "text",
  setKind: () => {},
  order: [],
  placeOf: () => null,
  move: async () => {},
  textOrder: [],
  answering: [],
  readFor: null,
  isAutomatic: true,
  reset: async () => {},
  onPc: false,
  pcList: null,
  pcSizeGbByTag: {},
  pcModels: null,
};

const NO_SIZES: Record<string, number> = {};

/** The name in `order` that a table row's tag stands for, using the table's own matching rules. */
export function resolveOrderTag(tag: string, order: readonly string[]): string | null {
  if (order.includes(tag)) return tag;
  if (order.includes(`${tag}:latest`)) return `${tag}:latest`;
  return order.find((o) => o.startsWith(`${tag}:`)) ?? null;
}

/** How many places in `order` no tag in `shownTags` stands for (the ones the filters hide). */
export function placeCountHidden(order: readonly string[], shownTags: readonly string[]): number {
  const shown = new Set<string>();
  for (const t of shownTags) {
    const hit = resolveOrderTag(t, order);
    if (hit) shown.add(hit);
  }
  return order.length - shown.size;
}

const orderKey = (kind: TryOrderKind) => (kind === "vision" ? "vision_model_routing_order" : "text_model_routing_order");

/** The saved order as the settings file holds it now, or null when it cannot be read in time. */
async function readSavedOrderFresh(kind: TryOrderKind): Promise<string[] | null> {
  try {
    const saved = await callDeckyWithTimeout<[], BonsaiSettings>("load_settings", [], FRESH_ORDER_READ_MS);
    const order = saved[orderKey(kind)];
    return Array.isArray(order) ? order : null;
  } catch {
    return null;
  }
}

/** Writes one order, and tells the session snapshot Decky restores from when a popup closes. */
async function saveOrder(kind: TryOrderKind, rawOrder: string[]): Promise<void> {
  // Last line of defence: a note-search model never reaches the saved answer order.
  const order = rawOrder.filter((t) => !isEmbeddingOnlyTag(t));
  await callDeckyWithTimeout<[Partial<BonsaiSettings>], unknown>(
    "save_settings",
    [{ [orderKey(kind)]: order } as Partial<BonsaiSettings>],
    DECKY_RPC_TIMEOUT_MS,
  );
  patchPendingSessionSettingsSnapshot(
    kind === "vision" ? { visionModelRoutingOrder: order } : { textModelRoutingOrder: order },
  );
}

/**
 * The list to save after moving `tag` one place, worked out from `savedList` (the order as it is known
 * now), or null when the model has no place or is already at that end. The names this machine does not
 * show (the other machine's models) stay after the visible ones.
 */
function orderAfterMove(
  kind: TryOrderKind,
  installed: string[],
  savedList: string[],
  tag: string,
  delta: -1 | 1,
): string[] | null {
  const current = buildPickerOrder(kind, installed, savedList);
  const name = resolveOrderTag(tag, current);
  if (!name) return null;
  const from = current.indexOf(name);
  const to = from + delta;
  if (to < 0 || to >= current.length) return null;
  const next = [...current];
  [next[from], next[to]] = [next[to], next[from]];
  // The saved list is shared by the Deck and a PC: names this machine does not show (a model only
  // the other machine has) keep their relative order after the visible ones instead of being wiped.
  const unseen = savedList.filter((t) => t.trim() && !current.includes(t) && !next.includes(t));
  return [...next, ...unseen];
}

type PcList = { state: "loading" } | { state: "ready"; models: string[]; sizesGb: Record<string, number> } | { state: "refused"; message: string; error: string };

/**
 * In: the host choice (undefined switches the feature off), the box's own set of models installed on
 * this Deck, whether it is still listing them and whether this Deck's AI answered at all (`deckList`), and a key that changes when the star moved a model
 * to the front (so the places are read again).
 * Out: the places for the current kind, the move and reset functions, and a status the box draws from.
 * Can go wrong: a PC that cannot be reached, no PC address, or no installed answering model are all
 * "refused" with words for the box; a failed save shows a notice and leaves the places alone.
 */
export function useTryOrderPlaces(a: {
  host: TryOrderHost | undefined;
  deckInstalled: Set<string>;
  deckLoading: boolean;
  deckList?: DeckListState;
  deckFailure?: DeckListFailure;
  refreshKey: string | null;
}): TryOrderPlaces {
  const { host, deckInstalled, deckLoading, deckList = "known", deckFailure = NO_FAILURE, refreshKey } = a;
  const enabled = Boolean(host);
  const onPc = Boolean(host && !host.ollamaLocalOnDeck);
  const pcAddress = host && !host.ollamaLocalOnDeck ? host.ollamaIp.trim() : "";

  const [kind, setKind] = useState<TryOrderKind>("text");
  const [saved, setSaved] = useState<Record<TryOrderKind, string[]>>({
    text: host?.textModelRoutingOrder ?? [],
    vision: host?.visionModelRoutingOrder ?? [],
  });
  const savedRef = useRef(saved);
  savedRef.current = saved;
  // What a press just did on screen, kept until the last queued save has ended (see `move`). It is a guess
  // from what the screen knew; `saved` is what is really on disk.
  const [guess, setGuess] = useState<Partial<Record<TryOrderKind, string[]>>>({});
  const guessRef = useRef(guess);
  const pressesOutRef = useRef(0);
  const shown = { ...saved, ...guess };
  const [pc, setPc] = useState<PcList>({ state: "loading" });

  const [readFor, setReadFor] = useState<string | null>(null);
  // Read both saved orders as the box opens, and again whenever the star moved a model.
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void Promise.all([readSavedOrderFresh("text"), readSavedOrderFresh("vision")]).then(([text, vision]) => {
      if (cancelled) return;
      setSaved((prev) => ({ text: text ?? prev.text, vision: vision ?? prev.vision }));
      setReadFor(refreshKey);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, refreshKey]);

  // With the AI on a PC, ask that computer which models it has (one connection test).
  useEffect(() => {
    if (!onPc) return;
    if (!pcAddress) {
      setPc({
        state: "refused",
        message: "No Ollama host. Enter a PC address on the AI tab first, or turn on Run the AI on this Deck.",
        error: "",
      });
      return;
    }
    let cancelled = false;
    setPc({ state: "loading" });
    callDeckyWithTimeout<
      [string, number],
      { reachable?: boolean; models?: string[]; model_sizes?: Record<string, number>; error?: string; real_error?: string }
    >(
      "test_ollama_connection",
      [pcAddress, CONNECTION_TEST_TIMEOUT_SECONDS],
      CONNECTION_TEST_TIMEOUT_SECONDS * 1000 + REMOTE_PROBE_EXTRA_MS,
    )
      .then((res) => {
        if (cancelled) return;
        if (res.reachable && Array.isArray(res.models)) {
          // The PC's own sizes: the 15 GB rule cannot mark a big model it has no size for.
          const sizesGb: Record<string, number> = {};
          for (const [tag, bytes] of Object.entries(res.model_sizes ?? {})) {
            if (typeof bytes === "number" && bytes > 0) sizesGb[tag] = bytesToGb(bytes);
          }
          setPc({ state: "ready", models: res.models, sizesGb });
        }
        else setPc({ state: "refused", message: `Could not list models. ${res.error ?? "The PC did not answer."}`, error: res.real_error ?? "" });
      })
      .catch((e: unknown) => {
        if (!cancelled) setPc({ state: "refused", message: "Could not list models. The PC did not answer.", error: errorLine(formatDeckyRpcError(e)) });
      });
    return () => {
      cancelled = true;
    };
  }, [onPc, pcAddress]);

  const installed = useMemo(() => {
    const list = onPc ? (pc.state === "ready" ? pc.models : []) : Array.from(deckInstalled);
    // Note-search models cannot answer, so they are not choices for an answer order.
    return list.filter((t) => Boolean(t) && !isEmbeddingOnlyTag(t));
  }, [onPc, pc, deckInstalled]);
  const installedRef = useRef(installed);
  installedRef.current = installed;

  const order = useMemo(() => buildPickerOrder(kind, installed, shown[kind]), [kind, installed, saved, guess]);

  let status: TryOrderStatus = "ready";
  let refusal: string | null = null;
  let refusalError = "";
  const noAnswerOnDeck = enabled && !onPc && (deckList === "silent" || deckList === "askingAgain");
  if (!enabled) status = "off";
  else if (onPc && pc.state === "refused") {
    status = "refused";
    refusal = pc.message;
    refusalError = pc.error;
  } else if (noAnswerOnDeck && deckList === "silent") {
    // Before the loading line: the sizes may still be on their way when the silence is already known.
    status = "refused";
    refusal = deckFailure.broken ? "The AI on this Deck answers with an error." : "The AI on this Deck did not answer. It may be off.";
    refusalError = deckFailure.error;
  } else if (onPc ? pc.state === "loading" : deckLoading || deckList !== "known") status = "loading";
  else if (installed.length === 0) {
    status = "refused";
    // On this Deck the line stands beside the starter set's button, which takes the place of the order's own buttons.
    refusal = onPc
      ? 'No installed models. Pull an answering model below (or Install the starter set, under "Pick a word or type a name").'
      : "No AI model is installed yet. This downloads one that can chat, read screenshots and plan.";
  }

  const placeOf = useCallback(
    (tag: string): number | null => {
      const hit = resolveOrderTag(tag, order);
      return hit ? order.indexOf(hit) + 1 : null;
    },
    [order],
  );

  // Moves wait for the one before them, so each starts from the order the last one saved.
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const enqueue = useCallback((job: () => Promise<void>) => {
    queueRef.current = queueRef.current.then(job).catch((e: unknown) => {
      toaster.toast({ title: "Could not save the order", body: formatDeckyRpcError(e), duration: 5000 });
    });
    return queueRef.current;
  }, []);

  const move = useCallback(
    (tag: string, delta: -1 | 1) => {
      // At the press: show the move from the order the screen shows (earlier presses included).
      const shownNow = guessRef.current[kind] ?? savedRef.current[kind];
      const quick = orderAfterMove(kind, installedRef.current, shownNow, tag, delta);
      pressesOutRef.current += 1;
      if (quick) {
        guessRef.current = { ...guessRef.current, [kind]: quick };
        setGuess(guessRef.current);
      }
      return enqueue(async () => {
        try {
          const fresh = (await readSavedOrderFresh(kind)) ?? savedRef.current[kind];
          const toSave = orderAfterMove(kind, installedRef.current, fresh, tag, delta);
          if (!toSave) return;
          await saveOrder(kind, toSave);
          setSaved((prev) => ({ ...prev, [kind]: toSave }));
        } finally {
          // The last press out lets the screen show what is really saved (also after a failed save).
          pressesOutRef.current -= 1;
          if (pressesOutRef.current === 0) {
            guessRef.current = {};
            setGuess({});
          }
        }
      });
    },
    [enqueue, kind],
  );

  const reset = useCallback(
    () =>
      enqueue(async () => {
        const fresh = (await readSavedOrderFresh(kind)) ?? savedRef.current[kind];
        if (fresh.length === 0) return;
        await saveOrder(kind, []);
        setSaved((prev) => ({ ...prev, [kind]: [] }));
      }),
    [enqueue, kind],
  );

  if (!enabled) return OFF;
  const pcSizeGbByTag = onPc && pc.state === "ready" ? pc.sizesGb : NO_SIZES;
  return {
    status,
    refusal,
    refusalError,
    noModelOnDeck: status === "refused" && !onPc && !noAnswerOnDeck,
    noAnswerOnDeck,
    kind,
    setKind,
    order,
    placeOf,
    move,
    textOrder: shown.text,
    answering: installed,
    readFor,
    isAutomatic: shown[kind].length === 0,
    reset,
    onPc,
    pcList: !onPc ? null : pcAddress ? pc.state : "noAddress",
    pcSizeGbByTag,
    pcModels:
      onPc && pc.state === "ready"
        ? { count: pc.models.length, totalGb: Object.values(pc.sizesGb).reduce((sum, gb) => sum + gb, 0) }
        : null,
  };
}
