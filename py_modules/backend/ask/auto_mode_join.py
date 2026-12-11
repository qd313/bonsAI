"""Title: Auto mode joins the path of a question

Purpose: Turns a question sent as "auto" into one of the three real answer modes (Speed, Strategy,
Expert) at the very start of the question, before anything reads its mode, and hands back the pick
(the mode, its reason key and the reason's fixed words) so the status, the accept reply and the
saved chat can say why that mode was chosen.
Used for: Auto mode (plan 110b, lane AJ). `main.py` calls `resolve_auto_choice()` once per question,
in both the background Ask and the foreground one. The saved answer's copy of the pick is cleaned
by `auto_pick_saved.py`.
Solves: The rest of the question's path (prompt, budget, notes, spoiler, routing, the low-memory
check) only knows the three modes. With the pick made here, none of it ever sees "auto", so none of
it had to change. A short follow-up ("And its second phase?") carries on in the mode the chat's last
question ran in (pick b11-B), because this file remembers that one word per chat.
Does not: Choose the mode itself (the rules are `auto_mode_rules.pick_ask_mode`), write the saved
mode, read memory or swap models (the small-model half of Auto was dropped on 2026-12-10), write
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
none. Any error inside gives back the mode the payload parser already chose and no pick: choosing a
mode must never stop a question.
"""

from __future__ import annotations

import threading
import time
from collections import OrderedDict
from typing import Any, Optional

import decky

from backend.ask.ask_payload import AUTO_ASK_MODE, VALID_ASK_MODES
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


def remember_mode(chat_id: str, mode: str) -> None:
    """Keep `mode` as this chat's last mode. Only one of the three mode words is ever stored."""
    if not isinstance(mode, str) or mode not in VALID_ASK_MODES:
        return
    key = _key(chat_id)
    with _lock:
        _last_mode_by_chat[key] = mode
        _last_mode_by_chat.move_to_end(key)
        while len(_last_mode_by_chat) > MAX_REMEMBERED_CHATS:
            _last_mode_by_chat.popitem(last=False)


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
        remember_mode(state.get("chat_slot_id") or "", str(state.get("ask_mode") or ""))


def forget_mode(chat_id: str) -> None:
    """Settings' Clear session: forget this chat's last mode, so a follow-up starts afresh."""
    with _lock:
        _last_mode_by_chat.pop(_key(chat_id), None)


def reset_for_tests() -> None:
    with _lock:
        _last_mode_by_chat.clear()


def resolve_auto_choice(
    raw_payload: Any, parsed_question: str, ask_mode: str, *, game_in_context: bool = True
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
        pick = pick_ask_mode(parsed_question, game_in_context=game_in_context, last_mode=last_mode)
        elapsed_ms = (time.perf_counter() - started) * 1000.0
        logger.info("auto_mode: picked %s (%s) in %.2f ms", pick.mode, pick.reason_key, elapsed_ms)
        return pick.mode, {"mode": pick.mode, "reason_key": pick.reason_key, "reason": pick.reason}
    except Exception:  # noqa: BLE001 -- choosing a mode must never stop a question
        logger.exception("auto_mode: pick failed; the question runs in %s", ask_mode)
        return ask_mode, None
