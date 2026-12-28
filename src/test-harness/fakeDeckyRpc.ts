import type { BackgroundRequestStatus } from "../types/backgroundAsk";
import { defaultSettingsFixture, idleBackgroundStatusFixture } from "./rpcFixtures";

export type RpcHandler = (...args: unknown[]) => unknown | Promise<unknown>;

/**
 * Frontend RPC methods invoked from `src/`.
 *
 * **Hand-maintained, and nothing verifies it.** `assertAllFrontendRpcMethodsRegistered`
 * only checks list → handler; it never checks call-site → list or list → `main.py`,
 * so this can silently drift from both. Adding a name here is not what makes a test
 * pass — adding the *handler* below is. Keep it in sync by grepping `src/` for
 * `callDeckyWithTimeout(` and `call<` when you add an RPC.
 */
export const FRONTEND_RPC_METHODS = [
  "load_settings",
  "save_settings",
  "clear_plugin_data",
  "start_background_game_ai",
  "get_session_rag_chip_candidates",
  "get_background_game_ai_status",
  "abort_background_game_ai",
  "test_ollama_connection",
  "discover_mdns_ollama_hosts",
  "fetch_ollama_catalog_metadata",
  "pull_ollama_models",
  "delete_ollama_model",
  "start_local_ollama_setup",
  "get_local_ollama_setup_status",
  "cancel_local_ollama_setup",
  "apply_ollama_local_autostart",
  "get_ollama_local_autostart_status",
  "arm_ollama_ask_anyway",
  "get_ollama_memory_in_use",
  "free_ollama_memory_now",
  "get_deck_ip",
  "append_app_log",
  "append_desktop_debug_note",
  "append_desktop_chat_event",
  "read_host_clipboard_text",
  "write_host_clipboard_text",
  "get_input_transparency",
  "save_ask_feedback",
  "list_recent_screenshots",
  "take_steam_screenshot",
  "start_voice_transcription",
  "stop_voice_transcription",
  "get_voice_transcription_status",
  "get_voice_engine_status",
  "install_voice_engine",
  "cancel_voice_install",
  "get_voice_install_status",
  "get_intent_packs",
  "set_kids_lock_state",
  "get_reply_language_snapshot",
  "get_strategy_checklist_session",
  "save_strategy_checklist_session",
  "clear_strategy_checklist_session",
  "get_rag_corpus_status",
  "start_rag_corpus_download",
  "cancel_rag_corpus_download",
  "update_rag_corpus",
  "remove_rag_corpus",
  "get_rag_corpus_glossary",
  "demote_rag_corpus_note",
  "suggest_rag_corpus_tip",
  "list_rag_corpus_demotes",
  "clear_rag_corpus_demotes",
  "list_chat_slots",
  "get_chat_slot",
  "create_chat_slot",
  "delete_chat_slot",
  "rename_chat_slot",
  "sum_up_chat_slot",
  "check_settings_wish",
  "stop_settings_wish",
] as const;

function intentPacksFixture() {
  return {
    schema_version: 1,
    summaries: [
      {
        id: "deck-basics",
        label: "Deck basics",
        enabled: true,
        source: "bundled",
        entry_count: 1,
      },
    ],
    packs: [
      {
        id: "deck-basics",
        label: "Deck basics",
        enabled: true,
        source: "bundled",
        updated_at: "2026-06-27",
        entries: [
          {
            target: "Settings > Internet > Enable Wi-Fi",
            aliases: ["wifi"],
            synonyms: ["wireless"],
            expansions: ["network"],
          },
        ],
      },
    ],
  };
}

function defaultHandlers(): Record<string, RpcHandler> {
  const settings = defaultSettingsFixture();
  return {
    load_settings: () => settings,
    save_settings: (...args: unknown[]) => {
      const payload = args[0];
      if (payload && typeof payload === "object") {
        return { ...settings, ...(payload as Record<string, unknown>) };
      }
      return settings;
    },
    clear_plugin_data: () => ({ ok: true }),
    get_background_game_ai_status: () => idleBackgroundStatusFixture(),
    get_session_rag_chip_candidates: () => ({ ok: false, reason: "kb_off", candidates: [] }),
    start_background_game_ai: () => ({ accepted: true, status: "pending" as const }),
    abort_background_game_ai: () => ({ ok: true }),
    test_ollama_connection: () => ({ reachable: true, version: "0.5.0", models: ["qwen2.5:1.5b"] }),
    discover_mdns_ollama_hosts: () => ({ ok: true, hosts: [] as Array<{ label: string; host: string; port: number }> }),
    get_deck_ip: () => "192.168.1.100",
    get_local_ollama_setup_status: () => ({ phase: "idle", stage: "", profile: "", done: true }),
    start_local_ollama_setup: () => ({ accepted: true }),
    cancel_local_ollama_setup: () => ({ cancel_requested: true }),
    apply_ollama_local_autostart: () => ({ ok: true, changed: true, message: "Started now." }),
    arm_ollama_ask_anyway: () => ({ armed: true }),
    /*
     * The Ollama tab's memory bar (plan 108b): nothing loaded on this Deck unless a test says otherwise. Plan 110c's
     * keys are there with zeros and no game, and a total of 0 draws today's thin bar, so every other test keeps it.
     */
    get_ollama_memory_in_use: () => ({
      reachable: true,
      loaded_bytes: 0,
      waiting: false,
      total_bytes: 0,
      free_bytes: 0,
      other_bytes: 0,
      game_bytes: null,
      game_state: "off",
    }),
    free_ollama_memory_now: () => ({ state: "nothing_loaded", freed_bytes: 0, loaded_bytes: 0 }),
    get_ollama_local_autostart_status: () => ({
      installed: false,
      enabled: false,
      running: false,
      reason: "The local AI isn't installed on this Deck yet.",
    }),
    append_app_log: () => ({ success: true }),
    append_desktop_debug_note: () => ({ success: true }),
    append_desktop_chat_event: () => ({ success: true }),
    read_host_clipboard_text: () => ({ ok: true, text: "" }),
    write_host_clipboard_text: () => ({ success: true }),
    get_input_transparency: () => ({ ok: true }),
    get_reply_language_snapshot: () => ({
      override: settings.reply_language ?? "follow_system",
      steam_client_language: "english",
      effective: "english",
      display_name: "English",
    }),
    save_ask_feedback: () => ({ ok: true }),
    fetch_ollama_catalog_metadata: () => ({ tags: {} }),
    pull_ollama_models: () => ({ accepted: true }),
    delete_ollama_model: () => ({ ok: true }),
    list_recent_screenshots: () => ({ success: true, items: [] }),
    take_steam_screenshot: () => ({
      success: true,
      item: {
        path: "/tmp/steam-screenshot-preview.png",
        name: "20260101-120000.png",
        mtime: Date.now() / 1000,
        source: "steam_recent",
        app_id: "1234560",
        size_bytes: 2048,
      },
    }),
    start_voice_transcription: () => ({ accepted: true }),
    stop_voice_transcription: () => ({
      stopped: true,
      status: "stopped",
      finalized_transcript: "",
      partial_transcript: "",
    }),
    get_voice_transcription_status: () => ({
      status: "idle",
      recording: false,
      streaming: false,
      partial_transcript: "",
      finalized_transcript: "",
    }),
    get_voice_engine_status: () => ({
      model_id: "tiny.en",
      binary_ready: true,
      model_ready: true,
      ready: true,
      install: { phase: "idle", done: true },
    }),
    install_voice_engine: () => ({ accepted: true, model_id: "tiny.en" }),
    cancel_voice_install: () => ({ cancel_requested: true, running: true }),
    get_voice_install_status: () => ({ phase: "idle", done: true }),
    get_intent_packs: () => intentPacksFixture(),
    set_kids_lock_state: (...args: unknown[]) => ({
      ok: true,
      kids_lock_active: args[0] === true,
    }),
    get_strategy_checklist_session: () => null,
    save_strategy_checklist_session: () => ({ ok: true }),
    clear_strategy_checklist_session: () => ({ ok: true }),
    // Knowledge base. The real `get_rag_corpus_status` spreads the backend's
    // download state over the installed/version fields, so a test that wants a
    // running or cancelled download overrides this whole object.
    get_rag_corpus_status: () => ragCorpusStatusFixture(),
    start_rag_corpus_download: () => ({ accepted: true, install_path: "~/.bonsai/rag" }),
    cancel_rag_corpus_download: () => ({ cancel_requested: true }),
    update_rag_corpus: () => ({ ok: true }),
    remove_rag_corpus: () => ({ ok: true }),
    // The running game's tap-to-define words: none, as with no library installed.
    get_rag_corpus_glossary: () => ({ ok: true, installed: false, game_title: "", terms: [], reason: "" }),
    // Plan 98: a note ranked lower from under an answer: kept, one mark, not yet left out.
    demote_rag_corpus_note: () => ({ ok: true, downs: 1, excluded: false }),
    // Plan 100: "Suggest as a tip" saved a file and built the link to send it in.
    suggest_rag_corpus_tip: () => ({
      ok: true,
      file: "hollow-knight-20261025-153012.json",
      issue_url: "https://github.com/qd313/bonsAI/issues/new?title=Suggested%20tip%3A%20test",
      error: "",
    }),
    // Plan 100: nothing ranked lower yet, so the "Lowered notes" row stays hidden by default.
    list_rag_corpus_demotes: () => ({ ok: true, count: 0, notes: [] }),
    clear_rag_corpus_demotes: () => ({ ok: true, cleared: 0 }),
    list_chat_slots: () => ({ slots: [] }),
    get_chat_slot: () => ({ ok: false, error: "Slot not found" }),
    create_chat_slot: () => ({
      ok: true,
      slot: {
        id: "slot-test-1",
        label: "New chat",
        created_at: 0,
        updated_at: 0,
        turns: [],
      },
    }),
    delete_chat_slot: () => ({ ok: true }),
    /* Behind a finished answer: nothing named, unless a test says otherwise. */
    check_settings_wish: () => ({ wish: null }),
    stop_settings_wish: () => ({ ok: true }),
    sum_up_chat_slot: () => ({ accepted: false, status: "nothing_to_do" }),
    rename_chat_slot: () => ({
      ok: true,
      slot: { id: "slot-test-1", label: "Renamed", created_at: 0, updated_at: 0, turns: [] },
    }),
  };
}

export function ragCorpusStatusFixture(overrides: Record<string, unknown> = {}) {
  return {
    phase: "idle",
    stage: "",
    done: true,
    installed: false,
    corpus_path: "",
    corpus_version: "",
    use_local_knowledge_base: false,
    embeddings_populated: false,
    embed_model_available: true,
    storage_options: {
      internal: { id: "internal", label: "Internal storage", install_path: "~/.bonsai/rag", free_bytes: 64 * 1024 ** 3 },
      sd_card: null,
    },
    ...overrides,
  };
}

let handlers: Record<string, RpcHandler> = defaultHandlers();
let callLog: Array<{ method: string; args: unknown[] }> = [];

export function resetFakeDeckyRpc(): void {
  handlers = defaultHandlers();
  callLog = [];
}

export function setRpcHandler(method: string, handler: RpcHandler): void {
  handlers[method] = handler;
}

export function getRpcCallLog(): ReadonlyArray<{ method: string; args: unknown[] }> {
  return callLog;
}

/**
 * What the screen catches when the back end throws `said`. Read off Decky 4.0.0 on the Deck, 2026-12-28: the message is
 * empty, and the words stand only at the end of the Python traceback.
 */
export function deckyThrows(said: string): Error {
  const error = new Error("") as Error & { pythonTraceback: string };
  error.name = "Python Exception";
  error.pythonTraceback = `Traceback (most recent call last):\n  File "decky_loader/plugin/messages.py", line 44, in wait_for_result\nException: ${said}\n`;
  return error;
}

export async function dispatchFakeRpc(method: string, args: unknown[]): Promise<unknown> {
  callLog.push({ method, args: [...args] });
  const handler = handlers[method];
  if (!handler) {
    throw new Error(`[fakeDeckyRpc] unhandled method: ${method}`);
  }
  try {
    return await handler(...args);
  } catch (e) {
    throw e instanceof Error && e.message ? deckyThrows(e.message) : e;
  }
}

export function assertAllFrontendRpcMethodsRegistered(): void {
  const missing = FRONTEND_RPC_METHODS.filter((m) => !(m in defaultHandlers()));
  if (missing.length > 0) {
    throw new Error(`[fakeDeckyRpc] missing default handlers: ${missing.join(", ")}`);
  }
}

export function setBackgroundStatusFixture(status: BackgroundRequestStatus): void {
  setRpcHandler("get_background_game_ai_status", () => status);
}
