/**
 * Title: Saved chats list and switching
 *
 * Purpose: Owns the list of a person's saved chats — starting a new one,
 * switching to a different one, renaming, and deleting — and keeps the
 * "which chat is open right now" pointer in sync everywhere at once. A new
 * chat is saved only when something is asked in it, so the chat list does
 * not fill up with empty "New chat" entries.
 *
 * Used for: The plugin's main screen, and the row of saved chats a person
 * picks a chat from.
 *
 * Solves: A plain ref that tracks which chat is open can lag a render behind
 * the screen state driving it. This hook is the one place that changes the
 * open chat, so the two cannot disagree.
 *
 * Does not: Send a question to the AI, or check on an answer that is
 * still being written — a separate hook owns that.
 *
 * How it works: every move to another chat goes through one function, which sets the pointer, empties the
 * rows, reads the chat and, when it cannot be read, goes back and says why. The numbered list above the hook
 * itself names each call.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import { Router } from "@decky/ui";
import { toaster } from "@decky/api";

import type { LastExchangeSnapshot } from "../../../types/backgroundAsk";
import type { AskThreadCollapsedTurn, AskThreadExpandedTurnKey } from "../../../types/bonsaiUi";
import {
  createChatSlot,
  deleteChatSlot,
  getChatSlot,
  keepChatTitle,
  listChatSlots,
  renameChatSlot,
  type ChatSlot,
  type ChatSlotSummary,
} from "./chatSlotsApi";
import { toastChatChangeFailed, toastChatNotOpened } from "./chatSlotFailureToast";
import { lastExchangeFromSavedTurn, newestSavedAnswerIsFinished, turnsToCollapsedTurns } from "./chatSlotTurns";
import {
  questionsIn,
  turnsAfterSummary,
  type ChatListRow,
} from "../sum-up/chatSumUpModel";
import { NO_CHAT_MEMORY, rowsWithOpenChatSumUp, type OpenChatMemory } from "../sum-up/openChatSumUpRow";
import { useChatSumUpJob } from "../sum-up/useChatSumUpJob";
import { MAX_CHAT_SLOTS } from "./chatSlotLimit";
import { chatListToStartWith, keepChatList } from "./keptChatList";
import { leaveUnsavedChat, noteNewChatNotSaved, screenHoldsUnsaved } from "./chatNotSaved";
import { saveActiveChatSlotId } from "../../plugin-shell/pluginStorage";
import { patchPendingSessionActiveSlot } from "../../plugin-shell/bonsaiSessionSurvival";
import { registerChatListRefresh } from "../title/chatTitleStore";
import { noteQuestionPictures } from "../../ask/flow/questionPictures";

/**
 * What a caller that picks a chat FROM the new-chat spot hands to `selectSlot`: the chat underneath
 * the spot is not the place the person was in, so if the pick cannot be read, the toast says they are
 * still on a new chat and `putNewChatBack` is called, after the chat underneath is back, so the caller
 * can draw the new-chat spot again.
 */
export type SelectChatSlotOptions = { putNewChatBack?: () => void };

export type UseChatSlotsArgs = {
  activeSlotIdRef: RefObject<string | null>;
  initialActiveSlotId?: string | null;
  setAskThreadCollapsed: Dispatch<SetStateAction<AskThreadCollapsedTurn[]>>;
  setAskThreadDisplayQuestion: Dispatch<SetStateAction<string>>;
  setExpandedTurnKey: Dispatch<SetStateAction<AskThreadExpandedTurnKey>>;
  resetLiveAskPresentation?: () => void;
  /**
   * Called after a saved chat is opened, with its newest answered turn read back as the last
   * exchange, so the answer keeps its Helpful row. Not called when the chat is empty, ends on a
   * question still waiting, or the person has already moved on to another chat by the time it loaded.
   */
  restoreLastExchange?: (exchange: LastExchangeSnapshot) => void;
  /** True while the backend is generating into this slot. A slot mid-answer is never swept. */
  isSlotGenerating?: (slotId: string) => boolean;
  /**
   * True from the moment Ask is pressed until the Ask is over (the screen's own "asking" flag). The chat the
   * question went into counts as in use for all of it, including the moment before the first status read,
   * when it has no saved turn and `isSlotGenerating` is still false.
   */
  isAskInFlight?: () => boolean;
  /** The AI server every Ask uses, so Sum up this chat runs on the same one. */
  ollamaPcIp?: string;
};

/**
 * In: refs and setters the caller owns — the ref tracking which chat is
 * open, the screen-state setters that redraw the current chat's turns, and
 * two optional callbacks (one to reset the live-answer view, one to ask
 * whether a given chat is still receiving an answer right now).
 * Out: the current chat list, which one is open, and every function that
 * changes either — one bundle the screen reads from and calls into.
 * Can go wrong: the "delete an unused chat" sweep only checks a chat's
 * turn count and its name at the moment it is left; it skips a chat that
 * is mid-answer only when the caller supplies the isSlotGenerating check,
 * so a caller that omits it could see a mid-answer chat swept.
 *
 * 1. Two pieces of state hold the chat list (`summaries`) and which chat
 *    is open (`activeSlotId`); two refs mirror them for callbacks that
 *    must always see the latest value, not the one from when they were
 *    created.
 * 2. `setActiveSlot()` is the only place the open chat changes: it updates
 *    the ref, saves the choice to disk, and updates the state that
 *    redraws the screen, all in one place.
 * 3. `applySlotTranscript()` turns a chat's raw list of turns into what
 *    the screen actually draws, and remembers how many turns that chat
 *    has — used later to tell whether it was ever used.
 * 4. `refreshSummaries()` reloads the chat list from the backend.
 * 5. `sweepIfNeverUsed()` quietly deletes a chat that was opened, still
 *    has no turns, was never renamed away from "New chat", and is not
 *    currently receiving an answer or the chat an Ask was just sent from
 *    — so the chat list does not fill up
 *    with empty entries nobody meant to keep.
 * 6. `reloadActiveSlotTranscript()` refreshes the chat list and reloads
 *    the currently open chat's transcript, or clears the screen if no
 *    chat is open.
 * 7. `selectSlot()` switches to a different chat: it loads the new chat's
 *    transcript (or clears the screen for "no chat"), then sweeps the
 *    chat just left if it turned out to be unused.
 * 8. `openNewChat()` is "New chat": it switches to no chat and saves
 *    nothing. `createSlot()` saves an empty "New chat", tagged with whichever
 *    game is running, and switches to it; only the held question at ten
 *    chats uses it, and asks into it at once.
 * 9. `renameSlot()` and `deleteSlot()` rename or remove a chat and refresh
 *    the list; deleting the currently open chat falls back to whichever
 *    chat is now first in the list.
 * 10. `ensureActiveSlotForAsk()` is for typing a question with no chat
 *     open (a new chat) — it creates one first, named after that question, so
 *     there is always a chat for the answer to land in. At ten chats the
 *     back end refuses to make another, so the question goes into the
 *     newest chat instead, with a short notice; nothing is deleted.
 * 11. The hook hands all of the above back together at the end, so the
 *     screen has one bundle: the chat list, which one is open, and every
 *     action that can change either.
 */
export function useChatSlots({
  activeSlotIdRef,
  initialActiveSlotId = null,
  setAskThreadCollapsed,
  setAskThreadDisplayQuestion,
  setExpandedTurnKey,
  resetLiveAskPresentation,
  restoreLastExchange,
  isSlotGenerating,
  isAskInFlight,
  ollamaPcIp = "",
}: UseChatSlotsArgs) {
  const [summaries, setSummaries] = useState<ChatSlotSummary[]>(chatListToStartWith);
  const [activeSlotId, setActiveSlotIdState] = useState<string | null>(
    initialActiveSlotId ?? activeSlotIdRef.current,
  );
  /** Mirror of `summaries` for callbacks that must not re-close over the list on every refresh. */
  const summariesRef = useRef<ChatSlotSummary[]>(summaries);
  /** Turns on screen for the active slot; -1 until a transcript has been applied. */
  const activeSlotTurnCountRef = useRef(-1);
  /**
   * The open chat's own summary and whether there is anything to sum up, set from the
   * same load that sets its transcript and blanked wherever the transcript is blanked, so a card
   * can never show under a different chat than the one it belongs to.
   */
  const [chatMemory, setChatMemory] = useState<OpenChatMemory>(NO_CHAT_MEMORY);
  /**
   * The newest saved chat read onto the screen. A pick that cannot be read puts it back, so the person
   * returns to the chat they left with its rows and its card, without a second read that may fail too.
   */
  const lastShownSlotRef = useRef<ChatSlot | null>(null);
  const applySlotMemory = useCallback((slot: ChatSlot) => {
    lastShownSlotRef.current = slot;
    const summary = slot.summary ?? null;
    setChatMemory({
      slotId: slot.id,
      summary,
      canSumUp: slot.can_sum_up === true,
      questionsAfterSummary: questionsIn(turnsAfterSummary(slot.turns ?? [], summary)),
    });
  }, []);
  /** After the button's own summary lands: only the card and the button change, not the transcript. */
  const refreshSlotMemory = useCallback(
    async (slotId: string) => {
      if (activeSlotIdRef.current !== slotId) return;
      const slot = await getChatSlot(slotId);
      if (slot && activeSlotIdRef.current === slotId) applySlotMemory(slot);
    },
    [activeSlotIdRef, applySlotMemory],
  );
  const { runningSlotId, seconds: sumUpSeconds, start: startSumUpJob, stop: stopSumUpJob, justSummedUp, clearJustSummedUp } =
    useChatSumUpJob(refreshSlotMemory, activeSlotId);

  /*
   * The one place the active slot changes, which is why the persistence goes here rather than at
   * each call site: `selectSlot`, `createSlot`, `deleteSlot`, `ensureActiveSlotForAsk` and the
   * *Clear cache* detach all route through it. Writing null clears the stored pointer, so the
   * detach that keeps Clear cache clean keeps working across a reopen.
   *
   * It also corrects the note a popup took when it opened, if one is waiting: the Delete chat box
   * (and New chat at ten chats) changes the open chat while the box is up, and the screen rebuilt
   * as the box closes restores that note, so it must name the chat that is open now, not the one
   * that was open before.
   */
  const setActiveSlot = useCallback(
    (id: string | null) => {
      /* No chat, or another one, takes the screen. The panel coming back to its own chat is neither. */
      if (id === null || id !== activeSlotIdRef.current) leaveUnsavedChat();
      activeSlotIdRef.current = id;
      saveActiveChatSlotId(id);
      patchPendingSessionActiveSlot(id);
      setActiveSlotIdState(id);
    },
    [activeSlotIdRef],
  );

  /*
   * `fallbackAppId` is the slot's own `origin_app_id`, used only for turns saved before the
   * backend recorded one per turn. Passing it here rather than defaulting inside the mapper
   * keeps the mapper honest about where the guess comes from.
   */
  const applySlotTranscript = useCallback(
    (turns: Parameters<typeof turnsToCollapsedTurns>[0], fallbackAppId = "", fallbackAppName = "", keepLive = false) => {
      const { collapsed, pendingQuestion, pendingPictures } = turnsToCollapsedTurns(turns, fallbackAppId, fallbackAppName);
      if (pendingQuestion) noteQuestionPictures(pendingPictures, pendingQuestion);
      /* A pending question counts: a slot whose first answer is still being written is in use. */
      activeSlotTurnCountRef.current = collapsed.length + (pendingQuestion ? 1 : 0);
      /* `keepLive`: some of what is shown is in no file, so the file's rows never take rows away, and the live
         question and answer stay under them. */
      setAskThreadCollapsed(keepLive ? (shown) => (shown.length > collapsed.length ? shown : collapsed) : collapsed);
      const pending = pendingQuestion ?? "";
      setAskThreadDisplayQuestion(keepLive ? (live) => live || pending : pending);
      setExpandedTurnKey(keepLive || pendingQuestion || !collapsed.length ? "live" : collapsed[collapsed.length - 1]!.id);
      return { collapsed, pendingQuestion };
    },
    [setAskThreadCollapsed, setAskThreadDisplayQuestion, setExpandedTurnKey],
  );

  /**
   * True from a question asked with no chat to put it in (the back end refused to make one) until a chat
   * is next opened: that answer is on screen, unsaved, and has nowhere else to live.
   */
  const unsavedAskOnScreenRef = useRef(false);
  /**
   * The screen's reload from "no chat open" blanks the live answer along with the question. Left on screen,
   * the answer of a chat that was just deleted drew under a blank question as "..." (the Delete chat box
   * rebuilds the tab, and the start-up read gave the answer back). An answer asked unsaved is kept.
   */
  const blankLiveAnswerWithNoChat = useCallback(() => {
    if (!unsavedAskOnScreenRef.current) resetLiveAskPresentation?.();
  }, [resetLiveAskPresentation]);

  const refreshSummaries = useCallback(async () => {
    const rows = await listChatSlots();
    summariesRef.current = rows;
    keepChatList(rows);
    setSummaries(rows);
    return rows;
  }, []);

  /* The chats menu re-reads the list each time it opens (chatTitleStore.ts): a chat added or removed behind
     the plugin's back is otherwise missed until a reload. */
  const refreshOwnerRef = useRef<object>({});
  useEffect(() => registerChatListRefresh(refreshOwnerRef.current, refreshSummaries), [refreshSummaries]);

  /**
   * "A new chat" as a person sees it: nothing asked in it and nobody has named it. The sweep below and
   * the words of a failed pick (`goBackTo`) both ask this one question, so they cannot disagree.
   */
  const isNewChatNobodyUsed = useCallback((slotId: string, turnCount: number): boolean => {
    if (turnCount !== 0) return false;
    return (summariesRef.current.find((s) => s.id === slotId)?.label ?? "") === "New chat";
  }, []);

  /* The chat the last Ask was sent to: in use while that Ask is on its way (`isAskInFlight`), even before it has a
     saved turn or a first status read. Set where the Ask picks its chat, so no other path has to remember. */
  const askedSlotRef = useRef<string | null>(null);
  /* Read through a ref: the caller passes a fresh arrow each render, and as a dependency it would re-make
     the sweep, the chat switch and everything hung on them every render (an update loop). */
  const isAskInFlightRef = useRef(isAskInFlight);
  isAskInFlightRef.current = isAskInFlight;

  /*
   * The unused-chat sweep: a chat that was created and then never used (zero turns, still wearing the
   * default "New chat" name) deletes itself when the user switches away from it. Left alone, such a chat
   * sits in the rotation forever looking almost identical to the [+] screen, so it reads as "two new chat
   * screens". A renamed empty chat is kept (the rename says "I mean to use this"), and a slot the backend
   * is generating into is never touched: its first turns simply have not landed yet.
   */
  const sweepIfNeverUsed = useCallback(
    (slotId: string, turnCount: number) => {
      if (!isNewChatNobodyUsed(slotId, turnCount)) return;
      if (isSlotGenerating?.(slotId)) return;
      if (askedSlotRef.current === slotId && isAskInFlightRef.current?.()) return;
      void deleteChatSlot(slotId).then(
        (ok) => {
          if (ok) void refreshSummaries();
        },
        () => undefined, // Nobody pressed anything: the empty chat stays in the list.
      );
    },
    [isNewChatNobodyUsed, isSlotGenerating, refreshSummaries],
  );

  const reloadActiveSlotTranscript = useCallback(async () => {
    /*
     * The slot list is stale the moment an answer archives: appending the first turn renames the
     * slot after its question (chat_slot_service.append_turn), and every append bumps updated_at,
     * which is the row's ordering. Without this the row kept saying "New chat" over a finished
     * conversation. Fire-and-forget: the transcript below must not
     * wait on the list.
     */
    void refreshSummaries();
    const sid = activeSlotIdRef.current;
    /* Words no file holds: the screen is the only place they are, so nothing is read over them. */
    if (screenHoldsUnsaved(sid)) return;
    if (!sid) {
      activeSlotTurnCountRef.current = -1;
      setAskThreadCollapsed([]);
      setAskThreadDisplayQuestion("");
      setExpandedTurnKey("live");
      setChatMemory(NO_CHAT_MEMORY);
      blankLiveAnswerWithNoChat();
      return;
    }
    const slot = await getChatSlot(sid);
    if (!slot) return;
    applySlotTranscript(slot.turns, slot.origin_app_id ?? "", slot.origin_app_name ?? "");
    applySlotMemory(slot);
  }, [applySlotMemory, applySlotTranscript, blankLiveAnswerWithNoChat, refreshSummaries, setAskThreadCollapsed, setAskThreadDisplayQuestion, setExpandedTurnKey]);

  /*
   * A chat read from disk onto the screen: its rows, its card, and (for a finished newest answer) the
   * last exchange, which a chat opened from disk does not have, so the reply row (Helpful / Not really /
   * chips) is drawn. Not while the chat ends on a question still owed an answer, and not if the person
   * moved on during the load (the same guard selectSlotChecked uses against a ghost reply). And only for a
   * finished answer: a stopped partial answer or a saved error is not something to rate or retry (the
   * back end marks those turns; see newestSavedAnswerIsFinished).
   */
  const presentSlot = useCallback(
    (slot: ChatSlot, slotId: string) => {
      const keepLive = screenHoldsUnsaved(slotId);
      const { collapsed, pendingQuestion } = applySlotTranscript(
        slot.turns,
        slot.origin_app_id ?? "",
        slot.origin_app_name ?? "",
        keepLive,
      );
      applySlotMemory(slot);
      if (!keepLive && !pendingQuestion && activeSlotIdRef.current === slotId && newestSavedAnswerIsFinished(slot.turns)) {
        const exchange = lastExchangeFromSavedTurn(collapsed[collapsed.length - 1]);
        if (exchange) restoreLastExchange?.(exchange);
      }
    },
    [activeSlotIdRef, applySlotMemory, applySlotTranscript, restoreLastExchange],
  );

  /*
   * A chat that could not be read: the person goes back to the one they left, with its rows, and is
   * told. The rows come from what was last drawn (nothing to fetch, so it cannot fail the same way); a
   * quiet read follows to catch up with anything saved since. Going back to no chat needs no rows.
   * Left from a new chat, the words say they are still on a new chat: picked from the new-chat spot
   * (`putNewChatBack`, which the caller is told last, once the chat underneath is back, so it can draw
   * the spot again), from no chat (the +; not the fallback after a delete, `leavingGone`), or from a
   * saved chat that nothing was asked in (`isNewChatNobodyUsed`, the state itself, so no caller has to
   * remember to say so).
   */
  const goBackTo = useCallback(
    async (leavingId: string | null, leavingTurnCount: number, putNewChatBack?: () => void, leavingGone = false, failure?: unknown) => {
      const wasNewChat = !!putNewChatBack || (leavingId ? isNewChatNobodyUsed(leavingId, leavingTurnCount) : !leavingGone);
      setActiveSlot(leavingId);
      if (!leavingId) lastShownSlotRef.current = null;
      const shown = lastShownSlotRef.current;
      if (leavingId && shown?.id === leavingId) presentSlot(shown, leavingId);
      toastChatNotOpened(failure, wasNewChat, leavingId);
      if (leavingId) {
        try {
          await reloadActiveSlotTranscript();
        } catch {
          /* Same trouble as the read that failed; the rows drawn above stand. */
        }
      }
      putNewChatBack?.();
    },
    [isNewChatNobodyUsed, presentSlot, reloadActiveSlotTranscript, setActiveSlot],
  );

  /*
   * Resolves `false` only when a chat was asked for and the back end had no such chat; every other
   * outcome (switched, or switched to no chat) is `true`. `selectSlot` and `restoreRememberedSlot`
   * below are the two doors onto it.
   *
   * `restoring` is the plugin coming back to the chat it remembers: the rows on screen are already that
   * chat's (the session note put them back), so they are left alone while the chat is read again.
   * `leavingGone` is the delete path: the chat being left no longer exists, so a read that fails lands
   * on no chat, never back on the deleted one, and there is nothing to sweep.
   */
  const selectSlotChecked = useCallback(
    async (
      slotId: string | null,
      { restoring = false, leavingGone = false, putNewChatBack }: { restoring?: boolean; leavingGone?: boolean } & SelectChatSlotOptions = {},
    ): Promise<boolean> => {
      /* Captured before anything below overwrites them: they describe the slot being LEFT. */
      const leavingId = activeSlotIdRef.current;
      const leavingTurnCount = activeSlotTurnCountRef.current;
      unsavedAskOnScreenRef.current = false;
      setActiveSlot(slotId);
      /*
       * Blank the live answer BEFORE the transcript round-trip below, not after: the fetch is
       * async, and activeSlotId already says "the new chat" the instant setActiveSlot returns
       * above. Waiting for the fetch to resolve left the OLD chat's finished reply on screen,
       * wearing the new chat's identity, for the length of one RPC (a "ghost reply").
       */
      resetLiveAskPresentation?.();
      /*
       * The saved rows are the same case: until the new chat has been read they are still the chat
       * being LEFT, drawn under the new chat's name (and for good if the read never answers). They
       * are blanked at the switch from one chat to another. Not on a restore, where they are the
       * right chat's already.
       */
      if (slotId && !restoring && leavingId && leavingId !== slotId) {
        activeSlotTurnCountRef.current = -1;
        setAskThreadCollapsed([]);
        setAskThreadDisplayQuestion("");
        setExpandedTurnKey("live");
      }
      // Same reason as the live answer above: the chat being left must not lend its card to the next.
      setChatMemory(NO_CHAT_MEMORY);
      let loaded = true;
      if (!slotId) {
        activeSlotTurnCountRef.current = -1;
        setAskThreadCollapsed([]);
        setAskThreadDisplayQuestion("");
        setExpandedTurnKey("live");
      } else {
        let slot: ChatSlot | null = null;
        let failure: unknown;
        try {
          slot = await getChatSlot(slotId, (refusal) => (failure = refusal));
        } catch (e) {
          /* A restore keeps the old way: the error goes to its caller and the remembered chat stays. */
          if (restoring) throw e;
          failure = e;
        }
        loaded = !!slot;
        if (slot) {
          presentSlot(slot, slotId);
        } else if (!restoring && activeSlotIdRef.current === slotId) {
          await goBackTo(leavingGone ? null : leavingId, leavingTurnCount, putNewChatBack, leavingGone, failure);
          /* No sweep: the chat gone back to is open again, not left. */
          return false;
        }
      }
      if (leavingId && leavingId !== slotId && !leavingGone) {
        sweepIfNeverUsed(leavingId, leavingTurnCount);
      }
      return loaded;
    },
    [
      goBackTo,
      presentSlot,
      resetLiveAskPresentation,
      setActiveSlot,
      setAskThreadCollapsed,
      setAskThreadDisplayQuestion,
      setExpandedTurnKey,
      sweepIfNeverUsed,
    ],
  );

  const selectSlot = useCallback(
    async (slotId: string | null, options?: SelectChatSlotOptions) => {
      await selectSlotChecked(slotId, options);
    },
    [selectSlotChecked],
  );

  /*
   * The panel coming back to the chat it remembers. If that chat is gone (the saved chats were
   * wiped or restored from an older copy while the screen's own memory stayed), the pointer is
   * dropped, not kept: keeping it sent the next question to a chat that does not exist, where the
   * back end made a bare chat under the dead id or, at ten chats, filed nothing. Not if the person
   * has already moved to another chat while this loaded.
   */
  const restoreRememberedSlot = useCallback(
    async (slotId: string) => {
      const loaded = await selectSlotChecked(slotId, { restoring: true });
      if (!loaded && activeSlotIdRef.current === slotId) await selectSlotChecked(null);
    },
    [activeSlotIdRef, selectSlotChecked],
  );

  /*
   * "New chat" (the + beside the name, and the chats menu's): no chat is open and nothing is saved, so the
   * title's "not saved yet" is true and none of the ten places is taken. The first question makes the chat,
   * named after it (`ensureActiveSlotForAsk`). Saving an empty one at the press left it on disk and in the
   * list whenever the panel was closed there.
   */
  const openNewChat = useCallback(() => selectSlot(null), [selectSlot]);

  const createSlot = useCallback(async () => {
    const running = Router.MainRunningApp;
    /*
     * Always "New chat", game or no game: with a game running and no
     * label the back end names the chat after the game, and the sweep above knows only "New chat", so
     * the empty chat stayed on disk. The game still rides on the chat's own fields; the first question
     * renames it (the back end renames a "New chat" after the first question).
     */
    const slot = await createChatSlot({
      originAppId: running?.appid?.toString() ?? "",
      appName: running?.display_name ?? "",
      label: "New chat",
    });
    if (!slot) return null;
    await refreshSummaries();
    await selectSlot(slot.id);
    return slot;
  }, [refreshSummaries, selectSlot]);

  /*
   * `fromTitleOffer`: a yes on the summary card's title offer -- the same rename, only
   * not marked as typed by hand. The card is reloaded either way, so an open offer never outlives
   * a rename of the open chat.
   */
  const renameSlot = useCallback(
    async (slotId: string, label: string, options: { fromTitleOffer?: boolean } = {}) => {
      const saved = await renameChatSlot(slotId, label, options);
      if (!saved) return false;
      await refreshSummaries();
      await refreshSlotMemory(slotId);
      return true;
    },
    [refreshSlotMemory, refreshSummaries],
  );

  /** Keep, on the title offer: closes the offer without renaming the chat. */
  const keepSlotTitle = useCallback(
    async (slotId: string) => {
      if (!(await keepChatTitle(slotId))) return false;
      await refreshSlotMemory(slotId);
      return true;
    },
    [refreshSlotMemory],
  );

  const deleteSlot = useCallback(
    async (slotId: string) => {
      const ok = await deleteChatSlot(slotId);
      if (!ok) return false;
      const wasActive = activeSlotIdRef.current === slotId;
      await refreshSummaries();
      if (wasActive) {
        const rows = await listChatSlots();
        await selectSlotChecked(rows[0]?.id ?? null, { leavingGone: true });
      }
      return true;
    },
    [refreshSummaries, selectSlotChecked],
  );

  /* A chat the plugin made for a question and has deleted again (it got an offer, not an answer): leave it. */
  const chatTakenBack = useCallback(
    (slotId: string) => {
      if (activeSlotIdRef.current === slotId) setActiveSlot(null);
      void refreshSummaries();
    },
    [activeSlotIdRef, refreshSummaries, setActiveSlot],
  );

  const ensureActiveSlotForAsk = useCallback(
    async (question: string) => {
      const existing = activeSlotIdRef.current;
      if (existing) {
        askedSlotRef.current = existing;
        clearJustSummedUp(existing);
        return existing;
      }
      const running = Router.MainRunningApp;
      let slot: ChatSlot | null;
      try {
        slot = await createChatSlot({
          originAppId: running?.appid?.toString() ?? "",
          appName: running?.display_name ?? "",
          firstQuestion: question,
          keepUnsaved: screenHoldsUnsaved(null) || undefined,
        });
      } catch (e) {
        /* Storage full, chat folder locked: the question is still asked, and the person is told. */
        unsavedAskOnScreenRef.current = true;
        noteNewChatNotSaved(e);
        return null;
      }
      if (!slot) {
        /*
         * No new chat is not always a failure: at ten chats the back end refuses, and a
         * question sent with no chat is answered on screen but never saved, so the answer vanished
         * when the screen reloaded from no chat. Deleting a chat to make room is never ours to do
         * here (only the Delete chat box does that). Normally the Ask never gets this far at ten chats:
         * its first step (useAskAtChatLimit.tsx) opens the "pick a chat to delete" list before
         * anything is sent. This is the safety net for a chat list that was a moment stale: the question
         * goes into the newest chat, and the person is told. Any other refusal: the
         * question is asked unsaved.
         */
        const rows = await refreshSummaries();
        const newest = rows[0];
        if (!newest || rows.length < MAX_CHAT_SLOTS) {
          unsavedAskOnScreenRef.current = true;
          return null;
        }
        askedSlotRef.current = newest.id;
        setActiveSlot(newest.id);
        toaster.toast({
          title: "Ten chats are saved",
          body: "You have 10 chats, so this question went into your newest chat. Nothing was deleted.",
          duration: 5000,
        });
        return newest.id;
      }
      await refreshSummaries();
      unsavedAskOnScreenRef.current = false;
      askedSlotRef.current = slot.id;
      setActiveSlot(slot.id);
      return slot.id;
    },
    [clearJustSummedUp, refreshSummaries, setActiveSlot],
  );

  const rows = useMemo<ChatListRow[]>(() => rowsWithOpenChatSumUp(summaries, activeSlotId, chatMemory, {
    runningSlotId,
    seconds: sumUpSeconds,
    justSummedUp,
    start: (slotId) => startSumUpJob(slotId, ollamaPcIp),
    stop: stopSumUpJob,
    rename: (slotId, title) =>
      void renameSlot(slotId, title, { fromTitleOffer: true }).catch((e) => toastChatChangeFailed("rename", e)),
    keepTitle: (slotId) => void keepSlotTitle(slotId),
  }), [
    activeSlotId,
    chatMemory,
    justSummedUp,
    keepSlotTitle,
    ollamaPcIp,
    renameSlot,
    runningSlotId,
    startSumUpJob,
    stopSumUpJob,
    sumUpSeconds,
    summaries,
  ]);

  return {
    summaries: rows,
    activeSlotId,
    setActiveSlot,
    refreshSummaries,
    reloadActiveSlotTranscript,
    selectSlot,
    restoreRememberedSlot,
    createSlot,
    openNewChat,
    renameSlot,
    deleteSlot,
    ensureActiveSlotForAsk,
    chatTakenBack,
  };
}
