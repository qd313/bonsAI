/**
 * Title: The shapes behind asking a question in the background
 *
 * Purpose: Asking bonsAI a question does not block the screen while the AI
 * is thinking — the question is handed to the computer or Deck side to run
 * in the background, and the panel checks back on it every so often until
 * it is done, even if the panel was closed and reopened in the meantime.
 * This file is the exact shape of the message that starts a question
 * running (`BackgroundStartResponse`) and the shape of each check-back
 * (`BackgroundRequestStatus`), plus a few related shapes: what a finished
 * exchange looked like, an attachment that went with a question, and a
 * follow-up chip waiting to be sent.
 *
 * Used for: the hook that starts a question and polls for its answer, the
 * toast notification that tells the user their answer is ready if they have
 * navigated away, and the Main tab's own record of the conversation.
 *
 * Solves: the code that starts a question and the code that polls for its
 * answer are both describing the same two messages the computer or Deck
 * side sends back — writing the shape once here means both sides of that
 * back-and-forth agree on what fields exist.
 *
 * Does not: send anything, or poll for anything itself. These are just
 * shapes; the hooks and call utilities elsewhere do the actual asking and
 * checking.
 */
import type { ModelPolicyDisclosurePayload } from "../features/models/modelPolicy";
import type {
  AnswerWay,
  AppliedResult,
  AskAttachmentSnapshot,
  ChatSummaryMark,
  StrategyGuideBranchesPayload,
  StrategyChecklistPayload,
  TurnReasoning,
  AutoPick,
} from "./bonsaiUi";
import type { KbAttachedNote, TransparencySnapshot } from "./inputTransparency";

/** Shortcut-setup keyword replies surface this so the UI can deep-link Controller settings. */
type ShortcutSetupKind = "deck" | "stadia";

/**
 * The offer to keep a question as a note: the words, and the game they are for
 * (an id and a name, both empty for every game). Worked out from the question's own text before the AI
 * answers, so it arrives with a failed answer too; never saved into the chat file.
 */
export type NoteOffer = { text: string; app_id: string; game_title: string };

export type BackgroundStartResponse = {
  accepted?: boolean;
  status: "pending" | "busy" | "invalid" | "completed" | "blocked";
  request_id?: number | null;
  response?: string;
  app_id?: string;
  /** The running game's display name, for a title reachable only by name. */
  app_name?: string;
  app_context?: string;
  success?: boolean;
  applied?: AppliedResult | null;
  elapsed_seconds?: number;
  /** When set, this start finished without Ollama (e.g. sanitizer keyword command). */
  meta?: string;
  /** Set when the Ask was a bonsai:shortcut-setup-* keyword (no Ollama). */
  shortcut_setup?: ShortcutSetupKind;
  /** True when this Ask asked for thinking and the model refused; see the status type. */
  thinking_unsupported?: boolean;
  /** Model that answered, used to warn about unsupported thinking once per model. */
  model?: string | null;
  /** The "Keep this as a note?" offer a typed `remember ...` command answers with. */
  note_offer?: NoteOffer | null;
  /** The mode the question runs in, never "auto": Auto has already picked. */
  ask_mode?: string;
  /** Auto's pick, when the question was sent as Auto; null when the mode was picked by hand. */
  auto_pick?: AutoPick | null;
};

/**
 * What the AI is doing before its first thought or word, and how long that usually takes. Both times
 * count from the moment the question was accepted and are for the whole wait, not for one stage.
 * expected_ms is null with nothing to go by. first_ever is true while no wait at all is on file.
 */
export type AnswerWaitStatus = {
  stage: "notes" | "log" | "waking" | "reading";
  expected_ms: number | null;
  elapsed_ms: number;
  first_ever?: boolean;
};

/** What the small AI named of bonsAI's settings (settings_wish.py): a change, or "where is" one. */
export type SettingsWish = { kind: "change" | "where"; setting: string; value?: string };

export type BackgroundRequestStatus = {
  status: "idle" | "pending" | "completed" | "failed" | "cancelled" | "setting_offer";
  /**
   * For "setting_offer": the words asked to change one of bonsAI's settings, so no answer was written. `wish` is
   * what the small AI named, `chat_id` the chat it was asked in, and `chat_gone` true when that chat was made only
   * for this question and has been deleted again (settingOfferEnding.ts).
   */
  setting_offer?: { wish: SettingsWish; chat_id: string; chat_gone: boolean } | null;
  /** Set by the screen itself on the offer Stop or the X took with them (`abort_background_game_ai` hands it back). */
  offer_over?: "stopped" | "thrown";
  /** Set with it: that Stop had put the words back into the question box itself. */
  offer_words_back?: boolean;
  request_id: number | null;
  question: string;
  app_id: string;
  /** The running game's display name, for a title reachable only by name. */
  app_name?: string;
  app_context: "active" | "none";
  success: boolean | null;
  response: string;
  applied: AppliedResult | null;
  elapsed_seconds: number;
  error: string | null;
  started_at: number | null;
  completed_at: number | null;
  strategy_guide_branches?: StrategyGuideBranchesPayload | null;
  strategy_checklist?: StrategyChecklistPayload | null;
  /**
   * The mode the question was asked in ("speed" / "strategy" / "expert"), set by the back end when
   * the Ask is admitted and still there on the finished status. A panel that was closed and opened
   * again while the answer wrote has nothing else to learn it from. Absent on a build before this
   * existed, and "" on a keyword command that never asked the model.
   */
  ask_mode?: string | null;
  /** Auto's pick that chose `ask_mode`, pending and finished; null when picked by hand. */
  auto_pick?: AutoPick | null;
  /** How the answer was planned (the back end's answer_plan.py). `readAnswerWay` checks it where it comes in. */
  answer_plan?: unknown;
  /** A low-memory refusal's four numbers; null for every other answer. Checked where it comes in. */
  low_memory?: unknown;
  /**
   * Why a later part of a long answer failed: the status is then "cancelled", `response` the part that
   * arrived and `error` the technical reason. Null for every other answer. Checked where it comes in.
   */
  rest_missing?: unknown;
  /** True once the finished answer is in a saved chat. False or missing: do not call it kept. */
  kept_in_chat?: boolean;
  /** Why the question or answer could not be written into its chat, as "OSError: No space left on device". */
  save_error?: string | null;
  /** The finished answer's id in its saved chat, or null. */
  turn_id?: string | null;
  model_policy_disclosure?: ModelPolicyDisclosurePayload | null;
  /** True when this Ask had explicit spoiler consent (toggle and/or backend phrase match). */
  strategy_spoiler_consent_effective?: boolean;
  /**
   * The thing the backend worked out this question named — a card title such as "Wheatley" or
   * "Dreadnought Twins". The screen's own guess only reads two phrasings; the
   * backend recognises many more, so this wins when present.
   */
  strategy_spoiler_asked_entity?: string;
  /** Pyro talent-manager easter egg: optional inject chip text from last successful Ask (helpful or asshole tip). */
  preset_carousel_inject?: PresetCarouselInjectPayload | null;
  /** Present when the completed Ask was a shortcut-setup keyword. */
  shortcut_setup?: ShortcutSetupKind | null;
  /** True when the user hit Stop mid-generation (HTTP session closed locally). */
  cancelled?: boolean;
  /** Progressive assistant text while status is pending and token streaming is enabled. */
  partial_response?: string | null;
  /** True while Ollama NDJSON deltas are still arriving (faster poll cadence on the frontend). */
  streaming?: boolean;
  /** Set while a pending question waits for its first thought or word; it wins over thinking_summary. */
  wait?: AnswerWaitStatus | null;
  /** The count while a chat is summed up, or a short status the model wrote, while pending. */
  thinking_summary?: string | null;
  /**
   * True when this Ask asked for thinking and the model refused, so the backend retried
   * without it. Set only on the Ask that discovered it — later Asks on the same model skip
   * thinking up front and leave this false.
   */
  thinking_unsupported?: boolean;
  /** Model that answered, used to warn about unsupported thinking once per model. */
  model?: string | null;
  /**
   * While the answer is still being made: the newest 600 characters the model has thought so far,
   * republished on every poll, and null until the first piece of thinking arrives. The screen
   * shows its newest three sentences where the stock waiting phrase used to be.
   *
   * Absent on every build before thinking was kept, and on every Ask with thinking off — so the
   * screen must treat "not there" as "show the old waiting phrase", which is what it does.
   */
  reasoning_partial?: string | null;
  /** That thinking's newest whole lines, covered; "" when none may show (thinking_newest_lines.py). */
  reasoning_newest?: string | null;
  /**
   * How long the model has been thinking, in whole seconds, counted from its first piece of
   * thinking. It stops counting the moment the first piece of the answer arrives, so the number
   * on the fold row does not creep up while the answer types itself out.
   */
  reasoning_seconds?: number | null;
  /**
   * On a finished answer: the whole thinking the computer side kept, "" when there was none. It
   * may open with a line saying the start was cut to fit; that is the computer side's own line.
   */
  reasoning_text?: string | null;
  /** On a finished answer: a rough count of the thinking, for the Show details chip only. */
  reasoning_tokens?: number | null;
  /**
   * Named chat slot this request belongs to, so a poll can tell whether the tokens it is about
   * to paint belong to the slot the user is looking at. Set at accept time and carried on the
   * state dict, so it is still present on the terminal poll — `_chat_slot_by_request` is popped
   * before then.
   */
  chat_slot_id?: string | null;
  /**
   * The "From the notes" block's own material, published before the model call
   * so the live streaming bubble can show it from the first word (game_ai_request.py's
   * `_publish_kb_attached_notes_live`, carried into a poll by `_merge_partial_into_
   * background_status`). Empty on a turn with nothing attached; absent on a build before this
   * field existed.
   */
  kb_attached_notes?: KbAttachedNote[];
  /**
   * Whether the chat was summed up before this answer. On a pending status from the moment it is
   * known, which is before the first word, so the note or the warning line stands above the answer
   * from the start. `null` when nothing was due and on an answer stopped before any words.
   */
  chat_summary?: ChatSummaryMark | null;
  /** The person's own notes this answer reads, and how many are off: as early as `chat_summary`, and for the same reason. */
  user_notes_attached?: TransparencySnapshot["user_notes_attached"];
  user_notes_off_count?: number;
  /**
   * What the one-at-a-time job is: an ordinary question, or the *Sum up this
   * chat* button's own job, which saves no turn and has no answer to paint. Absent on a build
   * before this existed, which only ever ran questions.
   */
  kind?: "ask" | "sum_up";
  /**
   * Whole seconds the "Summing up the chat so far" line has been up, counted by the back end;
   * present only while that line is the one showing. The Session tab's button reads it for its
   * own "Summing up · N s", so the count survives the tab being rebuilt.
   */
  summing_up_seconds?: number;
  /** The offer to keep the question as a note, or null/absent when it said nothing worth keeping. */
  note_offer?: NoteOffer | null;
};

export type PresetCarouselInjectPayload = {
  text: string;
};

export type { AskAttachmentSnapshot };

export type LastExchangeSnapshot = {
  question: string;
  answer: string;
  /** Raw question sent to the backend (may differ from display thread title). */
  originalQuestion?: string;
  model?: string | null;
  attachments?: AskAttachmentSnapshot[];
  spoilerConsentEffective?: boolean;
  askMode?: import("../features/ask/bar/askMode").AskModeId;
  /** The game this exchange was asked against, for a title reachable only by name. */
  appName?: string;
  /** The thing the backend worked out this question named. */
  askedEntity?: string;
  /** Only on an exchange read back from a saved chat: the answer's id there. */
  answerId?: string;
  /** Which way this answer was given. Absent when the back end did not say. */
  way?: AnswerWay;
  /**
   * What the model thought before writing this answer, when it thought at all. Carried here so the
   * turn on screen keeps its fold row for the moment between the answer landing and the saved chat
   * reloading with the same record on the turn itself.
   */
  reasoning?: TurnReasoning;
  /**
   * Only on an exchange read back from a saved chat: the answer's saved choice buttons, which
   * the restore puts back on screen. A live exchange never carries them; its buttons come with the status.
   */
  strategyGuideBranches?: StrategyGuideBranchesPayload;
};

/**
 * The thinking of the question being answered right now, as the screen holds it between polls.
 *
 * `partial` is the newest slice the computer side published, kept once it has arrived: a later
 * poll that carries nothing must not blank the lines that are already on screen. `seconds` is what
 * the fold row shows the moment the answer starts, before the finished status arrives with the
 * same number.
 */
export type LiveReasoningSnapshot = {
  partial: string;
  seconds: number | null;
  /** The newest whole lines of the thinking, for the line under the question. */
  newest?: string;
};

/**
 * Everything the space under your question shows while the answer is being made, as one thing.
 *
 * Three facts about the same still-streaming turn: the waiting line the computer side sometimes
 * writes (the wait itself is kept apart, in answerWaitStore.ts), and — on a model that thinks, once its first thought arrives — the model's own
 * words, and which knowledge-base notes are attached so far, read off the same
 * background poll. `kbAttachedNotes` is folded in here, not passed as its own prop, because it is
 * the same kind of fact from the same poll as the other two, and because the main screen's job is
 * measured by how many separate things it passes to a tab (scripts/shell_seam.mjs): related facts about one piece of screen
 * belong in one parcel, not three.
 */
export type LiveThinkingSnapshot = {
  summary: string | null;
  reasoning: LiveReasoningSnapshot | null;
  kbAttachedNotes?: KbAttachedNote[] | null;
};

/**
 * A finished turn waiting to be written into `askThreadCollapsed`, held between the moment it
 * finishes and the moment the next Ask (or a Strategy branch pick) flushes it in. Named here so
 * the Ask hook and the pieces lifted out of it can share the same ref type.
 */
export type PendingArchiveTurn = {
  question: string;
  answer: string;
  transparency?: TransparencySnapshot | null;
  appId?: string;
  appName?: string;
  askedEntity?: string;
  spoilerConsentEffective?: boolean;
  attachments?: AskAttachmentSnapshot[];
  /**
   * The chat this turn belongs to, captured at write time. The submit path's flush-on-next-ask
   * must only replay a turn into the chat it came from — a plain chat switch deliberately leaves
   * this ref alone, so without this tag a turn archived in chat A was still sitting here when the
   * first question in a brand-new chat B ran, and got appended above B's own question: "the
   * previous chat's last question shows in a brand-new chat".
   */
  slotId?: string | null;
};

export type ReplyFollowUpPending = {
  chipId: import("../features/answer/reply-actions/replyMicroActions").ReplyMicroActionId;
  parentQuestion: string;
  parentAnswer: string;
  preferredModel: string | null;
  attachments: AskAttachmentSnapshot[];
  spoilerConsentEffective: boolean;
  askMode: import("../features/ask/bar/askMode").AskModeChoice;
};

export type AppendDesktopChatEventPayload = {
  event: "ask" | "response";
  question?: string;
  response_text?: string;
  screenshot_paths?: string[];
};

export type AppendDesktopNoteResult = {
  success: boolean;
  path?: string;
  error?: string;
};
