"""Title: The shape of "how is my Ask coming along"

Purpose: An Ask that is still thinking runs in the background while the screen checks
back roughly once a second asking "done yet?". This file is every shape that check can be
answered with: brand new and idle, just accepted and about to start, finished because a
quick built-in command answered it directly, and the small in-progress snapshot -- the
partial reply and the "thinking..." line -- that gets filled in while the AI is still
replying.
Used for: Every place the plugin's front-door file starts, finishes, or resets the status
of a background Ask.
Solves: Without one shared definition, each of those places would build this status by
hand, and it is easy for two hand-built copies to end up with slightly different fields --
one missing something the screen's polling code expects to find.
Does not: Hold the lock that guards this status, the task handle for the AI call itself,
or decide how a new snapshot gets merged into the status already published -- those stay
with the plugin's own class.
"""

from typing import Any, Optional

# Sentinel for "do not add this key at all", distinct from an explicit None value.
# `shortcut_setup` is absent from most states and the frontend distinguishes absent from null.
OMIT = object()


def new_background_state() -> dict[str, Any]:
    """The idle default. Every other state in this module carries exactly these keys."""
    return {
        "status": "idle",
        "request_id": None,
        "question": "",
        "app_id": "",
        # Display name of the running game, alongside "app_id" — needed for a title reachable
        # only by name (an emulator shortcut with no Steam AppID).
        "app_name": "",
        "app_context": "none",
        "success": None,
        "response": "",
        "applied": None,
        "elapsed_seconds": 0,
        "error": None,
        "started_at": None,
        "completed_at": None,
        "strategy_guide_branches": None,
        "model_policy_disclosure": None,
        "preset_carousel_inject": None,
        "partial_response": None,
        "streaming": False,
        "thinking_summary": None,
        "thinking_unsupported": False,
        "model": None,
        # The model's own thinking. `reasoning_partial`/`reasoning_seconds` are read
        # while an answer is pending (live, newest 600 characters); `reasoning_text` (capped at
        # 6,000 characters) and `reasoning_tokens` (an estimate) join `reasoning_seconds` once the
        # answer is done. All stay at their "nothing to show" default on a turn with no thinking
        # -- thinking Off, or a model that cannot think.
        "reasoning_partial": None,
        "reasoning_seconds": None,
        "reasoning_text": "",
        "reasoning_tokens": 0,
        # Which named chat slot this request belongs to, so a poll can tell whether the
        # tokens it is about to paint are the slot the user is currently looking at.
        # It rides the state dict rather than being looked up per poll, because
        # `_chat_slot_by_request` is popped at terminal — before the frontend polls it.
        "chat_slot_id": None,
        # The notes the search actually attached to this turn, in each note's
        # own words -- filled in by game_ai_request.py from what retrieval found, never from
        # anything the model wrote. Empty on every turn with nothing attached. Defaulted here so
        # a poll response always carries the key, matching the live snapshot's own field below.
        "kb_attached_notes": [],
        # Which kind of background request this is -- an ordinary Ask, or the
        # Session tab's own *Sum up this chat* button running as a job of its own through the
        # same one-at-a-time slot. "ask" by default so every existing pending and terminal state
        # keeps saying so without every one of their call sites having to name it. The button's
        # own accept path is the only place that ever passes "sum_up" -- see chat_sum_up_job.py.
        "kind": "ask",
        # The mode the question was asked in ("speed" / "strategy" / "expert"), set when the Ask
        # is admitted and carried unchanged onto the finished state. The screen reads it to know
        # what the answer is -- a Strategy answer gets its checklist, and a refine chip sends its
        # follow-up in the same mode -- even when the panel was shut and reopened in between, when
        # nothing on the screen remembers which mode it pressed Ask in. "" when no mode applies
        # (a keyword command answered without asking the model).
        "ask_mode": "",
        # When the question was sent as Auto, the pick that chose ``ask_mode``:
        # ``{"mode", "reason_key", "reason"}``, the reason's words from Auto's fixed table (no word
        # of the question). None for a mode picked by hand. Set at admission, carried onto the
        # finished state, and saved with the answer so Show details can say why after a reopen.
        "auto_pick": None,
        # The four numbers of a low-memory refusal, ``{"available_mb", "needed_mb",
        # "left_mb", "limit_mb"}``, or None for every other answer. Set on the finished state and saved
        # with the answer, so the warning's room bar is drawn from numbers, not read out of the sentence.
        "low_memory": None,
        # Why the rest of an answer did not arrive ("too_slow", "lost" or "error"), or None.
        # The state is then "cancelled", like a Stop: ``response`` is the part that arrived, and ``error``
        # the technical reason. Saved with the answer, so the line under it is there after a reopen.
        "rest_missing": None,
        # True once the answer is in a saved chat. Set with the finished state, after the save. The
        # pop-up for a broken-off answer says "kept" only then.
        "kept_in_chat": False,
        # That answer's id in the saved chat, or None. Set together with ``kept_in_chat``. An answer's second
        # part is started and saved by this id.
        "turn_id": None,
        # The offer to keep the question as a note, ``{"text", "app_id", "game_title"}``,
        # or None. Worked out before the AI answers and filled in on the finished state; the screen draws
        # the "Keep this as a note?" card from it. Never saved into the chat file.
        "note_offer": None,
        # What an offer found in place of an answer: ``{"wish", "chat_id", "chat_gone"}``, the state then being
        # "setting_offer". ``wish`` is what the small AI named, ``chat_id`` the chat the question was asked in,
        # ``chat_gone`` true when that chat was made only for it and has been deleted again. Else None.
        "setting_offer": None,
    }


def setting_offer_state(
    pending: dict[str, Any], wish: dict[str, str], chat_id: str, chat_gone: bool
) -> dict[str, Any]:
    """A question that gets an offer to change a setting and no answer: finished, and in no chat once it is gone."""
    return {
        **pending,
        "status": "setting_offer",
        "setting_offer": {"wish": wish, "chat_id": chat_id, "chat_gone": chat_gone},
        "chat_slot_id": None if chat_gone else chat_id or None,
        "response": "",
        "partial_response": None,
        "streaming": False,
    }


def pending_background_state(
    *,
    request_id: int,
    question: str,
    app_id: str,
    app_context: str,
    started_at: float,
    response: str = "Thinking...",
    chat_slot_id: Optional[str] = None,
    app_name: str = "",
    kind: str = "ask",
    ask_mode: str = "",
    auto_pick: Optional[dict[str, str]] = None,
) -> dict[str, Any]:
    """State published when an Ask -- or the *Sum up this chat* button
    running as a job of its own -- is admitted and a background task is about to run."""
    state = new_background_state()
    state.update(
        {
            "status": "pending",
            "request_id": request_id,
            "question": question,
            "app_id": app_id,
            "app_name": app_name,
            "app_context": app_context,
            "response": response,
            "started_at": started_at,
            "chat_slot_id": chat_slot_id,
            "kind": kind,
            "ask_mode": ask_mode,
            "auto_pick": auto_pick,
        }
    )
    return state


def completed_local_command_state(
    *,
    request_id: int,
    question: str,
    app_id: str,
    app_context: str,
    response: str,
    now: float,
    shortcut_setup: Any = OMIT,
    app_name: str = "",
    chat_slot_id: Optional[str] = None,
    note_offer: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """Terminal state for a local keyword branch (sanitizer / shortcut / note).

    These never spawn a background task, so they publish `completed` directly. `started_at` and
    `completed_at` are both `now` because no work was awaited. `chat_slot_id` names the chat it
    answered, as an ordinary Ask's state does: without it the screen's status read on a Quick
    Access reopen painted this reply into whichever chat was open.
    """
    state = new_background_state()
    state.update(
        {
            "status": "completed",
            "request_id": request_id,
            "question": question,
            "app_id": app_id,
            "app_name": app_name,
            "app_context": app_context,
            "success": True,
            "response": response,
            "elapsed_seconds": 0.0,
            "started_at": now,
            "completed_at": now,
            "chat_slot_id": chat_slot_id or None,
            "note_offer": note_offer,
        }
    )
    if shortcut_setup is not OMIT:
        state["shortcut_setup"] = shortcut_setup
    return state


def new_partial_stream_snapshot(request_id: Optional[int]) -> dict[str, Any]:
    """Per-request streaming scratch state, written from the executor thread under a lock.

    `request_id=None` is the cleared form — it matches no live request, so
    `_merge_partial_into_background_status` will not graft it onto any status.
    """
    return {
        "request_id": request_id,
        "partial_response": None,
        # The answer cleaned the way a finished one is, set only while a broken status mark hides
        # words from `partial_response`; Stop keeps this one (see backend.ask.stop_keeps_prose).
        "stopped_text": None,
        # The named thing, published before the model call so the streaming
        # bubble can open its spoiler box from the first word instead of waiting for completion.
        "asked_entity": "",
        # Whether this Ask has spoiler consent, published once it is decided
        # (before the model call) so the streaming bubble can show every hidden block as plain
        # text from the first word. The finished status carries the same fact at completion.
        "spoiler_consent": False,
        "thinking_summary": None,
        # When thinking_summary last *changed*, not when it was last written. Repeated identical
        # publishes must not reset it, because this is what tells the read path how long one line
        # has been sitting on screen unchanged.
        "thinking_summary_monotonic": 0.0,
        # Stashed at accept so the read path can escalate a stale line in the right voice without
        # loading settings on every poll.
        "thinking_tone": "witty",
        "streaming": False,
        "last_flush_monotonic": 0.0,
        # The model's own thinking, live. `reasoning_partial` is the newest 600
        # characters of it so far (null before the first thinking chunk); `reasoning_seconds` is
        # whole seconds since that first chunk, frozen the moment the first answer chunk arrives
        # so it stops changing once the fold appears. Both stay null on a turn with no thinking.
        "reasoning_partial": None,
        "reasoning_seconds": None,
        # The newest whole lines of that thinking, covered (thinking_newest_lines.py).
        "reasoning_newest": None,
        # Same idea as `asked_entity` above -- published before the model call
        # runs so the "From the notes" block can render on the live streaming bubble from the
        # first word, not only once the reply finishes. See game_ai_request.py's note on why the
        # write happens directly on this snapshot rather than through a named Plugin method, and
        # on the one line still needed in main.py's own merge step to carry this into a poll.
        "kb_attached_notes": [],
        # What the lines between the question and the answer say, known before the first word
        # (backend.ask.live_lines_above); a pending status carries each under its own name.
        "lines_above_answer": {},
        # Which phase key last published `thinking_summary`, stashed alongside it
        # so the status poll can single out "summing_up" (which counts up on its own and is never
        # escalated) without re-parsing the line's own text. `None` until the first phase key
        # publish; any later phase key publish overwrites it, which is what makes today's lines
        # come back once the summary is done.
        "thinking_phase_key": None,
    }
