"""Title: Suggested-question chips and corpus coverage for the running game

Purpose: Two things the rest of the plugin asks the knowledge base for that
are not "search for this question" -- a set of ready-made question chips to
show under the running game (so a player who does not know what to ask can
still tap something), and a plain coverage count ("does the corpus know
anything about this game at all") used to decide whether an honesty line is
owed on a reply. Also holds `stack_context_blocks()`, the shared shape that
records what actually survived once the knowledge block and a Proton log are
stacked together under one byte budget.

Used for: `suggest_chip_candidates()` is called once per running game to
build the RAG chip row. Given the last question's words and meaning vector
(`LastQuestion`), it puts the game's notes closest to that question first and
leaves today's order behind them; without one the order is unchanged. In a game with a
story to protect, a boss, an enemy or a place gets a chip only once the player has named it
(chip_name_rule.py). `summarize_kb_coverage()` backs the "not in my
notes" honesty line in kb_not_in_notes_notice.py.
`session_rag_chip_candidates_to_rpc()` is the RPC-facing serializer for the
first.

Solves: A chip carousel built from raw section names read "How do I beat
Praetorian?" six times over once one title's card count skewed toward one
kind -- `_list_game_sections_for_chips()` round-robins across kinds instead
of taking the first N by kind. Coverage reporting must not conflate "nothing
is running" with "a game is running but the corpus has nothing for it";
`summarize_kb_coverage()` tells those two apart.

Does not: Run the search used for an actual Ask -- see
knowledge_base_search.py. This file only reads how many cards a game has and
what their names and kinds are, and (for the closeness order) the vectors the
library already holds -- it never asks a model for one.
"""

from __future__ import annotations

import sqlite3
import threading
import time
from dataclasses import dataclass, field
from typing import Any, Optional

from backend.knowledge.chip_name_rule import ChipNameRule, chip_name_rule_for
from backend.knowledge.knowledge_base_cards import _get_connection, close_connection
from backend.knowledge.knowledge_base_game_match import _resolve_game_id
from backend.knowledge.knowledge_base_schema import resolve_corpus_db_path, unpack_embedding_vector

_CHIP_TEXT_MAX_LEN = 80

# How many of the running game's own chips the library offers. Ten, not six: with one chip
# showing at a time a given chip came back about every 66 seconds on six, about 108 on ten.
_GAME_CHIP_POOL_SIZE = 10

# Section types surfaced first for session preset chips (boss / stuck-style). This is the
# order kinds are *drawn* in, one at a time — see _list_game_sections_for_chips — not a
# priority that lets an earlier kind take every slot. Kinds absent from this tuple still
# appear, after the ones listed.
#
# "starting_out" goes first: a new player should see the "How do I get started" chip
# before anything else the corpus offers, when a game has one.
_CHIP_SECTION_TYPE_ORDER = ("starting_out", "boss", "dungeon", "encounter", "area", "quest", "enemy", "item")

# Insertion order is the display order for compat chips — see _compat_chip_candidates.
# Note "deck" is textually identical to a static carousel seed (src/features/preset-carousel/presets.ts), so it is
# ordered after "proton"; de-duplicating the two lists properly needs the seed list shared
# across the TS/Python boundary, which nothing does yet.
_COMPAT_CHIP_TEMPLATES: dict[str, str] = {
    "proton": "Any known Proton issues for this game?",
    "controller": "Any Steam Input issues for this game?",
    "deck": "How well does this game run on Deck?",
}

# Generic compat chips are capped so they cannot crowd out entity-named candidates.
_MAX_COMPAT_CHIP_CANDIDATES = 2

# Ordering the game's chips by the last question. After an Ask the notes closest to
# what was asked come first and today's order carries on behind them, so nothing is favoured for ever:
# the next question moves the front of the row again.
#
# How many notes may come forward at most.
_CLOSEST_FIRST = 4
# When at least one note is clearly close, the row's two chips on screen are both about the question:
# a lone close note is joined by the next nearest allowed one, however near it is. (The Deck's second
# try on the Dreadnought Twins had one clear note; the other chip was an ordinary one for seven seconds.)
_CLOSEST_MIN = 2
# A note comes forward only when it is clearly nearer the question than the rest of the game's notes: at
# least this much above the game's average, and at least this close in absolute terms. Cosine on
# normalised vectors, the same measure the search uses (see knowledge_base_search._dot_similarity).
_CLOSE_OVER_AVERAGE = 0.07
_CLOSE_ABSOLUTE = 0.55

@dataclass(frozen=True)
class LastQuestion:
    """What the chips are ordered by: the question's words and its meaning vector."""

    text: str
    vector: list[float]


# The last question's words and vector, kept per game by whoever made the vector (the search does, for
# every question that gets a meaning search) so the chips fetched right after the answer can use it
# without a model call of their own. Taken once, and forgotten after ten minutes: a chip row fetched at
# a cold open, or long after the question, must keep today's order.
_LAST_QUESTION_TTL_S = 600.0
_LAST_QUESTIONS: dict[int, tuple[float, LastQuestion]] = {}
_LAST_QUESTIONS_LOCK = threading.Lock()


def remember_last_question(
    game_id: int, text: str, vector: list[float], *, now: Optional[float] = None
) -> None:
    """Keep this game's last question for the next chip request (see ``_LAST_QUESTIONS``)."""
    stamp = time.monotonic() if now is None else now
    with _LAST_QUESTIONS_LOCK:
        _LAST_QUESTIONS[int(game_id)] = (stamp, LastQuestion(text=text, vector=list(vector)))


def forget_last_questions() -> None:
    """Drop every kept question: a chat other than the one it was asked in is open."""
    with _LAST_QUESTIONS_LOCK:
        _LAST_QUESTIONS.clear()


def _take_last_question(game_id: int, *, now: Optional[float] = None) -> Optional[LastQuestion]:
    """The game's remembered question if it is fresh, and forget it either way."""
    stamp = time.monotonic() if now is None else now
    with _LAST_QUESTIONS_LOCK:
        kept = _LAST_QUESTIONS.pop(int(game_id), None)
    if kept is None or stamp - kept[0] > _LAST_QUESTION_TTL_S:
        return None
    return kept[1]


@dataclass
class SessionRagChipCandidate:
    text: str
    category: str
    prefer_ask_mode: Optional[str] = None
    domain: str = ""


@dataclass
class SessionRagChipCandidatesResult:
    ok: bool
    reason: str = ""
    candidates: list[SessionRagChipCandidate] = field(default_factory=list)
    # How many of the first candidates are the notes closest to the last question (at most _CLOSEST_FIRST, fewer when few notes are close, 0 at every other time). The screen leads
    # with that many before its usual rotation, so it must be told rather than guess.
    closest_count: int = 0


@dataclass
class KbCoverageSummary:
    """Corpus coverage for the running game — distinct from Ask-turn KB attachment."""

    status: str
    section_count: int = 0
    reason: str = ""


def _count_game_sections(conn: sqlite3.Connection, game_id: int) -> int:
    row = conn.execute(
        "SELECT COUNT(*) AS n FROM sections WHERE game_id = ?",
        (game_id,),
    ).fetchone()
    return int(row["n"] or 0)


def summarize_kb_coverage(
    settings: dict,
    *,
    app_id: str,
    app_name: str,
    shortcut_name: str = "",
    text_resolved_title: str = "",
) -> KbCoverageSummary:
    """Return how many strategy sections the offline corpus has for this game.

    ``text_resolved_title`` is the same text-resolved title game_ai_request.py hands to the
    prompt and to ``should_retrieve_knowledge`` when nothing is running -- a game named in the
    question itself. It has to count here too: without it, a question like "black mesa how do i
    tame a horse" with nothing running would fall straight into the "no_app" branch below, so the
    honesty lines (kb_not_in_notes_notice.py) could never fire for it even though a note did
    attach -- the one case where a person is most likely leaning on the model's own memory.
    """
    if settings.get("use_local_knowledge_base") is not True:
        return KbCoverageSummary(status="kb_off")

    db_path = resolve_corpus_db_path(settings)
    if not db_path:
        return KbCoverageSummary(status="corpus_missing")

    # Nothing running at all (desktop context) is a different fact from "a game is running
    # but the corpus has no entry for it" -- conflating the two under one status made Show
    # details claim a match failure when there was no game to match against in the first
    # place. Same emptiness test game_ai_request.py uses just above its call site
    # to decide whether text-resolution from the question is the only path into the corpus --
    # a resolved text title counts as "not nothing" here for the same reason it does there.
    if (
        not str(app_id or "").strip()
        and not str(app_name or "").strip()
        and not str(text_resolved_title or "").strip()
    ):
        return KbCoverageSummary(status="no_app")

    try:
        conn = _get_connection(db_path)
        game_id, _ = _resolve_game_id(
            conn,
            app_id=app_id,
            app_name=app_name,
            shortcut_name=shortcut_name,
            text_resolved_title=text_resolved_title,
        )
        if game_id is None:
            return KbCoverageSummary(status="app_unresolved")
        count = _count_game_sections(conn, game_id)
        if count <= 0:
            return KbCoverageSummary(status="no_sections", section_count=0)
        return KbCoverageSummary(status="sections", section_count=count)
    except sqlite3.Error as exc:
        return KbCoverageSummary(status="corpus_error", reason=str(exc))


def kb_coverage_to_transparency(summary: KbCoverageSummary) -> dict[str, Any]:
    return {
        "kb_coverage_status": summary.status,
        "kb_coverage_section_count": int(summary.section_count or 0),
        "kb_coverage_reason": summary.reason or "",
    }


def _truncate_chip_text(text: str, max_len: int = _CHIP_TEXT_MAX_LEN) -> str:
    t = " ".join((text or "").split())
    if len(t) <= max_len:
        return t
    cut = t[: max_len - 1].rsplit(" ", 1)[0]
    return (cut or t[: max_len - 1]).rstrip("?., ") + "?"


def _starting_out_game_name(name: str, game_title: str) -> str:
    """The game name a "starting out" chip should say — the game's own title when known,

    else whatever follows "Starting out in " in the note's own name (every real row is named
    that way; see strategy_seed.json), else the raw name as a last resort."""
    gt = (game_title or "").strip()
    if gt:
        return gt
    n = (name or "").strip()
    prefix = "starting out in "
    if n.lower().startswith(prefix):
        return n[len(prefix):].strip() or n
    return n


# The four kinds that name a way of playing: the label the chip leads with, and the
# words in a note's own name that already say the same thing. "Survival mode" is a note named for
# its mode, so "Survival tips for Survival mode?" would repeat itself -- "Tips for Survival mode?"
# reads right for it, and "Survival tips for The Mall atrium?" for a note that only names a place.
_MODE_CHIP_KINDS: dict[str, tuple[str, tuple[str, ...]]] = {
    "versus": ("Versus", ("versus",)),
    "coop": ("Co-op", ("co-op", "coop", "co op", "cooperative")),
    "survival": ("Survival", ("survival",)),
    "realism": ("Realism", ("realism",)),
}
_PLAYING_AS_PREFIX = "playing as "


def _mode_kind_chip(section_type: str, name: str) -> str:
    """The question for a note whose kind is a key of ``_MODE_CHIP_KINDS``."""
    label, said_in_name = _MODE_CHIP_KINDS[section_type]
    lowered = name.lower()
    # The seven Left 4 Dead 2 role notes are named "Playing as the Smoker": say it as the
    # question a player would ask, not "Versus tips for Playing as the Smoker?".
    if section_type == "versus" and lowered.startswith(_PLAYING_AS_PREFIX):
        return f"How do I play as {name[len(_PLAYING_AS_PREFIX):].strip()} in versus?"
    if any(word in lowered for word in said_in_name):
        return f"Tips for {name}?"
    return f"{label} tips for {name}?"


def _curtail_section_to_chip(section_type: str, name: str, *, game_title: str = "") -> str:
    st = (section_type or "").strip().lower()
    n = (name or "").strip()
    if not n:
        return ""
    if st == "starting_out":
        return _truncate_chip_text(f"How do I get started in {_starting_out_game_name(n, game_title)}?")
    if st == "boss":
        return _truncate_chip_text(f"How do I beat {n}?")
    if st == "dungeon":
        return _truncate_chip_text(f"How do I get through {n}?")
    if st in ("encounter", "area", "quest"):
        return _truncate_chip_text(f"Tips for {n} in this game?")
    # Phrased to read for a singular or a plural card name alike -- the seed has "Exploder"
    # next to "ReDead and Gibdo", and "Nitra" next to "Bottles".
    if st == "enemy":
        return _truncate_chip_text(f"How do I deal with {n}?")
    if st == "item":
        return _truncate_chip_text(f"How do I use {n}?")
    if st in _MODE_CHIP_KINDS:
        return _truncate_chip_text(_mode_kind_chip(st, n))
    # A callout card is a named spot or position, kept as brief as its page allows.
    if st == "callout":
        return _truncate_chip_text(f"What are the callouts for {n}?")
    return _truncate_chip_text(f"What should I know about {n}?")


def _list_game_sections_for_chips(
    conn: sqlite3.Connection,
    game_id: int,
    *,
    limit: int = _GAME_CHIP_POOL_SIZE,
    rule: ChipNameRule = ChipNameRule(),
) -> list[tuple[str, str]]:
    """One card per kind, then a second from each, until ``limit`` — not the first N by kind.

    Strict kind-priority lets one kind take every slot. It looks fine while no title has more
    than a handful of cards of one kind, but once Ocarina of Time had six boss cards the whole chip
    pool became six *"How do I beat X?"* — its items and enemies unreachable, and six boss names
    offered up in a carousel a player is only browsing.

    Round-robin costs nothing where kinds are already lopsided: Left 4 Dead 2 keeps its
    seventeen `mechanic` cards feeding the pool once the other kinds run dry, so it fills the
    pool the same way, reordered.

    A card ``rule`` holds back is left out before the round-robin, so the game's other cards take
    its place as far as they reach. A few games then offer fewer than ``limit``, on purpose.
    """
    order_cases = " ".join(
        f"WHEN lower(section_type) = '{st}' THEN {i}"
        for i, st in enumerate(_CHIP_SECTION_TYPE_ORDER)
    )
    # No LIMIT: the interleave below needs every kind's cards, and a game's section count is
    # tens of rows, not thousands.
    sql = (
        "SELECT section_type, name FROM sections WHERE game_id = ? "
        f"ORDER BY CASE {order_cases} ELSE 99 END, section_id"
    )
    by_kind: dict[str, list[tuple[str, str]]] = {}
    for row in conn.execute(sql, (game_id,)).fetchall():
        section_type, name = str(row["section_type"] or ""), str(row["name"] or "")
        if rule.may_show(section_type, name):
            by_kind.setdefault(section_type, []).append((section_type, name))

    out: list[tuple[str, str]] = []
    queues = list(by_kind.values())
    while len(out) < limit and any(queues):
        for queue in queues:
            if not queue:
                continue
            out.append(queue.pop(0))
            if len(out) >= limit:
                break
    return out


def _closest_first(
    conn: sqlite3.Connection,
    game_id: int,
    todays: list[tuple[str, str]],
    question: LastQuestion,
    *,
    limit: int,
    rule: ChipNameRule = ChipNameRule(),
) -> tuple[list[tuple[str, str]], list[tuple[str, str]]]:
    """``todays`` with the notes closest to ``question`` moved to the front, and which notes those are.

    Returns ``(order, closest)``: ``closest`` is empty exactly when ``order`` is ``todays`` unchanged.

    Unchanged whenever there is nothing sound to go on: a library without vectors, notes without a
    vector, a vector of another length, or no note clearly nearer than the rest.

    A note that names a boss, an enemy or a place and is not among ``todays`` comes forward only when the
    player named it: in the question where names are not covered, anywhere in the chat where they are. Never a new call to a
    model -- the vector is the one the search already made for this question.
    """
    if not question.vector:
        return todays, []
    try:
        rows = conn.execute(
            "SELECT s.section_type, s.name, v.embedding FROM sections s "
            "JOIN section_vectors v ON v.section_id = s.section_id "
            "WHERE s.game_id = ? AND v.embedding IS NOT NULL",
            (game_id,),
        ).fetchall()
    except sqlite3.OperationalError:
        return todays, []
    scored: list[tuple[float, str, str]] = []
    for row in rows:
        vec = unpack_embedding_vector(bytes(row["embedding"]))
        if len(vec) != len(question.vector):
            return todays, []
        scored.append(
            (
                sum(a * b for a, b in zip(question.vector, vec)),
                str(row["section_type"] or ""),
                str(row["name"] or ""),
            )
        )
    if not scored:
        return todays, []
    bar = max(_CLOSE_ABSOLUTE, sum(s for s, _, _ in scored) / len(scored) + _CLOSE_OVER_AVERAGE)
    offered = set(todays)
    closest: list[tuple[str, str]] = []
    for score, kind, name in sorted(scored, key=lambda row: -row[0]):
        if len(closest) >= _CLOSEST_FIRST:
            break
        if score < bar and not (closest and len(closest) < _CLOSEST_MIN):
            break  # below the bar only to make a lone close note a pair (nothing close: no pair)
        if kind.lower() == "starting_out":
            continue  # "how do I get started" is for a new player, not for someone mid-question
        if not rule.may_come_forward(kind, name, offered=(kind, name) in offered, question=question.text):
            continue
        closest.append((kind, name))
    if not closest:
        return todays, []
    return (closest + [pair for pair in todays if pair not in closest])[:limit], closest


def _compat_chip_candidates(
    conn: sqlite3.Connection,
    *,
    limit: int = _MAX_COMPAT_CHIP_CANDIDATES,
) -> list[SessionRagChipCandidate]:
    """Curated compat chips this corpus actually has patterns for, capped and ordered.

    Capped because these are generic by construction — they read identically for every game,
    so an unbounded tail of them crowds out the entity-named candidates. Ordered by
    ``_COMPAT_CHIP_TEMPLATES`` insertion order rather than ``pattern_id`` so the chips a user
    sees do not shuffle when corpus row order changes.
    """
    topics = {
        str(row["topic"] or "").strip().lower()
        for row in conn.execute("SELECT topic FROM compat_patterns").fetchall()
    }
    out: list[SessionRagChipCandidate] = []
    for key, template in _COMPAT_CHIP_TEMPLATES.items():
        if len(out) >= max(0, limit):
            break
        if key not in topics:
            continue
        text = _truncate_chip_text(template)
        if not text:
            continue
        out.append(
            SessionRagChipCandidate(
                text=text,
                category="troubleshooting",
                domain="compat",
            )
        )
    return out


def suggest_chip_candidates(
    settings: dict,
    *,
    app_id: str,
    app_name: str,
    shortcut_name: str = "",
    player_words: str = "",
) -> SessionRagChipCandidatesResult:
    """Return curtailed preset-chip prompts from the offline KB for the running game.

    The game's own chips are ordered by the question ``remember_last_question`` kept for this game, if
    one is still fresh (see ``_chip_candidates_for``); without one, the order is what it always was.
    ``player_words`` is what the player said in this chat, one question a line: a boss, an enemy or a
    place named there may have its button. The call shape is frozen (tests/test_seam_contracts.py), so
    the question's meaning vector never comes in here.
    """
    return _chip_candidates_for(
        settings, app_id=app_id, app_name=app_name, shortcut_name=shortcut_name, player_words=player_words
    )


def _chip_candidates_for(
    settings: dict,
    *,
    app_id: str,
    app_name: str,
    shortcut_name: str = "",
    last_question: Optional[LastQuestion] = None,
    player_words: str = "",
) -> SessionRagChipCandidatesResult:
    """``suggest_chip_candidates`` with the question given directly (tests and measurements).

    ``last_question``, when given, orders the game's own chips by how close each note is to it (see
    ``_closest_first``) and wins over a kept one. When not given, the question
    ``remember_last_question`` kept for this game (if still fresh) is used; with neither, the order
    is the same as it was before this existed.
    """
    if settings.get("use_local_knowledge_base") is not True:
        return SessionRagChipCandidatesResult(ok=False, reason="kb_off")

    db_path = resolve_corpus_db_path(settings)
    if not db_path:
        return SessionRagChipCandidatesResult(ok=False, reason="corpus_missing")

    try:
        conn = _get_connection(db_path)
        game_id, resolution = _resolve_game_id(
            conn,
            app_id=app_id,
            app_name=app_name,
            shortcut_name=shortcut_name,
        )

        candidates: list[SessionRagChipCandidate] = []
        seen: set[str] = set()
        closest_count = 0

        if game_id is not None:
            # Read once per call, not once per row -- the "starting out" chip names the game
            # itself rather than the note's own name (see _starting_out_game_name).
            game_row = conn.execute(
                "SELECT canonical_title FROM games WHERE game_id = ?", (game_id,)
            ).fetchone()
            game_title = str(game_row["canonical_title"] or "") if game_row else ""
            question = last_question if last_question is not None else _take_last_question(game_id)
            said = f"{player_words}\n{question.text}" if question is not None else player_words
            rule = chip_name_rule_for(settings, conn, game_id, (app_id, app_name, game_title), player_words=said)
            todays = _list_game_sections_for_chips(conn, game_id, rule=rule)
            closest: list[tuple[str, str]] = []
            if question is not None:
                todays, closest = _closest_first(
                    conn, game_id, todays, question, limit=_GAME_CHIP_POOL_SIZE, rule=rule
                )
            for section_type, name in todays:
                text = _curtail_section_to_chip(rule.worded_as(section_type, name), name, game_title=game_title)
                if not text or text in seen:
                    continue
                seen.add(text)
                if (section_type, name) in closest:
                    closest_count += 1
                candidates.append(
                    SessionRagChipCandidate(
                        text=text,
                        category="strategy",
                        prefer_ask_mode="strategy",
                        domain="strategy",
                    )
                )

        # A session RAG chip must name something the corpus knows about *this* game. Without a
        # single section, every chip we could return is a generic compat template that reads
        # the same for every title — indistinguishable from a static seed, so the carousel is
        # better served by its own seeds. Reported as {ok: false}, which the frontend already
        # treats as "use static seeds" without logging an error.
        if not candidates:
            note = "app_unresolved" if game_id is None else "no_sections"
            return SessionRagChipCandidatesResult(ok=False, reason=note)

        for compat in _compat_chip_candidates(conn):
            if compat.text in seen:
                continue
            seen.add(compat.text)
            candidates.append(compat)

        _ = resolution
        return SessionRagChipCandidatesResult(ok=True, candidates=candidates, closest_count=closest_count)
    except sqlite3.Error as exc:
        close_connection(db_path)
        return SessionRagChipCandidatesResult(ok=False, reason=f"corpus_error:{exc}")


def session_rag_chip_candidates_to_rpc(result: SessionRagChipCandidatesResult) -> dict[str, Any]:
    """Serialize chip candidates for Decky RPC."""
    return {
        "ok": result.ok,
        "reason": result.reason,
        "closest_count": result.closest_count,
        "candidates": [
            {
                "text": c.text,
                "category": c.category,
                "prefer_ask_mode": c.prefer_ask_mode,
                "domain": c.domain,
            }
            for c in result.candidates
        ],
    }


@dataclass
class StackedContext:
    text: str = ""
    # Which blocks actually reached the model. Proton logs take budget first and can be
    # capped at 96 KiB against a 100 KiB ceiling, so the knowledge block can be starved down
    # to a fragment or to nothing at all.
    proton_attached: bool = False
    knowledge_attached: bool = False


def stack_context_blocks(
    *,
    proton_text: str,
    knowledge_text: str,
    max_total_bytes: int = 100 * 1024,
) -> StackedContext:
    """Stack Proton logs then knowledge cards under a shared byte budget.

    Returns what survived, not just the text. Recording ``kb_attached=True`` from the retrieval
    result before stacking would let transparency claim the knowledge base was attached, and
    cite its sources, when stacking had dropped the block entirely.

    A block is reported attached only if it went in whole. A truncated block is a fragment
    whose sources no longer describe its contents, which is the same lie in a smaller form.
    """
    result = StackedContext()
    parts: list[str] = []
    budget = max_total_bytes
    for label, block in (
        ("proton", proton_text),
        ("knowledge", knowledge_text),
    ):
        chunk = (block or "").strip()
        if not chunk:
            continue
        encoded = chunk.encode("utf-8")
        if len(encoded) > budget:
            if budget <= 0:
                break
            chunk = encoded[:budget].decode("utf-8", errors="ignore") + "\n[…truncated]"
            parts.append(chunk)
            break
        parts.append(chunk)
        budget -= len(encoded)
        if label == "proton":
            result.proton_attached = True
        else:
            result.knowledge_attached = True
        if budget <= 0:
            break
    result.text = "\n\n".join(parts)
    return result
