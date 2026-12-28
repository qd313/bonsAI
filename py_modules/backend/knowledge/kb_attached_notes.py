"""Title: Knowledge-base attached notes -- parsing, logging fields, live publish

Purpose: Turn the formatted knowledge-base text block a question actually sent to the model
back into one entry per attached note, build the fields an app-activity log line needs to say
what the knowledge-base search found and what survived the context budget, and publish those
notes into the live partial-stream snapshot before the model call finishes.

Used for: Called by game_ai_request.py's run_game_ai_request, once per Ask that searched the
knowledge base, to build the "From the notes" record Show details shows and the notes a live
poll can read before the model's first word.

Solves: Retrieval's own result exposes the full text the model saw and a `sources` list built
for crediting third-party wikis -- but that list silently drops every card with no source URL,
which is most of the shared troubleshooting tips and every hand-written note. The per-card name
and text this needs only survive in the formatted string every attached card was written into,
so it is read back apart here instead.

Does not: Decide whether to search the knowledge base at all, or run the search itself --
knowledge_base_service.py owns both. Decide what a card's own text says -- only reads it back.
"""

from __future__ import annotations

import re
from typing import Any, Optional

from backend.knowledge.knowledge_base_service import (
    # The end-of-block marker `_parse_kb_attached_notes` (below) uses to trim a
    # card's own text apart from the block's own trailer. Reused rather than duplicated as a
    # literal string, on purpose -- an ImportError if this is ever renamed is a louder, safer
    # failure than a parser that quietly stops trimming correctly. See that function's docstring
    # for why the notes it needs are not exposed any more directly than this.
    _BLOCK_SENTINEL,
    # The `game_title` every shared troubleshooting tip's `sources` entry is keyed under
    # (knowledge_base_service.py's `_compat_row_to_card` and `_format_block`). Reused here for
    # the same reason as `_BLOCK_SENTINEL` above: a tip's own text never writes its game title
    # (`_card_lines` writes "[Tip: Name]" only), so `_parse_kb_attached_notes` cannot recover it
    # from the parsed block and has to know the fixed value the sources side used instead.
    _COMPAT_GAME_TITLE,
)
from backend.knowledge.knowledge_base_cards import _omitted_note
from backend.spoilers.name_in_place_titles import names_inside
from backend.spoilers.ordinary_word_names import OrdinaryWordName

# Matches one card's own header line the way knowledge_base_service.py's `_card_lines` writes it:
# either "\n[Tip: Name] (trust: tier)\n" for a troubleshooting tip, or
# "\n[Game Title / kind: Name] (trust: tier)\n" for a strategy note. Kept here, not imported,
# because it is a *shape* two branches of one private function write, not a single named
# constant like _BLOCK_SENTINEL -- there is nothing smaller to import that would catch a format
# drift the way importing _BLOCK_SENTINEL does. `test_game_ai_request_kb_attached_notes.py`
# builds real KnowledgeCard rows and calls the real `_format_block` to prove this still matches.
_KB_NOTE_HEADER_RE = re.compile(
    r"\n\[(?:Tip: (?P<tip_name>[^\]]+)"
    r"|(?P<game_title>[^/\]]+) / (?P<kind>[^:\]]+): (?P<name>[^\]]+))\]"
    r" \(trust: (?P<trust>[A-Za-z_]+)\)\n"
)
# The one other shape a card boundary can butt up against: `_format_block`'s own
# "N more card(s) omitted to fit budget" trailer, appended after the last kept card when earlier
# ones were dropped for the byte budget. Never a real card's own text -- trimmed off the same way
# the block's end sentinel is.
_KB_NOTE_OMITTED_TAIL_RE = re.compile(r"\n\[\d+ more card\(s\) omitted")


def _kb_note_source_host(url: str) -> str:
    """The credited host, exactly as written -- `www.` kept, unlike transparency_service.py's
    `source_display_name`, because the header wording map the screen side uses keys three wikis
    by their `www.` host (`www.pikminwiki.com`, `www.mariowiki.com`, `www.ssbwiki.com`)."""
    raw = str(url or "").strip()
    if not raw:
        return ""
    match = re.match(r"^[a-zA-Z][a-zA-Z0-9+.\-]*://([^/?#]+)", raw)
    host = (match.group(1) if match else raw.split("/", 1)[0]).strip().lower()
    return host.rsplit("@", 1)[-1].split(":", 1)[0]


def _match_attached_id(
    ids: list[dict[str, Any]], used: set[int], position: int, name: str, kind: str
) -> tuple[int, bool]:
    """The library id, and whether the person ranked it lower, of the parsed note at
    ``position``; (0, False) when none can be told apart.

    Matched by name and by tip-or-note, with the position only breaking a tie, because a
    follow-up turn can drop a runner-up note from the text and slide everything after it up.
    A note's id and a tip's id overlap, so the kind is part of the match, never the number alone.
    """
    wanted = "tip" if kind == "tip" else "note"
    order = ([position] if 0 <= position < len(ids) else []) + [
        i for i in range(len(ids)) if i != position
    ]
    for i in order:
        if i in used:
            continue
        entry = ids[i]
        if entry.get("name") == name and entry.get("kind") == wanted:
            used.add(i)
            return int(entry.get("section_id") or 0), entry.get("demoted") is True
    return 0, False


def _parse_kb_attached_notes(
    text_block: str, *, kb_domain: str, sources: list, attached_ids: Optional[list] = None
) -> list[dict[str, Any]]:
    """Recover one entry per attached note from the formatted text the model was actually sent.

    Why this parses a formatted block instead of reading a list of cards directly: retrieval's
    own result (`KnowledgeRetrievalResult` in knowledge_base_service.py) exposes the full text
    the model saw (``text_block``) and a `sources` list built for crediting third-party wikis --
    but that `sources` list silently drops every card with no `source_url`, which is *every
    shared troubleshooting tip* and every note written by hand with no wiki behind it. Those two
    cases are exactly two of the three things this block has to show, so a citation list built for
    "who do we owe credit to" cannot double as "what did the model see" -- the per-card name and
    text this needs only survive in the formatted string every attached card was written into, so
    that string is read back apart here.

    ``attached_ids`` (retrieval's `KnowledgeRetrievalResult.attached_ids`) gives each entry its
    `section_id`; with none given an entry reads 0, "unknown". Every entry also carries
    `demoted`, True when the demote store (kb_demote_store.py) holds a mark for that note or tip.

    ``sources`` is still used, just for what it is good for: matching a parsed card back to its
    credited URL and licence when it has one, by the same title string `_format_block` builds
    (``f"{game_title} — {name}"``, em dash and all).

    Known limits, both acceptable for the seed library on disk and worth re-checking when notes
    are added in bulk: a game title containing a literal " / " would be mis-split, and a card whose
    own text opens a line with "[" in the same shape a header uses would be cut early. Neither
    happens anywhere in the corpus today.
    """
    if not text_block:
        return []
    matches = list(_KB_NOTE_HEADER_RE.finditer(text_block))
    if not matches:
        return []
    by_title: dict[str, dict] = {}
    for entry in sources or []:
        title = str(entry.get("title") or "")
        if title:
            by_title[title] = entry
    domain = "compat" if kb_domain == "compat" else "strategy"
    ids = [e for e in (attached_ids or []) if isinstance(e, dict)]
    used_ids: set[int] = set()
    notes: list[dict[str, Any]] = []
    for i, m in enumerate(matches):
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text_block)
        card_text = text_block[start:end]
        card_text = _KB_NOTE_OMITTED_TAIL_RE.split(card_text, maxsplit=1)[0]
        card_text = card_text.split("\n" + _BLOCK_SENTINEL, 1)[0]
        card_text = card_text.rstrip("\n")
        if not card_text:
            continue
        if m.group("tip_name") is not None:
            name = m.group("tip_name")
            kind = "tip"
            # The note itself carries no game title -- a tip's header never writes one -- but
            # the `sources` entry `_format_block` built for this same card is keyed under
            # `_COMPAT_GAME_TITLE` regardless (`_compat_row_to_card` sets it there even though
            # `_card_lines` never prints it). Look the source up under that fixed key so a tip
            # with a real source page is still credited; `game_title` below stays "" so the
            # published note itself is unchanged.
            game_title = ""
            title_key = f"{_COMPAT_GAME_TITLE} — {name}"
            if title_key not in by_title:
                # A game's own tip is credited under that game's title instead
                # (`_label_own_game_tips`); a block holds tips only, so the name alone finds it.
                # The game goes on the note so the screen can say it is that game's own tip.
                own = [t for t in by_title if t.endswith(f" — {name}")]
                if own:
                    title_key = own[0]
                    game_title = own[0][: -len(f" — {name}")]
        else:
            name = m.group("name")
            kind = m.group("kind")
            game_title = m.group("game_title")
            title_key = f"{game_title} — {name}" if game_title else ""
        src = by_title.get(title_key, {})
        section_id, demoted = _match_attached_id(ids, used_ids, len(notes), name, kind)
        notes.append(
            {
                "name": name,
                "kind": kind,
                "card": card_text,
                "trust_tier": m.group("trust"),
                "source_host": _kb_note_source_host(str(src.get("url") or "")),
                "source_license": str(src.get("license") or ""),
                "domain": domain,
                "game_title": game_title,
                "section_id": section_id,
                "demoted": demoted,
            }
        )
    return notes


def mark_spoiler_protected_notes(notes: list[dict[str, Any]], protected_names: list[str]) -> None:
    """Mark each attached note whose name is one of this turn's protected names.

    The "From the notes" block's header names the note. When the answer uses a boss note the
    question only described, and never names the boss itself, the answer has no cover the block
    could hide behind -- so the block would print "Soul Master" in plain text. The mark
    tells the screen to show a neutral title until the person opens the block. Added only when
    true, so every unprotected note keeps exactly the shape it always had. A note whose title holds names
    also carries the first protected one, the word an answer writes, so the screen keeps a cover on it shut.
    Every such name goes as a name-only entry too (with_left_out_names, kb_achievement_notes.py), which is what
    the check of a chat's summary reads.
    """
    protected = set(protected_names or ())
    for note in notes:
        if note.get("name") in protected:
            note["spoiler_protected"] = True
            if short := next((one for one in names_inside(str(note["name"])) if one in protected), ""):
                note["spoiler_short_name"] = short


def names_only_notes(protected_names: list[str]) -> list[dict[str, Any]]:
    """Entries holding a protected name and nothing else, for a turn whose notes were held back from the AI.

    The screen lists no note on such a turn, so it had no names either and opened a cover that named the thing
    asked about together with a hidden boss. It draws nothing for these (kbNoteUsedByAnswer.ts), and a saved
    chat keeps them (chat_slot_service.py). ``everyday_word`` marks a name that is here only because the game has a
    boss by that everyday word: a later follow-up does not take him for what the chat was about."""
    notes = [
        {"name": name, "kind": "", "card": "", "names_only": True,
         **({"everyday_word": True} if isinstance(name, OrdinaryWordName) else {})}
        for name in protected_names
    ]
    mark_spoiler_protected_notes(notes, list(protected_names))
    return notes


def _kb_search_log_fields(
    kb_result: Any, *, kb_domain: str, app_name: str, kb_survived: bool, starved: bool
) -> dict[str, Any]:
    """Fields for the app-activity log line naming what the knowledge-base search found this
    turn and what actually reached the model.

    Why this exists: comparing what Show details SAYS attached against what retrieval really
    decided needs both halves in the log. ``kb_result.sources`` is retrieval's own decision
    of what to format (searched, and named); ``kb_survived`` is whether that same set stayed in
    the prompt once the outer proton-log/knowledge-base budget in `stack_context_blocks` ran.
    When that budget drops the block, the turn is "starved": the search still
    found something (`searched_count` > 0) but nothing reached the model (`attached_count` 0),
    which is exactly the gap a screen-vs-log comparison needs to be able to see.

    Names, not just counts -- `searched_notes` / `attached_notes` are "; "-joined titles in the
    same `"{game_title} — {name}"` shape `_format_block` builds them in, so a name here can be
    matched by eye against a card shown on screen. `top_keyword_score` / `best_meaning_score`
    are the same two aggregate numbers Show details itself reads (`kb_top_card_keyword_score`,
    `kb_best_meaning`) -- the turn's best score, not one per card; a per-card breakdown
    is not possible because `KnowledgeRetrievalResult` carries no per-card scores.
    """
    titles = [str(source.get("title") or "") for source in (kb_result.sources or [])]
    return {
        "kb_domain": kb_domain,
        "app_name": app_name,
        "searched_count": len(titles),
        "searched_notes": "; ".join(titles),
        "attached_count": len(titles) if kb_survived else 0,
        "attached_notes": "; ".join(titles) if kb_survived else "",
        "starved_by_context_budget": starved,
        "top_keyword_score": kb_result.top_card_keyword_score,
        "best_meaning_score": kb_result.best_meaning,
    }


# `_format_block` (knowledge_base_cards.py) drops whole cards that do not fit the mode's own
# budget and says so in one trailer line. Built from that function's own output, so a reworded
# trailer changes this pattern with it instead of quietly never matching.
_OMITTED_CARDS_RE = re.compile(re.escape(_omitted_note(987654)).replace("987654", r"(\d+)"))


def kb_choice_log_line(
    kb_result: Any, *, kb_domain: str, kb_survived: bool, starved: bool
) -> str:
    """One always-on plugin-log line naming the notes or tips a question chose.

    `_kb_search_log_fields` above says the same for the app-activity log, but that log is off by
    default, so without this line a routing problem on a Deck could not be traced. Names come
    from `kb_result.sources` (titles only). "dropped_for_room" is either the whole block cut by
    `stack_context_blocks` (`starved`, naming what was lost) or cards the search itself cut to fit its budget. Never the question's
    own words: `route` is the game-match label (`app_id:...`, a game title, `compat_tips`).
    """
    prefix = "kb: question chose"
    if kb_result is None:
        return f"{prefix} nothing -- notes and tips not searched (domain={kb_domain or 'none'})"
    titles = [str(source.get("title") or "") for source in (kb_result.sources or [])]
    attached = titles if kb_survived else []
    attached_part = f"attached={len(attached)}" + (f" [{'; '.join(attached)}]" if attached else "")
    omitted = _OMITTED_CARDS_RE.search(kb_result.text_block or "")
    if starved:
        dropped = f"dropped_for_room=all {len(titles)} [{'; '.join(titles)}]"
    elif omitted:
        dropped = f"dropped_for_room={omitted.group(1)} more"
    else:
        dropped = "dropped_for_room=0"
    # The attached notes the person has ranked lower, "kind:number" each.
    lowered = [
        f"{e.get('kind')}:{e.get('section_id')}"
        for e in (kb_result.attached_ids or [])
        if kb_survived and e.get("demoted") is True
    ]
    # The two scores the "No close match" line reads, so a Deck reading can say
    # why it did or did not show: the winning card's keyword score, and the best meaning score
    # ("-" when the meaning half did not run, which is not the same as a low score).
    meaning = kb_result.best_meaning
    parts = [
        f"{prefix} domain={kb_domain or 'none'}",
        f"route={kb_result.notes or '-'}",
        f"method={kb_result.retrieval_method or '-'}",
        f"keyword={float(kb_result.top_card_keyword_score or 0.0):.2f}",
        f"meaning={'-' if meaning is None else format(float(meaning), '.4f')}",
        attached_part,
        dropped,
        f"demoted={','.join(lowered) if lowered else '-'}",
    ]
    if kb_result.unavailable_reason:
        parts.append(f"unavailable={kb_result.unavailable_reason}")
    return " ".join(parts).replace("\n", " ")


def _publish_kb_attached_notes_live(
    plugin: Any, request_id: Optional[int], notes: list[dict[str, Any]]
) -> None:
    """Write the attached notes into the live partial-stream snapshot before the model call, the
    same reason and the same guard shape as `plugin._publish_asked_entity`.

    This reaches `plugin._partial_response_lock` / `plugin._partial_stream_snapshot` directly
    rather than calling a `plugin._publish_...` method the way the other publishes do. Both
    attributes exist on the real plugin (main.py's own `_reset_partial_stream_snapshot` /
    `_update_partial_response` use them the same way).

    A poll reads this back through main.py's `_merge_partial_into_background_status`, which copies
    named fields from the snapshot onto the status dict (it does not copy everything it finds) and
    copies `kb_attached_notes` among them.
    """
    if not notes or not isinstance(request_id, int):
        return
    lock = getattr(plugin, "_partial_response_lock", None)
    if lock is None:
        return
    with lock:
        snap = getattr(plugin, "_partial_stream_snapshot", None)
        if not isinstance(snap, dict) or snap.get("request_id") != request_id:
            return
        snap["kb_attached_notes"] = notes
