/**
 * Title: Asking the back end for saved chats
 *
 * Purpose: The player can keep more than one saved chat with the AI at once, switch between them, and
 * rename or delete the ones they no longer want. This file is what actually asks the back end to do
 * each of those five things — list the saved chats, load one, start a new one, delete one, rename one
 * — and describes the shape of what comes back.
 *
 * Used for: useChatSlots, and this file's own tests.
 *
 * Solves: every one of these calls to the back end gets the same timeout handling and the same typed
 * shape, instead of every caller making the raw call itself and guessing at what comes back.
 *
 * Does not: turn the raw list of turns a loaded chat comes back with into the paired
 * question-and-answer rows the screen shows — see chatSlotTurns.ts for that.
 */
import { callDeckyWithTimeout } from "../../../shared/deckyCall";
import type { AutoPick, ChatSummaryMark, LowMemoryMarker, RestMissing, StrategyGuideBranchesPayload } from "../../../types/bonsaiUi";
import type { ChatSlotTurnTransparency } from "../../../types/inputTransparency";

export type ChatSlotTurn = {
  id: string;
  role: "user" | "assistant";
  text: string;
  request_id?: number | null;
  transparency?: ChatSlotTurnTransparency | null;
  /**
   * Steam AppID of the game running when this turn happened, written by chat_slot_service.py.
   * Optional because turns saved before the field existed come back without it — see the
   * fallback chain in chatSlotTurns.ts.
   */
  app_id?: string;
  /**
   * Display name of the game running when this turn happened, alongside `app_id` — needed for a
   * title reachable only by name, an emulator shortcut with no Steam AppID.
   * Optional for the same reason `app_id` is: a turn saved before this field existed comes back
   * without it.
   */
  app_name?: string;
  /**
   * The thing the backend worked out this question named — a card title such as "Wheatley" or
   * "Dreadnought Twins". Only ever set on the assistant turn (the fact belongs to
   * the question, but the backend only knows it once the question has been run). "" or absent:
   * no entity, or a turn saved before this field existed.
   */
  asked_entity?: string;
  /**
   * True when the person said spoilers were okay for this answer.
   * Only ever set on an assistant turn; absent on a turn saved before this field existed, which
   * reads as "no consent" and re-fences by default.
   */
  spoiler_consent?: boolean;
  /**
   * What the user saw as their question when it differs from `text` (the composed prompt).
   * Display only — reasoning about the turn keeps reading `text`. "" or absent: same as `text`.
   */
  display_text?: string;
  /** The pictures a question was asked with (the file's place, not the picture). Only a question turn has any. */
  attachment_refs?: { path: string; name: string; source: string }[];
  created_at?: number;
  /**
   * Whether this answer summed the chat up first, so the screen can draw the
   * note or the warning line straight off the saved turn. Only ever set on an assistant turn, to
   * one of these two exact words -- absent otherwise, never "" and never a stored null, the same
   * "absent, not empty" rule the backend's `chat_slot_service.py` follows for `reasoning`.
   */
  chat_summary?: ChatSummaryMark;
  /**
   * How an assistant turn ended when it was not a finished answer: "stopped" (the person stopped it,
   * the text is what had arrived) or "failed" (the text is the error message). Absent on a finished
   * answer and on every turn saved before this field existed. Written by `chat_slot_service.py`.
   */
  outcome?: "stopped" | "failed";
  /**
   * Auto's pick, on an answer to a question sent as Auto: the mode it chose and why.
   * Absent when the mode was picked by hand and on every turn saved before this existed. Cleaned
   * by the back end (`auto_pick_saved.py`): a known mode and reason key, the table's own words.
   */
  auto_pick?: AutoPick;
  /** How this answer was planned, cleaned by the back end. `readAnswerWay` reads the way it was given off it. */
  answer_plan?: unknown;
  /**
   * The low-memory warning's four numbers, on an answer that is that warning. Absent on every other
   * answer and on every turn saved before this existed. Cleaned by the back end (`low_memory_saved.py`).
   */
  low_memory?: LowMemoryMarker;
  /** Why a long answer's later part failed, on an answer kept as "stopped" for it. Absent otherwise. */
  rest_missing?: RestMissing;
  /**
   * The answer's choice buttons, saved so a chat reopened after a reload can draw them
   * again. Only on an answer that had a real set; cleaned by the back end (`saved_branch_menu.py`).
   */
  strategy_guide_branches?: StrategyGuideBranchesPayload;
  /** "Did it work?": the player said this answer worked, and was asked about it. Only ever true; else absent. */
  worked?: boolean;
  asked_how_it_went?: boolean;
  /** On a question: asked with no game running. Its pair is not filed under the chat's starting game. */
  no_game?: boolean;
};

/**
 * A chat's own summary of its older turns, written just before the chat would
 * otherwise outgrow its room. Coverage is by turn id, not a count: `covers_through_turn_id` names
 * the newest turn the summary accounts for, and if that id is no longer among the chat's turns
 * (the 200-turn cap dropped it), no remaining turn is covered. `turns_covered` and
 * `hidden_notes_left_out` are cumulative across rewrites, not just the most recent one.
 */
export type ChatMemorySummary = {
  text: string;
  covers_through_turn_id: string;
  turns_covered: number;
  oldest_turns_unread: number;
  hidden_notes_left_out: number;
  written_at: string;
  seconds: number;
  model: string;
  /**
   * A fresher title for the chat that the summary call suggested, waiting for a yes or a
   * no on the summary card. Absent when there is no open offer (nothing suggested, already
   * answered, or the person typed this chat's title by hand). Never applied by itself.
   */
  suggested_title?: string;
  /**
   * How likely this summary is to spoil the game, with the short codes that say why.
   * A summary saved before this field existed has none, so treat it as unknown, not as "low".
   */
  spoiler_chance?: { level: "low" | "med" | "high"; reasons: string[] };
};

export type ChatSlotSummary = {
  id: string;
  label: string;
  created_at: number;
  updated_at: number;
  origin_app_id?: string;
  /** Display name of the game the slot was opened under. Absent on slots saved before it was kept. */
  origin_app_name?: string;
  turn_count?: number;
};

export type ChatSlot = {
  id: string;
  label: string;
  created_at: number;
  updated_at: number;
  origin_app_id?: string;
  /** Display name of the game the slot was opened under. Absent on slots saved before it was kept. */
  origin_app_name?: string;
  /**
   * This chat's own summary of its older turns. `null` on a chat with no summary
   * yet, or one saved before this existed -- never rendered on its own; the Session tab reads it.
   * This chat's remembered follow-up subject rides the same slot on the backend but never reaches
   * the screen.
   */
  summary?: ChatMemorySummary | null;
  /**
   * The back end's answer to "is there anything to sum up": false while the whole
   * chat still fits in what the AI is shown. Absent on a build before this existed.
   */
  can_sum_up?: boolean;
  /** True once the person typed this chat's title; a typed title is never second-guessed. */
  label_by_hand?: boolean;
  turns: ChatSlotTurn[];
};

type ListSlotsRpc = { slots: ChatSlotSummary[] };
type GetSlotRpc = { ok: boolean; slot?: ChatSlot; error?: string };
type CreateSlotRpc = { ok: boolean; slot?: ChatSlot };
type DeleteSlotRpc = { ok: boolean; error?: string };
type RenameSlotRpc = { ok: boolean; slot?: ChatSlot; error?: string };

export async function listChatSlots(): Promise<ChatSlotSummary[]> {
  const res = await callDeckyWithTimeout<[], ListSlotsRpc>("list_chat_slots", []);
  return Array.isArray(res?.slots) ? res.slots : [];
}

/** `onRefused` hears the back end's own error, when it gave one. */
export async function getChatSlot(slotId: string, onRefused?: (error: string) => void): Promise<ChatSlot | null> {
  const res = await callDeckyWithTimeout<[string], GetSlotRpc>("get_chat_slot", [slotId]);
  if (!res?.ok || !res.slot) {
    if (res?.error) onRefused?.(res.error);
    return null;
  }
  return res.slot;
}

export async function createChatSlot(args: {
  originAppId?: string;
  appName?: string;
  firstQuestion?: string;
  label?: string;
  /** The screen still shows questions of a new chat that could not be made: they go into this one. */
  keepUnsaved?: boolean;
}): Promise<ChatSlot | null> {
  const res = await callDeckyWithTimeout<[Record<string, string | boolean>], CreateSlotRpc>("create_chat_slot", [
    {
      origin_app_id: args.originAppId ?? "",
      app_name: args.appName ?? "",
      first_question: args.firstQuestion ?? "",
      label: args.label ?? "",
      ...(args.keepUnsaved && { keep_unsaved: true }),
    },
  ]);
  return res?.slot ?? null;
}

/** A refusal with the back end's own error throws it, so the pop-up can show it. */
export async function deleteChatSlot(slotId: string): Promise<boolean> {
  const res = await callDeckyWithTimeout<[string], DeleteSlotRpc>("delete_chat_slot", [slotId]);
  if (res?.error) throw new Error(res.error);
  return res?.ok === true;
}

export type SumUpStartResult = {
  accepted: boolean;
  /**
   * "pending" once started; "busy" while an answer or another summary holds the one slot; "nothing_to_do" while the
   * chat still fits; "low_memory" when the Deck has too little free memory to load the AI.
   */
  status: "pending" | "busy" | "invalid" | "nothing_to_do" | "low_memory";
  request_id?: number;
  /** Why the back end would not start, when it said. */
  error?: string;
};

/**
 * The Session tab's *Sum up this chat*. Starts the back end's summary of this chat as a
 * job of its own, through the same one-at-a-time slot as a question; the caller follows it with
 * the ordinary background status (`kind: "sum_up"`).
 */
export async function sumUpChatSlot(slotId: string, pcIp = ""): Promise<SumUpStartResult> {
  // The same AI server an Ask would use: every question sends this address as PcIp.
  const res = await callDeckyWithTimeout<[string, string], Partial<SumUpStartResult>>("sum_up_chat_slot", [
    slotId,
    pcIp,
  ]);
  const status = res?.status;
  return {
    accepted: res?.accepted === true,
    status: status === "pending" || status === "busy" || status === "nothing_to_do" || status === "low_memory"
        ? status
        : "invalid",
    ...(typeof res?.request_id === "number" ? { request_id: res.request_id } : {}),
    ...(typeof res?.error === "string" && res.error ? { error: res.error } : {}),
  };
}

/**
 * Rename a chat. By default this is the person typing a title (the rename box), which the back end
 * remembers so the summary never offers another. `fromTitleOffer` is the same rename after a yes on
 * the summary card's offer: the title is not marked as typed, and the open offer is closed.
 * A refusal with the back end's own error throws it.
 */
export async function renameChatSlot(
  slotId: string,
  label: string,
  options: { fromTitleOffer?: boolean } = {},
): Promise<ChatSlot | null> {
  const res = await callDeckyWithTimeout<[Record<string, string | boolean>], RenameSlotRpc>("rename_chat_slot", [
    { slot_id: slotId, label, ...(options.fromTitleOffer ? { from_title_offer: true } : {}) },
  ]);
  if (res?.error) throw new Error(res.error);
  return res?.slot ?? null;
}

/**
 * "Did it work?": marks a saved answer as asked about, and as worked when `worked` is true. `turnId` is the
 * ANSWER's id (`answerId` on the screen's turn). A mark is never taken away. False when nothing was saved.
 */
export async function saveChatSlotHowItWent(slotId: string, turnId: string, worked: boolean): Promise<boolean> {
  const res = await callDeckyWithTimeout<[Record<string, string | boolean>], { ok?: boolean }>(
    "save_chat_slot_how_it_went",
    [{ slot_id: slotId, turn_id: turnId, worked }],
  );
  return res?.ok === true;
}

/**
 * Keep, on the summary card's title offer: closes the offer WITHOUT renaming the chat (the title
 * on disk is never touched) and remembers the suggestion so it is not offered again. Goes through
 * the same `rename_chat_slot` call as a rename, with no label.
 */
export async function keepChatTitle(slotId: string): Promise<boolean> {
  const res = await callDeckyWithTimeout<[Record<string, string | boolean>], RenameSlotRpc>("rename_chat_slot", [
    { slot_id: slotId, keep_title_offer: true },
  ]);
  return res?.ok === true;
}
