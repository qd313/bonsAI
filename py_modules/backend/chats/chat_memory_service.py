"""Title: What a chat remembers about itself

Purpose: Turns a saved chat into a short piece of text the AI can be shown
along with the next question, so it answers knowing what has already been
said. A chat keeps two hundred questions and answers on disk. Without this,
almost none of it would reach the AI: a new question would carry the subject
of a very recent Strategy or Expert answer and nothing else.
Used for: the block that goes in front of the next question, and, once a
chat has outgrown the room it is given, the chat's own summary of its older
turns rides in the same block, ahead of the word-for-word part.
Solves: a person asking a follow-up had to repeat themselves, because the AI
had no idea what it had just told them. It also keeps that memory small on
purpose -- it is handed an allowance by the budget and never goes over it,
because reading the question is the slow part of every answer.
Does not: decide how big the allowance is (the budget does that), fetch the
chat from disk, or decide WHEN a summary is needed or write one -- that is
chat_summary_service.py. This file only takes turns, an allowance and,
optionally, an already-written summary, and gives back text.

How it works:
 1. Walks the chat backwards from the newest turn, because the most recent
    exchanges are the ones a follow-up is usually about.
 2. Keeps each question whole -- they are short, and they are the person's own
    words. Shortens each answer to its opening, which is where the substance
    of game advice sits. An answer's second part is told after it, in the
    letters the answer left over, when there is room for both. A stopped answer
    ("Request cancelled.") is skipped outright: it is not something anybody
    said, only a placeholder for a question that never got a reply. So is an
    answer that holds only the plugin's own words ("No response text.", no_words_answers.py). A turn the
    plugin answered itself, with the low-memory warning or an error line, has its
    reply left out (plugin_worded_turns.py); its question stays, unless it is
    asked again straight after ("Ask anyway", Retry), so it reaches the AI once.
 3. Stops as soon as one more turn would go over the allowance, and says how
    many were left behind rather than quietly dropping them.
 4. Strips every fenced block out of a remembered answer first. A spoiler the
    AI hid behind a fence must never come back as plain text in the next
    question -- that is the worst thing this feature could do. The machine-only
    blocks (the branch picker, the checklist) go the same way, because they are
    instructions to the screen and not part of a conversation.
 5. Puts what survived back in the order it happened, oldest first, so it
    reads as a conversation rather than a stack.
 6. When a summary is passed in, only the turns AFTER its
    ``covers_through_turn_id`` are walked at all -- the summary already
    speaks for everything up to and including that turn. If that turn id is
    no longer among the ones on disk (the 200-turn cap dropped it), every
    surviving turn is chronologically after it already, so nothing is
    trimmed. The summary sits first in the block, right after the header,
    so its own text stays byte-for-byte the same between rewrites while only
    the word-for-word tail changes -- see ``apply_chat_memory_to_prompt``'s
    doc comment for why that placement matters.
 7. Earlier exchanges about a different game from the new question's are left out, each judged by
    itself, and so is one that asked the same question in the same words
    (``turns_not_for_this_question``). A small model copies an answer it is shown: 49 words of a
    Doom answer came back in an answer about another game, and an answer about a God of War troll
    came back as the third answer in a row about Hades. A Quick answer that is asked for in full is left
    out too, with the chat's other Quick ones, or the full answer comes out short. The same goes for an exchange about another
    thing of the same game (new_named_thing.py): "How do I beat Nosk" got the Soul Master answer of
    four questions before, 64 words of 64. With no answer left, the person's earlier
    questions are carried alone. Every other follow-up, however it is worded, keeps its answers. If
    no game can be told on either side, or the library cannot be read, they are kept.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any, Callable, Collection, Optional

from backend.answer.no_words_answers import said_to_the_ai
from backend.knowledge.kb_other_game_named import other_game_named_in
from backend.knowledge.knowledge_base_schema import normalize_alias
from backend.ask.answer_plan import GLANCE
from backend.ask.ollama_ask_budgets import resolve_ask_token_budgets
from backend.ask.prompt_budget_service import BudgetPlan, plan_prompt_budget
from backend.chats.new_named_thing import about_something_else, named_words
from backend.chats.plugin_worded_turns import asked_as, question_words, turns_the_ai_never_answered
from backend.spoilers.code_in_a_sentence import without_code_marks
from backend.spoilers.spoiler_empty_label_marks import repair_empty_label_marks
from backend.ollama.token_accounting_service import estimate_tokens_from_chars

# Every block the plugin fences off with three backticks and a bonsai- name. A spoiler is the one
# that matters; the others are instructions for the screen rather than anything a person said.
# An answer can be saved with its hidden block's markers written twice -- the opening marker twice,
# then the text, then the closing marker twice. A pattern that stopped at the second opening marker
# would let the hidden text itself through as plain words, and the screen would still draw one closed
# block, so nobody could see it happen. So repeated opening markers are part of the opening, the
# block ends only at a bare closing marker (one not followed by a name, nor behind a bullet), and
# repeated closing markers go with it. When in doubt this hides more, never less.
_FENCED_BLOCK = re.compile(
    r"```bonsai-[a-z-]+\b"  # the opening marker
    r"(?:\s*```bonsai-[a-z-]+\b)*"  # the same marker written again
    r".*?"  # what the block hides
    r"(?:(?<![-*+] )```(?![a-z-])(?:[ \t]*\n?[ \t]*```(?![a-z-]))*|\Z)",  # the closing marker, and any repeat
    re.DOTALL | re.IGNORECASE,
)

# The same for a cover fenced with tildes, which the screen hides as it hides a backtick one:
# the opener may have a space before its name, the closer is a bare run of tildes not followed by a name, and a
# block left open runs to the end. Hides more rather than less, like the one above.
_TILDE_FENCED_BLOCK = re.compile(
    r"~{3,}[ \t]*bonsai-[a-z-]+\b"
    r"(?:\s*~{3,}[ \t]*bonsai-[a-z-]+\b)*"
    r".*?"
    r"(?:~{3,}(?![ \t]*bonsai-)(?![a-z-])(?:[ \t]*\n?[ \t]*~{3,}(?![ \t]*bonsai-)(?![a-z-]))*|\Z)",
    re.DOTALL | re.IGNORECASE,
)

# What is left where a hidden note was, so the conversation still reads sensibly and the AI is
# not told the thing the person chose not to see.
HIDDEN_NOTE_PLACEHOLDER = "(a hidden note was here)"

# The exact text a stopped answer is saved as when nothing was drafted before Stop landed
# (``Plugin._cancelled_response_text``'s fallback). Not something anybody said -- skipped by the
# memory builder entirely, the same as an answer that turned out empty once its fences were
# stripped.
CANCELLED_ANSWER_TEXT = "Request cancelled."

# How much of one remembered answer is kept. Enough for the substance of a piece of game advice,
# short enough that one long reply cannot use up a whole chat's allowance on its own.
MAX_REMEMBERED_ANSWER_CHARS = 400

# An answer's second part gets what its first part left of that. Less than this would be a scrap of a sentence,
# so then it is left out.
MIN_REMEMBERED_SECOND_PART_CHARS = 40

# The same for a question. Questions are short; this only catches a pasted wall of text.
MAX_REMEMBERED_QUESTION_CHARS = 200

# The header is an instruction, not a label. Carrying the conversation is not enough on its own:
# with the turns plainly listed under "What this chat has already covered", the model still answered
# a follow-up with "please specify which game you are referring to" (seen on the Deck) -- it could
# see the chat and did not know it was allowed to use it. Saying what the block is FOR is the part
# that makes it work.
MEMORY_HEADER = (
    "What this chat has already covered, oldest first. Use it to make sense of a follow-up that "
    "names nothing on its own: unless the person says otherwise, they are still asking about the "
    "same game and the same subject as the turns below."
)
MEMORY_TRUNCATED_NOTE = "(Earlier turns of this chat are not included here.)"

# When every earlier answer is about a different game or thing from the new question's, the ANSWERS are
# not carried at all -- only what the person asked. Measured on the PC's copy of the Deck's
# model, a label telling the model not to copy did nothing (a 49-word
# stretch of a Doom answer came back word for word in an answer about a different game); the only
# thing that stops the copying is not handing it the answer. The questions stay, so the AI still
# knows what has been talked about.
MEMORY_QUESTIONS_ONLY_HEADER = (
    "What this chat has already covered, oldest first: the person's earlier questions only. The "
    "new question is about something else than these, so treat them as background and "
    "answer the new question fresh."
)

# The heading a chat's own summary of its older turns sits under, ahead of the
# word-for-word part. Its own line, not folded into MEMORY_HEADER, so the two stay separately
# testable and the summary can be dropped in without changing the header's own wording.
MEMORY_SUMMARY_HEADER = "Summary of earlier turns:"

# What the block costs before a single word of the conversation is in it: the header, the note
# saying some was left behind, and the "You asked:" / "The answer was:" in front of every turn.
# Asked for on top of the turns themselves, because without it a short chat asks for less room
# than its own header needs and comes back empty with the room sitting unused.
MEMORY_BLOCK_OVERHEAD_CHARS = len(MEMORY_HEADER) + len(MEMORY_TRUNCATED_NOTE) + 4
MEMORY_PER_TURN_OVERHEAD_CHARS = 20


@dataclass
class ChatMemory:
    """The text to put in front of the next question, and what had to be left behind."""

    text: str
    turns_carried: int
    turns_left_out: int
    hidden_notes_removed: int
    tokens: int
    # True when earlier answers were not carried because they are about another game or another thing, or
    # answered the same question. Shown in the ask log, with why.
    answers_left_out: bool = False
    left_out_why: str = ""

    def as_dict(self) -> dict[str, Any]:
        return {
            "turns_carried": self.turns_carried,
            "turns_left_out": self.turns_left_out,
            "hidden_notes_removed": self.hidden_notes_removed,
            "tokens": self.tokens,
        }


def strip_fenced_blocks(text: str) -> tuple[str, int]:
    """Remove every ```bonsai-… (or ~~~bonsai-…) fenced block, leaving a short note. Returns (text, how many)."""
    raw = str(text or "")
    low = raw.lower()
    ticks = "```bonsai-" in low
    if not ticks and "~~~" not in low:
        return raw, 0
    removed = 0

    def _replace(_match: "re.Match[str]") -> str:
        nonlocal removed
        removed += 1
        return HIDDEN_NOTE_PLACEHOLDER

    cleaned = _FENCED_BLOCK.sub(_replace, without_code_marks(repair_empty_label_marks(raw))) if ticks else raw
    cleaned = _TILDE_FENCED_BLOCK.sub(_replace, cleaned)
    if not ticks and not removed:
        return raw, 0  # tildes with no cover among them: the text is exactly as it was
    # Collapse the blank lines the removal leaves behind.
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()
    return cleaned, removed


def _shorten(text: str, limit: int) -> str:
    """Keep the opening of a piece of text, ending on a whole word."""
    raw = " ".join(str(text or "").split())
    if len(raw) <= limit:
        return raw
    cut = raw[:limit].rsplit(" ", 1)[0].rstrip(" ,;:-")
    return cut + "…"


# Names the game a piece of text is about -- the notes library's own title lookup (its titles and
# nicknames), or "" when it names none. Handed in by the caller, which owns the settings.
GameNamedIn = Callable[[str], str]


def _game_named(text: str, library_title: Optional[GameNamedIn]) -> str:
    """The game ``text`` names: the library's title for it, else a well-known game from the short
    list the library-miss check uses, else "". Never raises -- a library that cannot be read is a
    text that names nothing, which keeps the answers."""
    if library_title is not None:
        try:
            title = str(library_title(text) or "").strip()
        except Exception:  # noqa: BLE001 -- a library hiccup must never cost the question
            title = ""
        if title:
            return title
    return other_game_named_in(text)


def _same_game(a: str, b: str) -> bool:
    """Either way round, so "Deep Rock Galactic" and "Deep Rock Galactic: Survivor" are one."""
    na, nb = normalize_alias(a), normalize_alias(b)
    return bool(na and nb and (na in nb or nb in na))


def _turn_game(question: str, app_name: str, library_title: Optional[GameNamedIn]) -> str:
    """The game one turn was about: the game its question names, and when it names none, the game
    that was running when it was asked. "" when neither can be told.

    The saved turn keeps the running game's own name even when the spoiler exception set that game
    aside for the turn (a no-story game running, a protected story game named -- that happens
    inside the ask, after the turn is saved), so the named game is looked at FIRST: a Hollow Knight
    question asked with Deep Rock running was about Hollow Knight, not Deep Rock.
    """
    return _game_named(question, library_title) or str(app_name or "").strip()


# "What else can I try?" asked twice wants something new each time, so the AI must see what it said before.
_ASKS_FOR_MORE = {"else", "more", "next", "now", "then"}
_FEWEST_WORDS_OF_A_QUESTION = 3  # "go on", "why?": fewer than this only points at what was said


def _is_quick_answer(turn: dict) -> bool:
    """Whether this turn is an answer that was made short on purpose (its saved plan says so)."""
    plan = turn.get("answer_plan")
    return isinstance(plan, dict) and plan.get("length") == GLANCE


def turns_not_for_this_question(
    question: str,
    rows: list[dict],
    library_title: Optional[GameNamedIn] = None,
    running_game: str = "",
    asked_now: str = "",
    full_answer: bool = False,
) -> tuple[set[int], bool, str]:
    """Which earlier exchanges must not be told to the AI with ``question``, because it would copy them:
    ``(positions in rows to leave out, whether the answers of the others are told, why, for the log)``.

    1. An exchange whose question had the same words as this one (``asked_now``, the question as saved),
       unless this one only asks for more (``_ASKS_FOR_MORE``, or fewer than three words). When that answer was a
       Quick one and this is to be a full one (``full_answer``: "Tell me more", or the choice changed), it goes
       out whatever the words are. The chat's other Quick answers then go too, as examples of a short answer. Their
       questions stay, and a question that asks for more keeps them, because it leans on them.
    2. An exchange about another game. The game of this question is the one it names, else ``running_game``
       (the game running for it). An earlier question's is read the same way from its own text and
       ``app_name``, and one with neither carries on with the game of the question before it. Only two games
       that can both be told, and differ, count: "what else can I try" and every other follow-up, however it
       is worded, keeps the answers before it.

    3. An exchange about another thing of the same game: this question names a thing of its own (Nosk) that the
       exchange has nothing to do with (new_named_thing.py). One that names nothing keeps them all.

    When rules 2 and 3 leave no answer at all, those questions stay, without their answers (the second
    value is False), so the AI still knows what has been talked about.
    """
    new_game = _turn_game(question, running_game, library_title)
    words_now = question_words(asked_now or question)
    wants_more = len(words_now.split()) < _FEWEST_WORDS_OF_A_QUESTION or not _ASKS_FOR_MORE.isdisjoint(words_now.split())
    asked_again: set[int] = set()
    quick_answers = {i for i, turn in enumerate(rows) if full_answer and _is_quick_answer(turn)}
    fuller = False
    other_game: set[int] = set()
    other_thing: set[int] = set()
    answers: set[int] = set()
    game, same_question, something_else = "", False, False
    asking = asked_now or question
    named = named_words(asking, new_game)
    for i, turn in enumerate(rows):
        if str(turn.get("role") or "").strip().lower() == "user":
            same_words = words_now in asked_as(turn)
            fuller_now = same_words and i + 1 in quick_answers
            fuller = fuller or fuller_now
            same_question = same_words and (fuller_now or not wants_more)
            shown = str(turn.get("display_text") or turn.get("text") or "")
            reply = rows[i + 1] if i + 1 < len(rows) else {}
            answer = f"{reply.get('text') or ''} {_second_part_text(reply)}"
            something_else = about_something_else(asking, named, shown, answer, new_game)
            if new_game:
                game = _turn_game(shown, str(turn.get("app_name") or ""), library_title) or game
        else:
            answers.add(i)
        if same_question:
            asked_again.add(i)
        elif new_game and game and not _same_game(new_game, game):
            other_game.add(i)
        elif something_else:
            other_thing.add(i)
    if fuller and not wants_more:
        asked_again |= quick_answers
    reasons = (("asked again", asked_again), ("another game", other_game), ("another thing of this game", other_thing))
    why = ", ".join(reason for reason, positions in reasons if positions)
    not_about_this = other_game | other_thing
    if not_about_this and not answers - asked_again - not_about_this:
        return asked_again, False, why
    return asked_again | not_about_this, True, why


def turns_not_yet_summarized(turns: Optional[list], summary: Optional[dict]) -> list:
    """The turns a chat's own summary does not already speak for.

    Coverage is by turn id, not a count -- counts shift once the 200-turn cap drops old turns.
    Every turn up to and including ``summary["covers_through_turn_id"]`` is covered. If that id is
    no longer among ``turns``, the cap already dropped it, which means every surviving turn is
    chronologically after it -- nothing is trimmed, everything on disk is "not yet summarized".
    """
    rows = [t for t in (turns or []) if isinstance(t, dict)]
    if not isinstance(summary, dict):
        return rows
    cover_id = str(summary.get("covers_through_turn_id") or "").strip()
    if not cover_id:
        return rows
    for i, turn in enumerate(rows):
        if str(turn.get("id") or "") == cover_id:
            return rows[i + 1 :]
    return rows


def _remembered_answer(text: str, limit: int = MAX_REMEMBERED_ANSWER_CHARS) -> tuple[str, int]:
    """An answer's words as the AI is told them (hidden notes out, cut to its opening), and how many notes went."""
    cleaned, removed = strip_fenced_blocks(said_to_the_ai(text))
    return _shorten(cleaned, limit), removed


def _second_part_text(turn: dict) -> str:
    """The words of an answer's second part, "" when it has none."""
    more = turn.get("more")
    return str(more.get("text") or "") if isinstance(more, dict) else ""


def build_memory_lines(
    turns: Optional[list],
    allowance_tokens: int,
    model_name: str = "",
    with_answers: bool = True,
    asked_now: str = "",
    leave_out: Collection[int] = (),
) -> tuple[list[str], int, int, int, int, int]:
    """The "You asked: …" / "The answer was: …" lines a memory or a summary request is built
    from, oldest first, kept from the newest turn backwards until ``allowance_tokens`` runs out.

    Shared by ``build_chat_memory`` below and by ``chat_summary_service``, which reuses this same
    walk both to size the summary's own kept-word-for-word tail and to cap what a summary request
    reads in one go, rather than writing a second turn-to-line formatter.

    Returns ``(lines, turns_carried, turns_left_out, hidden_notes_removed, tokens_used,
    turns_scanned)``. ``turns_carried`` counts turns that produced a line; ``turns_scanned`` counts
    every turn the walk reached before running out of room, including one skipped outright (a
    stopped answer, or an answer that was nothing but a hidden note) -- callers that need to slice
    the original list at the same point the walk stopped want ``turns_scanned``, not
    ``turns_carried``.

    An answer with a second part is one turn and one entry: the two share the letters of one answer. When only
    the answer itself still fits, it is carried without the second part.

    ``leave_out`` are positions in ``turns`` to pass over, like a stopped answer (``turns_not_for_this_question``).
    """
    allowance = max(0, int(allowance_tokens or 0))
    rows = [t for t in (turns or []) if isinstance(t, dict)]
    if allowance <= 0 or not rows:
        return [], 0, len(rows), 0, 0, 0

    lines: list[str] = []
    used = 0
    carried = 0
    scanned = 0
    hidden_removed = 0

    passed_over = turns_the_ai_never_answered(rows, asked_now).union(leave_out)  # the plugin's own warning or error, and a question asked again
    for position in range(len(rows) - 1, -1, -1):
        turn = rows[position]
        role = str(turn.get("role") or "").strip().lower()
        text = str(turn.get("text") or "")
        rest, rest_removed = "", 0
        if position in passed_over:
            scanned += 1  # reached and skipped on purpose, like a stopped answer: not left out for lack of room
            continue
        if role == "user":
            shown = str(turn.get("display_text") or "").strip() or text
            body = _shorten(shown, MAX_REMEMBERED_QUESTION_CHARS)
            line: Optional[str] = f"- You asked: {body}"
        elif role == "assistant":
            if not with_answers or text.strip() == CANCELLED_ANSWER_TEXT:
                scanned += 1
                continue
            body, removed = _remembered_answer(text)
            room_left = MAX_REMEMBERED_ANSWER_CHARS - len(body)
            if room_left >= MIN_REMEMBERED_SECOND_PART_CHARS:
                rest, rest_removed = _remembered_answer(_second_part_text(turn), room_left)
            if not body:
                scanned += 1
                continue
            line = f"  The answer was: {body}"
        else:
            continue

        cost = estimate_tokens_from_chars(len(line) + 1, model_name)
        if rest:
            whole = f"{line}\n  It went on: {rest}"
            whole_cost = estimate_tokens_from_chars(len(whole) + 1, model_name)
            if used + whole_cost <= allowance:
                line, cost, removed = whole, whole_cost, removed + rest_removed
        if used + cost > allowance:
            break
        lines.append(line)
        used += cost
        carried += 1
        scanned += 1
        if role == "assistant":
            hidden_removed += removed

    lines.reverse()
    # "Left out" means only turns the walk never reached because the room ran out. A turn it reached
    # and skipped on purpose -- a stopped answer, or an answer that was nothing but a hidden note --
    # was not left out for lack of room. Counting it here made every stopped question look like a
    # chat that had outgrown its room, so the chat would sum itself up again on the next question
    # just to fold that one stopped exchange in.
    left_out = len(rows) - scanned
    return lines, carried, left_out, hidden_removed, used, scanned


def build_chat_memory(
    turns: Optional[list],
    allowance_tokens: int,
    model_name: str = "",
    summary: Optional[dict] = None,
    with_answers: bool = True,
    asked_now: str = "",
    leave_out: Collection[int] = (),
) -> ChatMemory:
    """Build the memory block for a chat, fitting whatever allowance the budget gave it.

    ``with_answers=False`` carries only what the person asked, under
    ``MEMORY_QUESTIONS_ONLY_HEADER``; ``plan_and_build_chat_memory`` sets it when the new question
    stands on its own. ``leave_out`` are positions in ``turns`` that are not carried at all.

    When ``summary`` is given, only the turns after its own coverage are walked, and its
    text is placed first in the block, right after the header -- see the module doc comment.
    """
    allowance = max(0, int(allowance_tokens or 0))
    rows = [t for t in (turns or []) if isinstance(t, dict)]
    if allowance <= 0 or not rows:
        return ChatMemory("", 0, len(rows), 0, 0)

    summary_text = ""
    if isinstance(summary, dict):
        summary_text = str(summary.get("text") or "").strip()
    if summary_text:
        everything = len(rows)
        rows = turns_not_yet_summarized(rows, summary)
        leave_out = {position - (everything - len(rows)) for position in leave_out}

    # Both the header and the "earlier turns are missing" note are paid for before a single turn
    # is considered. The note is only printed when something really was left behind, but its cost
    # is reserved either way: adding it afterwards pushed the block past its allowance by a few
    # tokens, and next to a cliff the safe direction is to use slightly less than allowed. The
    # summary, when there is one, is reserved the same way -- it is never trimmed to fit, only
    # included whole or left out entirely.
    header = MEMORY_HEADER if with_answers else MEMORY_QUESTIONS_ONLY_HEADER
    header_cost = estimate_tokens_from_chars(len(header) + 1, model_name)
    note_cost = estimate_tokens_from_chars(len(MEMORY_TRUNCATED_NOTE) + 1, model_name)
    summary_cost = 0
    if summary_text:
        summary_cost = estimate_tokens_from_chars(
            len(MEMORY_SUMMARY_HEADER) + len(summary_text) + 2, model_name
        )
    reserved = header_cost + note_cost + summary_cost
    if reserved > allowance:
        return ChatMemory("", 0, len(rows), 0, 0)

    lines, carried, left_out, hidden_removed, lines_used, _scanned = build_memory_lines(
        rows, allowance - reserved, model_name, with_answers=with_answers, asked_now=asked_now,
        leave_out=leave_out,
    )
    if not lines and not summary_text:
        # ``left_out``, not every row: turns skipped on purpose (the plugin's own warning) do not make a chat too long.
        return ChatMemory("", 0, left_out, 0, 0)

    parts = [header]
    if summary_text:
        parts.append(MEMORY_SUMMARY_HEADER)
        parts.append(summary_text)
    parts.extend(lines)
    used = reserved + lines_used
    if left_out > 0:
        parts.append(MEMORY_TRUNCATED_NOTE)
    else:
        used -= note_cost  # nothing was left behind, so that reservation goes back
    return ChatMemory(
        text="\n".join(parts),
        turns_carried=carried,
        turns_left_out=left_out,
        hidden_notes_removed=hidden_removed,
        tokens=used,
        answers_left_out=not with_answers or bool(leave_out),
    )


def plan_and_build_chat_memory(
    *,
    system_content: str,
    question: str,
    chat_turns: Optional[list],
    ask_mode: str,
    think_effort: str,
    room_tokens: int,
    model_name: str = "",
    summary: Optional[dict] = None,
    library_title: Optional[GameNamedIn] = None,
    full_answer: bool = False,
) -> tuple[BudgetPlan, ChatMemory]:
    """Work out how much of the chat may be carried, then carry that much.

    Everything except the memory is already fixed by the time this runs -- the rules, the game's
    cards and the question are all in ``system_content`` and cannot be made smaller from here. So
    they are handed to the budget as one block that cannot be negotiated, and the only thing being
    decided is how much of the conversation fits in front of the question after them.

    ``room_tokens`` and ``model_name`` come from the caller, which by the time it calls this has
    already chosen a model and asked the server how much room it was actually loaded with
    (``token_accounting_service.choose_window_tokens``). Two bugs lived here until this was true:
    the very first question of a session planned against the server's default room of 4,096
    instead of the 16,384 the plugin actually asks for, and every question planned with the
    pessimistic 3.5-characters-per-token guess because no model name had been resolved yet to look
    a learned figure up under.

    Governing the game's cards by the same budget means deciding their size BEFORE they are looked
    up and formatted, which happens a layer further out. That is the next piece of this work; what
    is here already stops the memory from being the thing that pushes a question over.
    """
    budgets = resolve_ask_token_budgets(ask_mode, think_effort=think_effort)
    rows = [t for t in (chat_turns or []) if isinstance(t, dict)]
    # The question being asked right now is already in the chat: it is written to disk when the
    # Ask is accepted, before the answer starts. Left in, it would be read back to the model as
    # "You asked: ..." immediately before the very same question -- wasted room and a strange
    # thing to read. A chat always ends on an answer, so any trailing question is the live one.
    # The newest trailing question is the live one; its own saved app name is the game running for it.
    live = rows[-1] if rows and str(rows[-1].get("role") or "").strip().lower() == "user" else {}
    running_game = str(live.get("app_name") or "").strip()
    asked_now = str(live.get("text") or "")  # the question as saved: what a retry or "Ask anyway" sends again
    while rows and str(rows[-1].get("role") or "").strip().lower() == "user":
        rows.pop()
    # An answer about another game, or to this same question, does not go along: a small model copies it. Only
    # the turns no summary speaks for yet are looked at, because no others are told.
    summed_up = len(rows) - len(turns_not_yet_summarized(rows, summary))
    left_out, with_answers, why = turns_not_for_this_question(
        question, rows[summed_up:], library_title, running_game, asked_now, full_answer
    )
    leave_out = {position + summed_up for position in left_out}
    # Counted over every turn, also those left out: ``plan_summary`` holds the whole chat against this room, and
    # with less of it would sum up a chat that has not grown.
    wanted_chars = sum(
        min(len(str(t.get("text") or "")) + len(_second_part_text(t)), MAX_REMEMBERED_ANSWER_CHARS)
        + MEMORY_PER_TURN_OVERHEAD_CHARS * (2 if _second_part_text(t) else 1)
        for t in rows
    )
    memory_wanted = (
        estimate_tokens_from_chars(wanted_chars + MEMORY_BLOCK_OVERHEAD_CHARS, model_name)
        if rows
        else 0
    )
    plan = plan_prompt_budget(
        room_tokens=int(room_tokens or 0),
        rules_tokens=estimate_tokens_from_chars(len(str(system_content or "")), model_name),
        question_tokens=estimate_tokens_from_chars(len(str(question or "")), model_name),
        answer_wanted=int(budgets.get("visible_num_predict") or 0),
        thinking_wanted=int(budgets.get("thinking_budget") or 0),
        cards_wanted=0,
        memory_wanted=memory_wanted,
    )
    memory = build_chat_memory(
        rows, plan.memory_tokens, model_name, summary=summary, with_answers=with_answers, asked_now=asked_now,
        leave_out=leave_out,
    )
    memory.left_out_why = why
    return plan, memory


def apply_chat_memory_to_prompt(
    *,
    system_content: str,
    question: str,
    chat_turns: Optional[list],
    ask_mode: str,
    think_effort: str,
    room_tokens: int,
    attached_chars: int,
    logger: Any,
    model_name: str = "",
    summary: Optional[dict] = None,
    library_title: Optional[GameNamedIn] = None,
    full_answer: bool = False,
) -> str:
    """Plan the chat-memory budget, build the memory block, append it, and log the outcome.

    Wraps ``plan_and_build_chat_memory()`` for ``run_ask_ollama()``. The memory block is placed
    at the END of what the AI is told, after the rules and after the game's cards, on purpose:
    the server skips re-reading any part of the front of a question that has not changed since
    last time, and this block changes on every turn. Anything that changes every turn has to sit
    behind everything that does not, or it spoils that saving for all of it (measured on the Deck:
    15.3 seconds to the first word with the front rewritten each turn, 1.1 and 0.8 seconds with it
    left alone).

    The same reasoning decides the ORDER inside the memory block once there is a summary:
    the summary's own text is the same across many questions -- it only changes when it is
    next rewritten -- while the word-for-word tail after it grows and shrinks on every question.
    Putting the summary right after the header keeps that stable prefix stable; putting it at the
    end would put the part that changes every turn ahead of the part that does not, and lose the
    server's saved reading through the whole block instead of just the tail.

    ``attached_chars`` and ``logger`` are passed in rather than looked up here, so this stays a
    plain function of its arguments -- the caller already has both close at hand.
    """
    budget_plan, memory = plan_and_build_chat_memory(
        system_content=system_content,
        question=question,
        chat_turns=chat_turns,
        ask_mode=ask_mode,
        think_effort=think_effort,
        room_tokens=room_tokens,
        model_name=model_name,
        summary=summary,
        library_title=library_title,
        full_answer=full_answer,
    )
    if memory.text:
        system_content = system_content + "\n\n" + memory.text
    logger.info(
        "ask_ollama: budget room=%d rules+cards=%d (attached %d chars) memory=%d thinking=%d answer=%d "
        "(~%.1fs to the first word) carried=%d turns, left behind=%d, hidden notes removed=%d, "
        "earlier answers left out=%s%s",
        budget_plan.room_tokens,
        budget_plan.rules_tokens,
        attached_chars,
        memory.tokens,
        budget_plan.thinking_tokens,
        budget_plan.answer_tokens,
        budget_plan.seconds_to_first_word,
        memory.turns_carried,
        memory.turns_left_out,
        memory.hidden_notes_removed,
        f"{memory.answers_left_out} ({memory.left_out_why})" if memory.left_out_why else memory.answers_left_out,
        ("; left out: " + ", ".join(budget_plan.left_out)) if budget_plan.left_out else "",
    )
    return system_content
