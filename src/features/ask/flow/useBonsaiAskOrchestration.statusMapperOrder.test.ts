/**
 * Title: The order the Ask hook writes things in when a status arrives
 *
 * Purpose: Every status the back end reports about a question (still working, stopped, finished, failed, or
 *          one that belongs to another chat) passes through one function in the Ask hook, and that function
 *          writes a dozen things to the screen's state, one after another. The order has mattered before: a
 *          fact written a moment late shows up as a flicker. This test feeds that function each kind of
 *          status and writes down every state write, every note to the chat list, every back-end request and
 *          every toast, in the order they happen, together with what the screen holds afterwards. It compares
 *          that list with the one saved in __recorded__/statusMapperOrder.recorded.
 * Used for: applyBackgroundStatus.ts, which useBonsaiAskOrchestration.ts reaches through
 *          `applyBackgroundStatusToUi`. This list was first recorded while that code was still inside the hook,
 *          and moving it out left the list exactly as it was.
 * Solves: A tidy-up that moves or regroups those lines could change when something is written without any
 *         other test noticing, because the other tests look at where the screen ends up, not how it got there.
 * Does not: Check what the screen looks like, or that any one write is the right one. It only says whether
 *           the sequence changed. If a change was meant, delete the saved file, run this test once so it is
 *           written again, and read the difference in git before committing it.
 * How it works: React's `useState` and `useRef` are wrapped for this file so that a write to a setter or to a
 *           ref is noted while a status is being applied (and only then). Each is named after the line that
 *           created it, read back from the source file. The function itself is reached through
 *           `useBackgroundGameAi`, which is handed it.
 */
import { renderHook, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { call, toaster } from "@decky/api";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "./useBonsaiAskOrchestration";
import { dispatchFakeRpc, resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";

/* What the wrapped React and the wrapped modules below write into. Hoisted so the mocks can reach it. */
const rec = await vi.hoisted(async () => {
  const fs = await import("node:fs");
  const show = (v: unknown): string => {
    try {
      return JSON.stringify(v, (_k, x) => (typeof x === "function" ? "<fn>" : x === undefined ? "<undefined>" : x));
    } catch {
      return String(v);
    }
  };
  /* Which file and which name made this hook: the first frame outside this test and node_modules. */
  const siteName = (kind: "useState" | "useRef"): string => {
    const frames = (new Error().stack ?? "").split("\n").slice(1);
    for (const frame of frames) {
      if (frame.includes("statusMapperOrder.test") || frame.includes("node_modules")) continue;
      const m = /((?:[A-Za-z]:)?[^():]+?\.tsx?):(\d+):\d+\)?\s*$/.exec(frame);
      if (!m) continue;
      const file = m[1].replace(/^file:\/\/\//, "").replace(/^\/@fs\//, "");
      const line = Number(m[2]);
      let text: string[];
      try {
        text = fs.readFileSync(file, "utf8").split(/\r?\n/);
      } catch {
        continue;
      }
      const base = file.split(/[\\/]/).pop();
      const near = text.slice(Math.max(0, line - 4), line).join("\n");
      const pattern = kind === "useState" ? /\[\s*\w+\s*,\s*(\w+)\s*\]\s*=\s*useState/g : /(\w+)\s*=\s*useRef/g;
      const found = [...near.matchAll(pattern)];
      const name = found.length ? found[found.length - 1][1] : `UNNAMED@${line}`;
      return `${base}:${name}`;
    }
    return "UNKNOWN";
  };
  const state = {
    armed: false,
    log: [] as string[],
    apply: null as null | ((status: unknown, fallbackQuestion?: string, fromMountRead?: boolean) => void),
    show,
    siteName,
    note(line: string): void {
      if (state.armed) state.log.push(line);
    },
  };
  return state;
});

vi.mock("react", async (importActual) => {
  const actual = await importActual<typeof import("react")>();
  const setters = new WeakMap<object, { wrapped: unknown; latest: { value: unknown } }>();
  const refs = new WeakMap<object, unknown>();
  const useState = (...args: unknown[]) => {
    const [value, set] = (actual.useState as (...a: unknown[]) => [unknown, (v: unknown) => void])(...args);
    let entry = setters.get(set);
    if (!entry) {
      const label = rec.siteName("useState");
      const latest = { value };
      const wrapped = (arg: unknown) => {
        if (rec.armed) {
          let shown: string;
          if (typeof arg === "function") {
            try {
              shown = `fn(${rec.show(latest.value)}) => ${rec.show((arg as (p: unknown) => unknown)(latest.value))}`;
            } catch {
              shown = "fn(...) threw";
            }
          } else {
            shown = rec.show(arg);
          }
          rec.log.push(`set ${label} ${shown}`);
        }
        return set(arg);
      };
      entry = { wrapped, latest };
      setters.set(set, entry);
    }
    entry.latest.value = value;
    return [value, entry.wrapped];
  };
  const useRef = (init: unknown) => {
    const target = (actual.useRef as (i: unknown) => object)(init);
    let proxy = refs.get(target);
    if (!proxy) {
      const label = rec.siteName("useRef");
      proxy = new Proxy(target, {
        set(t, p, v) {
          if (p === "current") rec.note(`ref ${label} = ${rec.show(v)}`);
          (t as Record<string | symbol, unknown>)[p] = v;
          return true;
        },
      });
      refs.set(target, proxy);
    }
    return proxy;
  };
  return { ...actual, useState, useRef, default: { ...((actual as unknown as { default?: object }).default ?? actual), useState, useRef } };
});

/* The polling engine is real; it is only asked to hand over the function it is given. */
vi.mock("./useBackgroundGameAi", async (importActual) => {
  const actual = await importActual<typeof import("./useBackgroundGameAi")>();
  return {
    ...actual,
    useBackgroundGameAi: (...args: Parameters<typeof actual.useBackgroundGameAi>) => {
      rec.apply = args[0] as unknown as typeof rec.apply;
      return actual.useBackgroundGameAi(...args);
    },
  };
});

vi.mock("../../strategy/strategyChecklistAnswer", async (importActual) => {
  const actual = await importActual<typeof import("../../strategy/strategyChecklistAnswer")>();
  return {
    ...actual,
    paintAnswerChecklist: (a: Parameters<typeof actual.paintAnswerChecklist>[0]) => {
      rec.note(`call paintAnswerChecklist ${rec.show({ ...a, readCurrent: undefined, draw: undefined })}`);
      return actual.paintAnswerChecklist(a);
    },
  };
});

vi.mock("../../user-notes/userNotesStore", async (importActual) => {
  const actual = await importActual<typeof import("../../user-notes/userNotesStore")>();
  return {
    ...actual,
    receiveStatusOffer: (s: Parameters<typeof actual.receiveStatusOffer>[0]) => {
      rec.note(`call receiveStatusOffer ${rec.show({ request_id: s.request_id, note_offer: s.note_offer })}`);
      return actual.receiveStatusOffer(s);
    },
  };
});

vi.mock("../../developer/saveReplyToDesktopNote", async (importActual) => {
  const actual = await importActual<typeof import("../../developer/saveReplyToDesktopNote")>();
  return {
    ...actual,
    saveReplyToDesktopNote: (...a: Parameters<typeof actual.saveReplyToDesktopNote>) => {
      rec.note(`call saveReplyToDesktopNote ${rec.show(a)}`);
      return actual.saveReplyToDesktopNote(...a);
    },
  };
});

const CHECKLIST = {
  title: "Dealing with Exploders",
  items: [
    { id: "1", label: "Keep your distance" },
    { id: "2", label: "Kite them" },
  ],
};

const NOTE = {
  name: "Wheatley",
  kind: "boss",
  card: "Three phases.",
  trust_tier: "tier1",
  source_host: "example.org",
  source_license: "CC-BY",
  domain: "game",
  game_title: "Portal 2",
};

const LOW_MEMORY = { available_mb: 3000, needed_mb: 5000, left_mb: -2000, limit_mb: 8000 };

let nextRequest = 100;
const status = (extra: Record<string, unknown>): BackgroundRequestStatus => ({
  ...idleBackgroundStatusFixture(),
  request_id: (nextRequest += 1),
  question: "how do I get past the exploders",
  app_id: "570",
  app_name: "Dota 2",
  app_context: "active",
  ...extra,
} as BackgroundRequestStatus);

const pending = (extra: Record<string, unknown> = {}) =>
  status({ status: "pending", response: "Thinking...", thinking_summary: "Looking at the fight.", ...extra });
const streaming = (extra: Record<string, unknown> = {}) =>
  pending({
    streaming: true,
    partial_response: "Keep your distance and",
    reasoning_partial: "They explode on contact.",
    reasoning_seconds: 4,
    kb_attached_notes: [NOTE],
    ...extra,
  });
const finished = (extra: Record<string, unknown> = {}) =>
  status({ status: "completed", success: true, response: "Keep your distance.", elapsed_seconds: 12, ...extra });
const everything = (extra: Record<string, unknown> = {}) =>
  finished({
    ask_mode: "strategy",
    strategy_checklist: CHECKLIST,
    strategy_guide_branches: { question: "Where are you?", options: [{ id: "a", label: "Early" }, { id: "b", label: "Late" }] },
    model_policy_disclosure: { model: "qwen3:8b", source_class: "open_weight", read_more_anchor: "weights" },
    preset_carousel_inject: { text: "Try the other door" },
    shortcut_setup: "deck",
    thinking_unsupported: true,
    model: "qwen3:8b",
    strategy_spoiler_asked_entity: "Wheatley",
    strategy_spoiler_consent_effective: true,
    reasoning_text: "They explode, so keep away.",
    reasoning_seconds: 3,
    reasoning_tokens: 21,
    low_memory: LOW_MEMORY,
    note_offer: { text: "Keep as a note?", app_id: "570", game_title: "Dota 2" },
    applied: null,
    ...extra,
  });

type Step =
  | { apply: BackgroundRequestStatus; fallback?: string; fromMountRead?: boolean }
  | { press: "stop" };

type Scenario = {
  name: string;
  /** Which chat the screen is on; "none" gives the hook no chat pointer at all. */
  chat?: string | null | "none";
  notes?: { autoSave: boolean; fsWrite: boolean; settingsLoaded?: boolean };
  steps: Step[];
};

const SCENARIOS: Scenario[] = [
  { name: "a Sum up job's own status is left alone", steps: [{ apply: { ...pending(), kind: "sum_up" } as BackgroundRequestStatus }] },
  { name: "idle", steps: [{ apply: status({ status: "idle" }) }] },
  { name: "pending, nothing written yet", chat: "slot-a", steps: [{ apply: pending({ chat_slot_id: "slot-a" }) }] },
  { name: "pending, with a pending-placeholder reply", steps: [{ apply: pending({ response: "Thinking..." }) }] },
  { name: "pending, with a reply but no stream", steps: [{ apply: pending({ response: "A short reply." }) }] },
  { name: "pending, streaming text, thinking and notes", chat: "slot-a", steps: [{ apply: streaming({ chat_slot_id: "slot-a" }) }] },
  { name: "pending, the same poll twice", steps: [{ apply: streaming() }, { apply: streaming() }] },
  { name: "pending, a chat that is not on screen", chat: "slot-a", steps: [{ apply: streaming({ chat_slot_id: "slot-b" }) }] },
  { name: "pending, no chat open and the status names one", chat: null, steps: [{ apply: streaming({ chat_slot_id: "slot-b" }) }] },
  { name: "pending, no chat pointer given at all", chat: "none", steps: [{ apply: streaming({ chat_slot_id: "slot-b" }) }] },
  { name: "completed, everything the back end can send", chat: "slot-a", notes: { autoSave: true, fsWrite: true }, steps: [{ apply: everything({ chat_slot_id: "slot-a" }) }] },
  {
    name: "completed, the same answer applied twice",
    notes: { autoSave: true, fsWrite: true },
    steps: [{ apply: everything({ request_id: 7001 }) }, { apply: everything({ request_id: 7001 }) }],
  },
  {
    name: "completed, a second answer from a model that cannot think",
    steps: [{ apply: everything() }, { apply: everything() }],
  },
  { name: "completed, plain answer", steps: [{ apply: finished() }] },
  { name: "completed, with an applied result", steps: [{ apply: finished({ applied: { changed: true, summary: "Set it" } }) }] },
  { name: "completed, read when the panel opened", notes: { autoSave: true, fsWrite: true }, steps: [{ apply: everything(), fromMountRead: true }] },
  { name: "completed, read when the panel opened and the settings are not loaded", notes: { autoSave: true, fsWrite: true, settingsLoaded: false }, steps: [{ apply: everything(), fromMountRead: true }] },
  { name: "completed, no question text anywhere", steps: [{ apply: finished({ question: "" }) }] },
  { name: "completed, the question comes from the caller", steps: [{ apply: finished({ question: "" }), fallback: "what the player typed" }] },
  { name: "completed, not successful", steps: [{ apply: finished({ success: false, response: "It did not work." }) }] },
  { name: "completed, in a chat that is not on screen", chat: "slot-a", steps: [{ apply: everything({ chat_slot_id: "slot-b" }) }] },
  { name: "failed", steps: [{ apply: status({ status: "failed", success: false, response: "Could not reach the AI.", error: "boom" }) }] },
  { name: "failed, in a chat that is not on screen", chat: "slot-a", steps: [{ apply: status({ status: "failed", success: false, chat_slot_id: "slot-b" }) }] },
  { name: "cancelled, with a kept draft", steps: [{ apply: status({ status: "cancelled", success: false, partial_response: "Keep your distance and", response: "Keep your distance and" }) }] },
  { name: "cancelled, with nothing readable", steps: [{ apply: status({ status: "cancelled", success: false, response: "Stopped." }) }] },
  { name: "cancelled, a later part of a long answer failed", chat: "slot-a", steps: [{ apply: status({ status: "cancelled", success: false, response: "The first part.", rest_missing: "lost", chat_slot_id: "slot-a" }) }] },
  { name: "cancelled, a later part failed in a chat that is not on screen", chat: "slot-a", steps: [{ apply: status({ status: "cancelled", success: false, response: "The first part.", rest_missing: "lost", low_memory: LOW_MEMORY, chat_slot_id: "slot-b" }) }] },
  { name: "cancelled by Stop, in a chat that is not on screen", chat: "slot-a", steps: [{ apply: status({ status: "cancelled", success: false, response: "Keep your", chat_slot_id: "slot-b" }) }] },
  {
    name: "after Stop, a late failed and a late pending are ignored and the cancelled one lands",
    steps: [
      { press: "stop" },
      { apply: status({ status: "failed", success: false, response: "Could not reach the AI." }) },
      { apply: pending() },
      { apply: status({ status: "cancelled", success: false, partial_response: "Keep your", response: "Keep your" }) },
    ],
  },
  { name: "streaming, then finished", steps: [{ apply: streaming() }, { apply: everything() }] },
  { name: "streaming, then failed", steps: [{ apply: streaming() }, { apply: status({ status: "failed", success: false, response: "Lost it." }) }] },
  { name: "streaming, then finished in a chat that is not on screen", chat: "slot-a", steps: [{ apply: streaming({ chat_slot_id: "slot-a" }) }, { apply: everything({ chat_slot_id: "slot-b" }) }] },
  { name: "streaming, then cancelled", steps: [{ apply: streaming() }, { apply: status({ status: "cancelled", success: false, partial_response: "Keep your distance and", response: "Keep your distance and" }) }] },
  /* New scenarios go at the end: each status takes the next request number as this list is built. */
  { name: "after Stop, an answer that had already finished lands as finished", steps: [{ press: "stop" }, { apply: finished() }] },
  { name: "after Stop, a finished answer of another chat is counted as finished there", chat: "slot-a", steps: [{ press: "stop" }, { apply: finished({ chat_slot_id: "slot-b" }) }] },
  { name: "completed, no question text anywhere, in a chat that is not on screen", chat: "slot-a", steps: [{ apply: finished({ question: "", chat_slot_id: "slot-b" }) }] },
  { name: "after Stop, a failed answer of another chat ends its waiting", chat: "slot-a", steps: [{ press: "stop" }, { apply: status({ status: "failed", success: false, response: "Could not reach the AI.", chat_slot_id: "slot-b" }) }] },
];

function makeArgs(over: Partial<UseBonsaiAskOrchestrationArgs>): UseBonsaiAskOrchestrationArgs {
  const noted = (name: string) =>
    vi.fn((...a: unknown[]) => {
      rec.note(`call ${name} ${rec.show(a)}`);
    });
  return {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed",
    unifiedInput: "",
    setUnifiedInput: vi.fn(),
    unifiedInputPersistenceMode: "no_persist",
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null,
    setSelectedAttachment: vi.fn(),
    syncSettingsFromDisk: vi.fn(async () => undefined),
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: vi.fn(),
    saveIp: vi.fn(),
    useLocalKnowledgeBase: false,
    onGeneratingSlotChange: noted("onGeneratingSlotChange"),
    onSlotTurnsChanged: noted("onSlotTurnsChanged"),
    onSlotAnswerFinished: noted("onSlotAnswerFinished"),
    onExternalFailure: noted("onExternalFailure"),
    ...over,
  } as UseBonsaiAskOrchestrationArgs;
}

const wait = (ms: number) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

async function runScenario(s: Scenario): Promise<string> {
  const out: string[] = [`## ${s.name}`];
  resetFakeDeckyRpc();
  const extra: Partial<UseBonsaiAskOrchestrationArgs> = {};
  if (s.chat !== "none") {
    extra.activeSlotIdRef = { current: s.chat === undefined ? null : s.chat } as UseBonsaiAskOrchestrationArgs["activeSlotIdRef"];
  }
  if (s.notes) {
    extra.desktopDebugNoteAutoSave = s.notes.autoSave;
    extra.filesystemWrite = s.notes.fsWrite;
    extra.settingsLoaded = s.notes.settingsLoaded;
  }
  const args = makeArgs(extra);
  const hook = renderHook(() => useBonsaiAskOrchestration(args));
  await wait(60);
  if (!rec.apply) throw new Error("the status function was never handed to the polling engine");
  let n = 0;
  for (const step of s.steps) {
    n += 1;
    rec.log = [];
    await act(async () => {
      rec.armed = true;
      try {
        if ("press" in step) hook.result.current.onCancelAsk();
        else rec.apply!(step.apply, step.fallback ?? "", step.fromMountRead ?? false);
      } finally {
        rec.armed = false;
      }
    });
    const head = "press" in step ? "press Stop" : `status ${step.apply.status}`;
    out.push(`step ${n}: ${head}`);
    for (const line of rec.log) out.push(`  ${line}`);
    await wait(40);
    /* The frame callback that ends a stream's settling can run late on a busy machine. */
    for (let i = 0; i < 40 && hook.result.current.isStreamSettling; i += 1) await wait(25);
    const now = hook.result.current;
    out.push(
      `  screen after: ${rec.show({
        ollamaResponse: now.ollamaResponse,
        isAsking: now.isAsking,
        askStopped: now.askStopped,
        isForeignPendingAsk: now.isForeignPendingAsk,
        isStreamingPreview: now.isStreamingPreview,
        isStreamSettling: now.isStreamSettling,
        thinkingSummary: now.thinkingSummary,
        liveReasoning: now.liveReasoning,
        kbAttachedNotes: now.kbAttachedNotes,
        lastExchange: now.lastExchange,
        strategyGuideBranches: now.strategyGuideBranches,
        modelPolicyDisclosure: now.modelPolicyDisclosure,
        presetCarouselInject: now.presetCarouselInject,
        shortcutSetupVariant: now.shortcutSetupVariant,
        lastApplied: now.lastApplied,
        elapsedSeconds: now.elapsedSeconds,
        lastRequestId: now.lastRequestId,
        ollamaContext: now.ollamaContext,
        askThreadDisplayQuestion: now.askThreadDisplayQuestion,
        strategyChecklist: now.strategyChecklist,
      })}`,
    );
  }
  hook.unmount();
  return out.join("\n");
}

describe("the order the Ask hook writes things in when a status arrives", () => {
  beforeEach(() => {
    rec.apply = null;
    rec.armed = false;
    rec.log = [];
    nextRequest = 100;
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);
    vi.mocked(call).mockImplementation(((method: string, ...a: unknown[]) => {
      rec.note(`rpc ${method}`);
      return dispatchFakeRpc(method, a);
    }) as unknown as typeof call);
    vi.mocked(toaster.toast).mockImplementation(((data: { title?: string }) => {
      rec.note(`call toast ${rec.show(data)}`);
      return { data, dismiss: vi.fn() };
    }) as unknown as typeof toaster.toast);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("matches the list saved for every kind of status", async () => {
    const parts: string[] = [];
    for (const s of SCENARIOS) parts.push(await runScenario(s));
    const text = `${parts.join("\n\n")}\n`;
    expect(text).not.toContain("UNKNOWN");
    expect(text).not.toContain("UNNAMED");
    await expect(text).toMatchFileSnapshot("./__recorded__/statusMapperOrder.recorded");
  });
});
