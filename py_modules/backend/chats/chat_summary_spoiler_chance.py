"""Title: Rating how likely a chat's summary is to spoil something

Purpose: Given the older turns a summary covers, the summary's own words and the summary it
replaced, work out a low / medium / high chance that reading the summary spoils the game, plus the
short codes that say why. Also holds the one cleaner for a saved rating, so whoever saves or reads
one keeps only a level and known codes.
Used for: the summary writer (chat_summary_service.write_chat_summary) takes the names of a list of bosses out of
what it reads, rates each new summary with it and asks it before offering a new name for the chat, and the saved-chat cleaner (chat_slot_service._normalize_summary) keeps a saved rating
only through clean_spoiler_chance.
Solves: A summary is written from answers whose spoilers were covered, but its own words are not
covered, so nothing tells a person (or the plugin) that a summary may hold a story ending or a
boss's name they never typed.
Does not: Call the model, read the disk, save anything, log anything or ever write a note's name
anywhere -- the reasons are codes from a fixed list. Never raises, whatever it is handed.

How it works:
 1. ``rate_summary_spoiler_chance()`` counts only finished answers (not stopped, failed or
    cancelled ones) among the covered turns, each paired with the nearest earlier question.
 2. Five checks run over those answers: an ending asked about and answered in the open, a
    protected boss note's name in the summary that the person never typed, answers given with
    spoilers allowed, two or more risky answers left uncovered, and (only when switched on) hidden
    notes in the covered answers.
 3. The level is the highest any true check gives, else low; a rating on the summary being
    replaced is carried forward, so a summary never rates lower than the one it grew from. When
    the summary being replaced has no readable rating (written before ratings existed), nothing
    can be carried, so every chat turn up to the last covered one is counted instead of only the
    newly covered ones.
 4. ``clean_spoiler_chance()`` is the one door for a saved rating: a level from ``LEVELS`` and a
    list of codes from ``KNOWN_REASONS``, in that order, no repeats, or nothing.
"""

from __future__ import annotations

from typing import Any, Optional

from backend.chats.chat_memory_service import CANCELLED_ANSWER_TEXT, strip_fenced_blocks
from backend.spoilers.button_names import words_without_protected_names
from backend.spoilers.ending_question_cover import question_asks_for_the_ending
from backend.spoilers.name_reading import reads_as_name
from backend.spoilers.spoiler_risk_service import spoiler_band_from_chip_label
from backend.spoilers.strategy_spoiler_policy import name_appears_in_text

LEVELS = ("low", "med", "high")

# The only strings ever saved or logged as a reason, in the order they are kept.
KNOWN_REASONS = (
    "ending_in_the_open",  # high
    "names_a_hidden_boss",  # high
    "answers_with_spoilers_on",  # med
    "risky_answers_uncovered",  # med
    "hidden_notes",  # med; counted only when count_hidden_notes is True
)
_HIGH_REASONS = ("ending_in_the_open", "names_a_hidden_boss")
_RISKY_ANSWERS_NEEDED = 2


def clean_spoiler_chance(raw: Any) -> Optional[dict]:
    """A saved rating cleaned to ``{"level", "reasons"}``, or None when it is not one.

    ``level`` must be one of ``LEVELS`` and ``reasons`` a list; codes outside ``KNOWN_REASONS`` are
    dropped and the rest come back in the fixed order, once each.
    """
    if not isinstance(raw, dict):
        return None
    level = raw.get("level")
    reasons = raw.get("reasons")
    if not isinstance(level, str) or level not in LEVELS or not isinstance(reasons, list):
        return None
    return {"level": level, "reasons": _in_order(r for r in reasons if isinstance(r, str))}


def _in_order(codes: Any) -> list[str]:
    wanted = set(codes)
    return [code for code in KNOWN_REASONS if code in wanted]


def _words(value: Any) -> str:
    return value if isinstance(value, str) else ""


def _question_of(turn: dict) -> str:
    """What the person saw as their question: ``display_text`` when set, else ``text``."""
    return _words(turn.get("display_text")).strip() or _words(turn.get("text"))


def _is_counted_answer(turn: dict) -> bool:
    text = _words(turn.get("text"))
    return (
        turn.get("role") == "assistant"
        and not turn.get("outcome")
        and bool(text.strip())
        and text.strip() != CANCELLED_ANSWER_TEXT
    )


def _counted_answers(covered_turns: Any) -> list[tuple[dict, str, int]]:
    """Each finished answer with its nearest earlier question and how many hidden blocks it holds."""
    answers: list[tuple[dict, str, int]] = []
    question = ""
    for turn in covered_turns if isinstance(covered_turns, list) else []:
        if not isinstance(turn, dict):
            continue
        if turn.get("role") == "user":
            question = _question_of(turn)
        elif _is_counted_answer(turn):
            answers.append((turn, question, strip_fenced_blocks(_words(turn.get("text")))[1]))
    return answers


def _saved_band(turn: dict) -> Optional[str]:
    transparency = turn.get("transparency")
    chips = transparency.get("context_chips") if isinstance(transparency, dict) else None
    for chip in chips if isinstance(chips, list) else []:
        if isinstance(chip, dict) and chip.get("id") == "spoiler_risk":
            return spoiler_band_from_chip_label(chip.get("label"))
    return None


def _protected_names(answers: list[tuple[dict, str, int]]) -> list[str]:
    names: list[str] = []
    for turn, _question, _hidden in answers:
        transparency = turn.get("transparency")
        notes = transparency.get("kb_attached_notes") if isinstance(transparency, dict) else None
        for note in notes if isinstance(notes, list) else []:
            if isinstance(note, dict) and note.get("spoiler_protected") is True:
                name = _words(note.get("name")).strip()
                if name and name not in names:
                    names.append(name)
    return names


def _typed_by_the_person(names: list[str], user_turns: Any) -> set[str]:
    typed: set[str] = set()
    for turn in user_turns if isinstance(user_turns, list) else []:
        if not isinstance(turn, dict) or turn.get("role") != "user":
            continue
        said = _words(turn.get("text")) + "\n" + _words(turn.get("display_text"))
        typed.update(name for name in names if name_appears_in_text(said, name))
    return typed


def _names_a_hidden_boss(answers: list, summary_text: str, chat_turns: Any, covered_turns: Any) -> bool:
    names = _protected_names(answers)
    if not names:
        return False
    whole_chat = chat_turns if isinstance(chat_turns, list) and chat_turns else covered_turns
    theirs = _typed_by_the_person(names, whole_chat)
    return any(name not in theirs and reads_as_name(summary_text, name) for name in names)


def turns_without_listed_names(turns: list) -> list:
    """``turns`` for the summary to be written from: in an answer to "which bosses are there", a boss the person
    never typed reads "this boss" again. Such an answer shows him, and a summary is drawn where nothing covers it."""
    typed_in = [turn for turn in turns if isinstance(turn, dict) and turn.get("role") == "user"]
    out: list = []
    for turn in turns:
        transparency = turn.get("transparency") if isinstance(turn, dict) else None
        notes = transparency.get("kb_attached_notes") if isinstance(transparency, dict) else None
        names = [
            _words(note.get("name"))
            for note in (notes if isinstance(notes, list) else [])
            if isinstance(note, dict) and note.get("in_a_list") is True
        ]
        theirs = _typed_by_the_person(names, typed_in)
        if hidden := [name for name in names if name and name not in theirs]:
            turn = {**turn, "text": words_without_protected_names(_words(turn.get("text")), hidden)}
        out.append(turn)
    return out


def title_names_a_hidden_boss(title: str, turns: Any) -> bool:
    """True when a new name for the chat would show a protected boss the person never typed, in any spelling.
    A name is drawn as plain text where nothing can cover it, so such a name is not offered at all."""
    turns = turns if isinstance(turns, list) else []
    answers = [(turn, "", 0) for turn in turns if isinstance(turn, dict) and turn.get("role") == "assistant"]
    names = _protected_names(answers)
    theirs = _typed_by_the_person(names, turns)
    return any(name not in theirs and reads_as_name(title, name) for name in names)


def _whole_number(value: Any) -> int:
    return value if isinstance(value, int) and not isinstance(value, bool) else 0


def _turns_to_count(covered_turns: Any, chat_turns: Any, previous: Any) -> Any:
    """The turns to rate: ``covered_turns``, or the chat up to the last covered turn when the older
    summary has no readable rating to carry. Falls back to ``covered_turns`` whenever it cannot tell."""
    if not isinstance(previous, dict) or clean_spoiler_chance(previous.get("spoiler_chance")) is not None:
        return covered_turns
    if not isinstance(covered_turns, list) or not covered_turns or not isinstance(chat_turns, list):
        return covered_turns
    last = covered_turns[-1]
    last_id = last.get("id") if isinstance(last, dict) else None
    if not isinstance(last_id, str) or not last_id:
        return covered_turns
    for index, turn in enumerate(chat_turns):
        if isinstance(turn, dict) and turn.get("id") == last_id:
            return chat_turns[: index + 1]
    return covered_turns


def rate_summary_spoiler_chance(
    *,
    covered_turns: list,
    chat_turns: list,
    summary_text: str,
    previous: Optional[dict] = None,
    count_hidden_notes: bool = False,
) -> dict:
    """The chance a summary spoils the game: ``{"level": "low"|"med"|"high", "reasons": [codes]}``.

    ``covered_turns`` are the turns the summary covers; ``chat_turns`` every turn the chat has (to
    know what the person typed; when empty, ``covered_turns`` is used); ``previous`` the summary
    being folded in, or None. When ``previous`` is a summary with no readable rating (written before
    ratings existed), the whole chat up to the last covered turn is counted, since no rating was
    carried for what that summary folded in. Never raises: anything that is not a dict or a string
    is skipped.
    """
    answers = _counted_answers(_turns_to_count(covered_turns, chat_turns, previous))
    summary = _words(summary_text)
    true_reasons: set[str] = set()

    if any(hidden == 0 and question_asks_for_the_ending(question) for _t, question, hidden in answers):
        true_reasons.add("ending_in_the_open")
    if _names_a_hidden_boss(answers, summary, chat_turns, covered_turns):
        true_reasons.add("names_a_hidden_boss")
    if any(turn.get("spoiler_consent") is True for turn, _question, _hidden in answers):
        true_reasons.add("answers_with_spoilers_on")
    risky = [
        1
        for turn, _question, hidden in answers
        if hidden == 0 and turn.get("spoiler_consent") is not True and _saved_band(turn) == "high"
    ]
    if len(risky) >= _RISKY_ANSWERS_NEEDED:
        true_reasons.add("risky_answers_uncovered")
    older = previous if isinstance(previous, dict) else {}
    if count_hidden_notes and (
        any(hidden > 0 for _t, _q, hidden in answers) or _whole_number(older.get("hidden_notes_left_out")) > 0
    ):
        true_reasons.add("hidden_notes")

    level = "high" if true_reasons & set(_HIGH_REASONS) else "med" if true_reasons else "low"
    carried = clean_spoiler_chance(older.get("spoiler_chance"))
    if carried is not None:
        true_reasons.update(carried["reasons"])
        level = max(level, carried["level"], key=LEVELS.index)
    return {"level": level, "reasons": _in_order(true_reasons)}
