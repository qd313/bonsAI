"""Title: Auto mode joins the path of a question

Purpose: Turns a question sent as "auto" into one of the three real answer modes (Speed, Strategy,
Expert) at the very start of the question, before anything reads its mode, and hands back the pick
(the mode, its reason key and the reason's fixed words) so the status, the accept reply and the
saved chat can say why that mode was chosen.
Used for: Auto mode, and the start of an Auto or Quick answer. A background question calls
`resolve_answer_plan()` once. The foreground one, not used by the screen, calls `resolve_auto_choice()`. The saved answer's copy of the pick is cleaned
by `auto_pick_saved.py`.
Solves: The rest of the question's path (prompt, budget, notes, spoiler, routing, the low-memory
check) only knows the three modes. With the pick made here, none of it ever sees "auto", so none of
it had to change. A short follow-up ("And its second phase?") carries on in the mode the chat's last
question ran in, because this file remembers that one word per chat.
Does not: Choose the mode itself (the rules are `auto_mode_rules.pick_ask_mode`), write the saved
mode, read memory or swap models, write
anything to disk, or put any word of the question into a log line, a status field or a saved field.

How it works: `resolve_auto_choice()` reads the mode the screen sent from the raw payload, because
`parse_ask_payload` has already turned the unknown "auto" into Speed. When it was "auto", it asks
`pick_ask_mode()` with the chat's remembered last mode, times the pick, and logs one line of the
mode, the reason key and the milliseconds. Once a background question is answered,
`remember_answered()` keeps the mode it ran in for that chat (a mode sent by hand too, so a later
follow-up under Auto carries on from it); a question the low-memory warning stopped, a failed one,
a stopped one and a thank-you or cheer do not move it. The foreground Ask (not used by the screen)
reads it only.
The memory is a small dict behind a lock, at most 64 chats with the oldest dropped, keyed by chat
id cut to 64 characters ("" for a question with no chat), holding only one of the three mode words.
Clear session forgets the active chat's entry (`forget_mode()`); a restarted plugin starts with
none. `resolve_answer_plan()` asks the same rules what kind of question it is and has
`answer_plan.py` turn that and the person's Auto or Quick into one plan. The memory then also
keeps the kind, because the Developer tab can have a quick fact answered as an Expert, and its follow-up is
still a quick fact. Any error inside gives back the mode the payload parser already chose and no pick: choosing a
mode must never stop a question.
"""

from __future__ import annotations

import threading
import time
from collections import OrderedDict
from typing import Any, Optional

import decky

from backend.ask.answer_plan import KIND_OF_MODE, KIND_OF_REASON, KINDS, MODE_OF_KIND, AnswerPlan, decide_answer_plan
from backend.ask.ask_payload import AUTO_ASK_MODE, VALID_ASK_MODES, parse_answer_options
from backend.ask import auto_mode_rules
from backend.ask.auto_mode_rules import pick_ask_mode
from backend.knowledge.kb_followup_memory import is_courtesy_or_junk_phrase
from backend.chats.chat_turn_recorder import parse_chat_slot_id

logger = decky.logger

MAX_REMEMBERED_CHATS = 64
# A chat id is a 36-character uuid; anything longer is cut, so a strange id cannot grow the memory.
MAX_CHAT_KEY_CHARS = 64

_lock = threading.Lock()
_last_mode_by_chat: "OrderedDict[str, str]" = OrderedDict()
# The kind of question behind that mode, only for a chat whose last question had a plan.
_last_kind_by_chat: dict[str, str] = {}


def _sent_as_auto(raw_payload: Any) -> bool:
    """Whether the screen sent this question as Auto (same key order as `parse_ask_payload`)."""
    if not isinstance(raw_payload, dict):
        return False
    raw = raw_payload.get("askMode", raw_payload.get("ask_mode"))
    return isinstance(raw, str) and raw.strip().lower() == AUTO_ASK_MODE


def _key(chat_id: Any) -> str:
    return str(chat_id or "").strip()[:MAX_CHAT_KEY_CHARS]


def last_mode_for_chat(chat_id: str) -> Optional[str]:
    """The mode this chat's last question ran in, or None when nothing is remembered."""
    with _lock:
        return _last_mode_by_chat.get(_key(chat_id))


def last_kind_for_chat(chat_id: str) -> Optional[str]:
    """What kind of question this chat's last one was, or None when nothing is remembered. An older
    answer kept only its mode, and then the mode says the likely kind."""
    with _lock:
        key = _key(chat_id)
        return _last_kind_by_chat.get(key) or KIND_OF_MODE.get(_last_mode_by_chat.get(key, ""))


def remember_mode(chat_id: str, mode: str, kind: str = "") -> None:
    """Keep `mode` as this chat's last mode, and the kind of question when it is known. Only one of
    the three mode words and one of the three kinds is ever stored."""
    if not isinstance(mode, str) or mode not in VALID_ASK_MODES:
        return
    key = _key(chat_id)
    with _lock:
        _last_mode_by_chat[key] = mode
        _last_mode_by_chat.move_to_end(key)
        if kind in KINDS:
            _last_kind_by_chat[key] = kind
        else:
            _last_kind_by_chat.pop(key, None)
        while len(_last_mode_by_chat) > MAX_REMEMBERED_CHATS:
            dropped, _mode = _last_mode_by_chat.popitem(last=False)
            _last_kind_by_chat.pop(dropped, None)


def _is_thanks_or_cheer(question: str) -> bool:
    """A thank-you, a greeting or a short cheer ("got him", "that worked"), read the way Auto's
    rules read them (rules 2 and 5 of `pick_ask_mode`). Read-only use of the rules' own helpers."""
    try:
        text = auto_mode_rules._normal(auto_mode_rules._NAME_MASK.sub(" ", question))
        return is_courtesy_or_junk_phrase(question) or auto_mode_rules._is_sign_off(text)
    except Exception:  # noqa: BLE001 -- unsure means it is a real question, which moves the mode
        return False


def remember_answered(state: dict[str, Any], answered: bool) -> None:
    """Once a background question has finished: when it was answered, keep the mode it ran in as
    its chat's last mode (also a mode picked by hand). A question the low-memory warning stopped,
    a failed one and a stopped one leave the chat's last mode as it was, and so does a thank-you or
    a cheer (its own answer is Speed, but the next follow-up still carries on from the boss).
    `state` is the finished background state (its `chat_slot_id`, `ask_mode` and `question`)."""
    if answered and not _is_thanks_or_cheer(str(state.get("question") or "")):
        kind = str((state.get("answer_plan") or {}).get("kind") or "")
        remember_mode(state.get("chat_slot_id") or "", str(state.get("ask_mode") or ""), kind)


def forget_mode(chat_id: str) -> None:
    """Settings' Clear session: forget this chat's last mode, so a follow-up starts afresh."""
    with _lock:
        _last_mode_by_chat.pop(_key(chat_id), None)
        _last_kind_by_chat.pop(_key(chat_id), None)


def reset_for_tests() -> None:
    with _lock:
        _last_mode_by_chat.clear()
        _last_kind_by_chat.clear()


def resolve_auto_choice(
    raw_payload: Any, parsed_question: str, ask_mode: str, *, game_in_context: bool = True, titles: tuple[str, ...] = ()
) -> tuple[str, Optional[dict[str, str]]]:
    """The mode this question runs in, and Auto's pick (`{mode, reason_key, reason}`) or None.

    `ask_mode` is what `parse_ask_payload` gave (Speed for "auto"). A question not sent as Auto
    keeps it unchanged. Nothing is remembered here: `remember_answered()` does that once the
    question has been answered.
    """
    try:
        if not _sent_as_auto(raw_payload):
            return ask_mode, None
        chat_id = parse_chat_slot_id(raw_payload)
        last_mode = last_mode_for_chat(chat_id)
        started = time.perf_counter()
        pick = pick_ask_mode(parsed_question, game_in_context=game_in_context, last_mode=last_mode, titles=titles)
        elapsed_ms = (time.perf_counter() - started) * 1000.0
        logger.info("auto_mode: picked %s (%s) in %.2f ms", pick.mode, pick.reason_key, elapsed_ms)
        return pick.mode, {"mode": pick.mode, "reason_key": pick.reason_key, "reason": pick.reason}
    except Exception:  # noqa: BLE001 -- choosing a mode must never stop a question
        logger.exception("auto_mode: pick failed; the question runs in %s", ask_mode)
        return ask_mode, None


def resolve_answer_plan(
    raw_payload: Any, parsed_question: str, ask_mode: str, settings: dict[str, Any], *, game_in_context: bool = True,
    titles: tuple[str, ...] = (),
) -> tuple[str, Optional[dict[str, str]], Optional[AnswerPlan]]:
    """The mode this question runs in, Auto's pick or None, and the plan for its answer.

    No `answer_control` from the screen: exactly `resolve_auto_choice()`, and no plan. With one, the
    kind of question comes from Auto's own rules, whatever mode was sent. A refine chip ("Shorter")
    keeps the kind of the answer it refines, as it keeps that answer's mode today.

    Auto's pick is only handed back when Auto really chose the mode the answer runs in, because the
    screen says "Auto picked Strategy" from it.
    """
    try:
        options = parse_answer_options(raw_payload)
        if options.control is not None:
            chat_id = parse_chat_slot_id(raw_payload)
            last_kind = last_kind_for_chat(chat_id)
            pick = None
            if raw_payload.get("reply_followup"):
                kind = last_kind or KIND_OF_MODE.get(ask_mode, "plain")
            else:
                last_mode = MODE_OF_KIND.get(last_kind or "")
                pick = pick_ask_mode(
                    parsed_question, game_in_context=game_in_context, last_mode=last_mode, titles=titles
                )
                kind = KIND_OF_REASON.get(pick.reason_key) or last_kind or "plain"
            plan = decide_answer_plan(
                options.control, kind, thinking_ok=options.thinking_ok, settings=settings, this_once=options.this_once,
                small_talk=_is_thanks_or_cheer(parsed_question),
            )
            logger.info(
                "answer_plan: %s, %s question: mode=%s length=%s thinking=%s",
                plan.control, plan.kind, plan.mode, plan.length, plan.thinking,
            )
            if pick is None or plan.control != "auto" or pick.mode != plan.mode:
                return plan.mode, None, plan
            return plan.mode, {"mode": pick.mode, "reason_key": pick.reason_key, "reason": pick.reason}, plan
    except Exception:  # noqa: BLE001 -- making the plan must never stop a question
        logger.exception("answer_plan: could not be made; the question runs the older way")
    return (
        *resolve_auto_choice(raw_payload, parsed_question, ask_mode, game_in_context=game_in_context, titles=titles),
        None,
    )
