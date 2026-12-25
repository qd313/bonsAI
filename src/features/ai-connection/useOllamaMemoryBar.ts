/**
 * Title: What the Ollama tab's memory bar says, and what A on it does
 *
 * Purpose: The state behind the thin bar under the Keep models loaded slider: how much memory the Deck's own AI
 * holds now ("AI in memory: 5.9 GB", or "Nothing loaded"), and A on it, which lets the AI go. The words are in
 * MEMORY_BAR_WORDS.
 *
 * Used for: OllamaMemoryBar.tsx, the bar itself.
 *
 * Solves: Knowing what is loaded without asking the person to press anything, and saying what a press did. When the
 * bar reads: once as it appears (it is drawn only while Waiting and memory is open, the AI runs on this Deck and this
 * tab is on screen, so appearing is "Waiting and memory opened"), and again each time the panel opens over it; every
 * 10 seconds after that while the panel shows (Decky's useQuickAccessVisible; the plugin's screen can stay built
 * while the panel is closed, and then nothing is read), which catches an answer loading the AI, the slider's time
 * running out and a game letting it go, for one quick request to the Deck's own Ollama; every 3 seconds while a
 * let-go waits for an answer to end, so "Nothing loaded" follows the answer's end within a few seconds; and once
 * more as a press's own words end. A press answers with what it did, so the bar needs no read for that.
 *
 * The Deck's whole memory: when the reading carries the Deck's
 * total (`total_bytes`) and what it can hand out at once (`free_bytes`), the hook also hands the bar a split: the AI,
 * everything else (`other_bytes`, with any game folded in: a game is never shown on its own) and free. A
 * reading without the total (an older back end, the stand-in PC) gives no split, and the bar draws the thin
 * look. A freed press moves the AI's part into free until the next reading.
 *
 * Does not: Talk to a PC's AI or take an address (both back-end methods use the Deck's own, `main.py`); show an error
 * (a failed read keeps the last reading, "Nothing loaded" before the first, and a failed press reads again); or move
 * the ring (OllamaMemoryBar.tsx and the tab do).
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useQuickAccessVisible } from "@decky/api";

import { callDeckyWithTimeout } from "../../shared/deckyCall";
import { bytesToGb } from "../models/pullModelCatalog";

/** The Deck's memory, for the bar's length: 16 GB. */
const MEMORY_BAR_FULL_GB = 16;
/** How long "Nothing was loaded" stays: 2.5 s. */
export const MEMORY_BAR_SAY_MS = 2500;
/** How long the freed line ("Freed 5.9 GB · next answer about 8 s slower") stays: 4 s. */
export const MEMORY_BAR_FREED_MS = 4000;
/** The slow reading while the bar is on screen, and the quicker one while a let-go waits for an answer. */
export const MEMORY_BAR_REFRESH_MS = 10_000;
export const MEMORY_BAR_WAITING_REFRESH_MS = 3_000;
/** A reading asks the Deck's own Ollama with a 3 s deadline; a press may also wait on the worker's 2 s sample and the unload. */
const READ_TIMEOUT_MS = 8_000;
const PRESS_TIMEOUT_MS = 30_000;

/** The bar's words. */
export const MEMORY_BAR_WORDS = {
  label: "AI in memory",
  loaded: "AI in memory: ",
  none: "Nothing loaded",
  nothingWas: "Nothing was loaded",
  freeing: "Freeing memory…",
  freed: "Freed ",
  /* "8 s" is fixed: measured on the Deck, about 9 s to the first words cold and about 1 warm, with no game. */
  freedCost: " · next answer about 8 s slower",
  answering: "The AI is answering. It will be let go when it finishes.",
} as const;

/** What the bar shows: a reading, or what a press just did. */
export type MemoryBarView =
  | { kind: "loaded"; bytes: number }
  | { kind: "none" }
  | { kind: "freeing" }
  | { kind: "freed"; bytes: number }
  | { kind: "nothingWas" }
  | { kind: "answering"; bytes: number };

type Reading = {
  reachable?: unknown;
  loaded_bytes?: unknown;
  waiting?: unknown;
  total_bytes?: unknown;
  free_bytes?: unknown;
  other_bytes?: unknown;
  game_bytes?: unknown;
  game_state?: unknown;
};
type PressReply = { state?: unknown; freed_bytes?: unknown; loaded_bytes?: unknown };

const bytesFrom = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);

/** A size as the bar writes it: GB, one decimal (5.9 GB). */
export function memoryBarGb(bytes: number): string {
  return `${bytesToGb(bytes).toFixed(1)} GB`;
}

/** The share of the rail the fill takes: what is loaded, out of the Deck's 16 GB. */
export function memoryBarFill(view: MemoryBarView): number {
  const bytes = view.kind === "loaded" || view.kind === "answering" ? view.bytes : 0;
  return Math.max(0, Math.min(1, bytesToGb(bytes) / MEMORY_BAR_FULL_GB));
}

/** What is using the Deck's memory, in bytes: the AI, everything else (any game included), free; they add up to the total. */
export type MemorySplit = { totalBytes: number; freeBytes: number; aiBytes: number; otherBytes: number };

/**
 * The split a reading carries, or null when it has no total or no free figure (today's bar then). The game is always
 * folded into everything else, whatever `game_state` says: its own number is never shown.
 */
function splitOfReading(r: Reading): MemorySplit | null {
  const totalBytes = bytesFrom(r.total_bytes);
  const free = r.free_bytes;
  if (!totalBytes || typeof free !== "number" || !Number.isFinite(free) || free < 0) return null;
  const freeBytes = Math.min(free, totalBytes);
  const aiBytes = bytesFrom(r.loaded_bytes);
  const other = typeof r.other_bytes === "number" && Number.isFinite(r.other_bytes) ? Math.max(0, r.other_bytes) : Math.max(0, totalBytes - freeBytes - aiBytes);
  return { totalBytes, freeBytes, aiBytes, otherBytes: other + bytesFrom(r.game_bytes) };
}

function viewOfReading(r: Reading): MemoryBarView {
  const bytes = bytesFrom(r.loaded_bytes);
  if (!bytes) return { kind: "none" };
  return r.waiting === true ? { kind: "answering", bytes } : { kind: "loaded", bytes };
}

export type OllamaMemoryBarState = {
  view: MemoryBarView;
  /** What is using the Deck's memory, when the reading says; null draws today's bar. */
  split: MemorySplit | null;
  /** True from a press on a loaded bar until its answer: the fill empties at the press itself. */
  emptying: boolean;
  press: () => void;
};

/** The bar's reading and its press. `hostRef` is the bar's own element: its page says whether it is on view. */
export function useOllamaMemoryBar(hostRef: RefObject<HTMLElement | null>): OllamaMemoryBarState {
  const [view, setView] = useState<MemoryBarView>({ kind: "none" });
  const [split, setSplit] = useState<MemorySplit | null>(null);
  const splitRef = useRef(split);
  splitRef.current = split;
  const [emptying, setEmptying] = useState(false);
  const viewRef = useRef(view);
  viewRef.current = view;
  const alive = useRef(true);
  /* A press's answer is on its way, or its words are showing: readings wait until both are done. */
  const pressing = useRef(false);
  const saying = useRef(false);
  const sayTimer = useRef<number | undefined>(undefined);

  const read = useCallback(async () => {
    try {
      const r = await callDeckyWithTimeout<[], Reading>("get_ollama_memory_in_use", [], READ_TIMEOUT_MS);
      if (alive.current && !pressing.current && !saying.current) {
        setView(viewOfReading(r ?? {}));
        setSplit(splitOfReading(r ?? {}));
      }
    } catch {
      /* the last reading stays: a failed read never shows an error */
    }
  }, []);

  /* A press's words, for a moment, then "Nothing loaded" at once and a fresh reading. */
  const say = useCallback(
    (shown: MemoryBarView, ms: number) => {
      saying.current = true;
      setView(shown);
      window.clearTimeout(sayTimer.current);
      sayTimer.current = window.setTimeout(() => {
        saying.current = false;
        if (!alive.current) return;
        setView({ kind: "none" });
        void read();
      }, ms);
    },
    [read],
  );

  const settle = useCallback(
    (reply: PressReply, before: MemoryBarView) => {
      pressing.current = false;
      setEmptying(false);
      if (reply.state === "let_go") {
        /* The AI's part is free memory now, until the next reading. */
        setSplit((s) => (s ? { ...s, freeBytes: Math.min(s.totalBytes, s.freeBytes + s.aiBytes), aiBytes: 0 } : s));
        /*
         * With the three parts showing, the freed line says the size the AI's row showed (the Ollama server and its
         * programs, what the Deck's free memory really gets back), not Ollama's own lower report; today's bar keeps
         * Ollama's number, the one its line showed.
         */
        const shown = splitRef.current?.aiBytes ?? 0;
        return say({ kind: "freed", bytes: shown || bytesFrom(reply.freed_bytes) }, MEMORY_BAR_FREED_MS);
      }
      if (reply.state === "nothing_loaded") return say({ kind: "nothingWas" }, MEMORY_BAR_SAY_MS);
      if (reply.state === "waiting") {
        const held = bytesFrom(reply.loaded_bytes) || (before.kind === "loaded" ? before.bytes : 0);
        return setView({ kind: "answering", bytes: held });
      }
      if (before.kind === "loaded") setView(before); /* leave "Freeing memory…" even if the read below fails */
      void read(); /* refused or failed: show what is really loaded */
    },
    [read, say],
  );

  const press = useCallback(() => {
    if (pressing.current || saying.current) return;
    pressing.current = true;
    const before = viewRef.current;
    if (before.kind === "loaded") {
      setEmptying(true);
      setView({ kind: "freeing" }); /* the words change at the press, not when the back end answers */
    }
    callDeckyWithTimeout<[], PressReply>("free_ollama_memory_now", [], PRESS_TIMEOUT_MS).then(
      (reply) => alive.current && settle(reply ?? {}, before),
      () => alive.current && settle({ state: "failed" }, before),
    );
  }, [settle]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      window.clearTimeout(sayTimer.current);
    };
  }, []);

  /* Read as the bar appears and each time the panel opens over it; nothing while the panel is closed. */
  const showing = useQuickAccessVisible();
  useEffect(() => {
    if (showing) void read();
  }, [showing, read]);

  const answering = view.kind === "answering";
  useEffect(() => {
    if (!showing) return;
    const id = window.setInterval(
      () => {
        if (hostRef.current?.ownerDocument?.visibilityState === "hidden") return;
        void read();
      },
      answering ? MEMORY_BAR_WAITING_REFRESH_MS : MEMORY_BAR_REFRESH_MS,
    );
    return () => window.clearInterval(id);
  }, [showing, answering, hostRef, read]);

  return { view, split, emptying, press };
}
