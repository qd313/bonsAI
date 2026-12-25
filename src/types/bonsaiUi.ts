/**
 * Title: Shapes of things on the Ask screen
 *
 * Purpose: Names the shape of several pieces of data the Ask screen
 * passes around — an attached screenshot, a game-context marker, a
 * branch picker or checklist parsed out of a Strategy answer, and, the
 * largest one, a single finished question-and-answer pair as it is kept
 * in the on-screen conversation history.
 *
 * Used for: Wherever the frontend needs to describe one of these shapes —
 * the Ask screen, the screenshot picker, and the code that keeps the
 * on-screen conversation in sync with what actually happened.
 *
 * Does not: Define anything about how a chat is saved to disk — see the
 * chat-slot data shapes for that. These are the shapes used while a
 * conversation is actively on screen.
 */
import type { ChatSlotTurnTransparency, TransparencySnapshot } from "./inputTransparency";

/**
 * What a saved answer says about summing the chat up before it: "written",
 * or "failed" -- with the way it failed after a colon when the back end knew ("failed:timed_out").
 */
export type ChatSummaryMark = "written" | "failed" | `failed:${string}`;

export type AppliedResult = {
  tdp_watts: number | null;
  gpu_clock_mhz: number | null;
  errors: string[];
};

export type AskAttachment = {
  path: string;
  name: string;
  source: "capture" | "recent" | "picker";
  preview_data_uri?: string;
  size_bytes?: number;
  app_id?: string;
};

/** The part of an attachment that goes with a question and is kept with it. */
export type AskAttachmentSnapshot = {
  path: string;
  name: string;
  source: string;
  app_id: string;
};

export type ScreenshotItem = {
  path: string;
  name: string;
  mtime: number;
  size_bytes?: number;
  source: string;
  app_id?: string;
  preview_data_uri?: string;
  capture_method?: string;
};

export type OllamaContextUi =
  | {
      app_id: string;
      app_context: "active" | "none";
      /** The running game's name, so a name-only game can open its spoiler box while streaming. */
      app_name?: string;
      /** The backend's own guess at the named boss/thing, published before the answer completes. */
      asked_entity?: string;
      /**
       * Whether this Ask has spoiler consent ("spoilers are okay" in the question, or the toggle),
       * published by the pending poll before the answer completes. `lastExchange` carries the
       * same fact only after completion, so without this the live bubble covers every hidden block
       * that streams in first.
       */
      spoiler_consent?: boolean;
      /** The low-memory warning's four numbers, from the finished status; absent for any other answer. */
      low_memory?: LowMemoryMarker;
      /** Why the rest of the answer on screen did not arrive, from the finished status; absent otherwise. */
      rest_missing?: RestMissing;
      /** How summing the chat up before this answer went, from the first poll that knows it to the last status. */
      chat_summary?: ChatSummaryMark;
      /** The person's own notes this answer reads, known as early; absent when it reads none and none are off. */
      notes_read?: Pick<TransparencySnapshot, "user_notes_attached" | "user_notes_off_count">;
    }
  | null;

/** Parsed from Ollama when Ask mode is Strategy Guide and the model emitted a branch picker block. */
export type StrategyGuideBranchesPayload = {
  question: string;
  options: { id: string; label: string }[];
};

/** Parsed from Strategy follow-up replies (`bonsai-strategy-checklist` fence). */
export type StrategyChecklistPayload = {
  title: string;
  items: { id: string; label: string }[];
  /** The saved chat and the answer in it the list came with. Both or neither; neither on an older saved list. */
  chatSlotId?: string;
  turnId?: string;
};

export type StrategyChecklistState = StrategyChecklistPayload & {
  checkedIds: string[];
  /** Steps the player opened by hand on the route look; saved with the ticks. Missing means none. */
  revealedIds?: string[];
  appId?: string;
  appName?: string;
};

/**
 * What a model that can think wrote to itself before it wrote the answer, kept with the turn.
 *
 * `text` is the whole thing the computer side kept, capped, and it may open with a line saying the
 * start was cut to fit — that line is written by the computer side and is just text here.
 * `seconds` is how long the thinking took, and can be missing on a turn saved by an older build.
 * `tokens` is an estimate, shown on the Show details chip only, never on the fold row.
 */
export type TurnReasoning = {
  text: string;
  seconds: number | null;
  tokens: number;
};

/**
 * Auto's pick for a question sent as Auto: the answer mode it chose, the key of the
 * reason, and the reason's words from the back end's fixed table (never words of the question).
 * Absent or null when the mode was picked by hand. Never "auto" as a mode.
 */
export type AutoPick = { mode: "speed" | "strategy" | "expert"; reason_key: string; reason: string };

/**
 * The low-memory warning's four numbers in MB, as the back end's marker sends them: free, what the AI needs,
 * what would be left (below 0 when the AI needs more than is free) and what bonsAI keeps back. They are the Deck's
 * ordinary memory's or its graphics memory's, whichever is further under what is kept back. Checked by
 * `normalizeLowMemory` wherever it comes in.
 */
export type LowMemoryMarker = { available_mb: number; needed_mb: number; left_mb: number; limit_mb: number };

/** Which way an answer was given, off the back end's plan for it, with the length that plan ended on ("glance" is Quick's). */
export type AnswerWay = {
  control: "auto" | "quick";
  length: string;
  /** The way was picked for this question alone (a suggestion on Auto, "Tell me more", "Too short"), not the saved choice. */
  thisOnce?: true;
  /** A reply to a thank-you, a greeting or the time of day: there is no more to tell. */
  smallTalk?: true;
};

/** Why the rest of a long answer did not arrive. Checked by `normalizeRestMissing` wherever it comes in. */
export type RestMissing = "too_slow" | "lost" | "error";

/**
 * An answer's second part, kept inside the answer it goes on from: the rest of it (`more`) or a list of steps
 * (`steps`), how it ended, and its own thinking and details when it has them. `chat_slot_service.py` saves it.
 */
export type AnswerSecondPart = {
  part: "more" | "steps";
  text: string;
  status: "done" | "stopped" | "failed";
  reasoning?: TurnReasoning;
  details?: ChatSlotTurnTransparency | null;
};

/**
 * One completed Ask round shown in the session thread.
 *
 * `transparency` is the full snapshot for a turn archived live this session, but a turn
 * restored from a chat slot (`chatSlotTurns.ts`) only ever carries the trimmed
 * `ChatSlotTurnTransparency` shape the backend persisted alongside it — see
 * `transparency_snapshot_for_chat_slot` in transparency_service.py.
 */
export type AskThreadCollapsedTurn = {
  /** The QUESTION's id in the saved chat; the answer's own is `answerId`. */
  id: string;
  /** The answer's id in the saved chat. Absent on a turn not read back from its chat yet. */
  answerId?: string;
  /** The answer's second part, when it has one. */
  more?: AnswerSecondPart;
  /** When the answer was saved, in seconds since 1970 (`createdAt` is the question's time). */
  answeredAt?: number;
  /** "Did it work?": the player said this answer worked, and was asked about it. Absent otherwise. */
  worked?: boolean;
  askedHowItWent?: boolean;
  question: string;
  /**
   * The caption the user saw for this question, when it differs from `question` (the composed
   * prompt — e.g. a branch pick shows "I'm at: …" but sends "[Strategy follow-up] I'm at: …").
   * Header rendering prefers this; everything that reasons about the turn (spoiler unwrap, copy
   * text, follow-up context) keeps reading `question`.
   */
  questionDisplay?: string;
  /** The pictures the question was asked with, for asking it again. Absent when that is not known. */
  attachments?: AskAttachmentSnapshot[];
  answer: string;
  transparency?: TransparencySnapshot | ChatSlotTurnTransparency | null;
  /**
   * AppID this turn was asked against. Optional so older session-survival snapshots still parse.
   * Stored per turn rather than read from live context because "named bosses are not spoilers"
   * is a per-game rule — reusing the current AppID would apply one game's allowlist entry to
   * another game's answer after the player switches titles.
   */
  appId?: string;
  /**
   * The game's display name for the same turn, alongside `appId` — needed for a title reachable
   * only by name, an emulator shortcut with no Steam AppID. Optional for the same
   * reason `appId` is: older session-survival snapshots and turns saved before this field existed
   * still parse.
   */
  appName?: string;
  /**
   * The thing the backend worked out this question named — a card title such as "Wheatley" or
   * "Dreadnought Twins". Unlike `spoilerConsentEffective`, this is persisted: it
   * is a fact about the question, not a live decision, so a reopened chat needs it too.
   */
  askedEntity?: string;
  /**
   * True when the user consented to spoilers for this turn (unwrap all fences in history). Saved
   * with the answer, so a chat reloaded when the reply lands keeps it.
   */
  spoilerConsentEffective?: boolean;
  /**
   * What the model thought before it wrote this answer, when it thought at all. Missing on every
   * turn saved before thinking was kept, on every turn answered with thinking off, and on any
   * model that cannot think — so "missing" is the ordinary case, not a fault, and a turn without
   * it draws exactly as it always did.
   */
  reasoning?: TurnReasoning;
  /**
   * Whether this answer summed the chat up first, read straight off the saved
   * assistant turn's own `chat_summary`. Absent on every turn saved before this existed and on
   * every turn where summing up did not happen -- "missing" is the ordinary case, the same as
   * `reasoning` above.
   */
  chatSummary?: ChatSummaryMark;
  /**
   * When the question was asked, in seconds since 1970, straight off the saved turn. It is
   * what the "N earlier" list groups by day with. Absent on a turn minted this session before its
   * chat reloaded from disk (the grouping reads the time from its `turn-<ms>-` id instead) and on
   * any turn restored without a date; the grouping puts those under "Earlier".
   */
  createdAt?: number;
  /**
   * Auto's pick for this answer: the mode it chose and why, straight off the saved
   * answer's `auto_pick`. Absent when the mode was picked by hand and on older turns.
   */
  autoPick?: AutoPick;
  /** Which way this answer was given, off the saved answer's `answer_plan`. Absent on an older answer. */
  way?: AnswerWay;
  /**
   * The low-memory warning's four numbers, straight off the saved answer's `low_memory`, so the room bar is
   * drawn from them after a reopen. Absent on every other answer and on a warning saved before they were kept.
   */
  lowMemory?: LowMemoryMarker;
  /** Why the rest of this answer did not arrive, off the saved answer's `rest_missing`, for the line under it. */
  restMissing?: RestMissing;
  /**
   * How the saved answer ended when it was not a finished one, straight off the saved answer's `outcome`:
   * "stopped" is what lets a reopened chat say so under the newest one. Absent on a finished answer.
   */
  outcome?: "stopped" | "failed";
  /**
   * The answer's choice buttons, straight off the saved answer's `strategy_guide_branches`,
   * so a chat reopened after a reload can draw them under its newest answer. Absent when it had none.
   */
  strategyGuideBranches?: StrategyGuideBranchesPayload;
};

/** Accordion key for the Ask transcript: archived turn id, live turn, or all collapsed. */
export type AskThreadExpandedTurnKey = string | "live" | null;
