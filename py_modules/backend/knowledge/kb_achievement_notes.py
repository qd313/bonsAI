"""Title: Which found notes count for an achievement

Purpose: After a press on a missing achievement, keep a found note only when its title shares a word
with the achievement's name or with Steam's words for it.

Used for: ``run_game_ai_request`` in game_ai_request.py, between the search and the AI.

Solves: The search takes Steam's words ("Rescue half of the imprisoned grubs") and can bring a note about
something else that happens to use one of them: "Grubfriend" got the note on the nail and its ore.

Does not: Search, write the line under the answer (kb_notes_footers.py), or decide what is covered.

How it works: a note's block is cut out of the text for the AI, with its source and its id, which stand in
the same order. Tips and a mod's load-order block are left as they are: they are no notes. Words are
compared as the "No close match" check compares them, without joining words or the game's own name.

Gotcha: the covers are still worked out from everything the search found, by the caller. A left-out boss
keeps its cover, and the screen gets its name (``with_left_out_names``), as for notes held back.
"""

from __future__ import annotations

import dataclasses
import re
from typing import Any

from backend.knowledge.kb_attached_notes import names_only_notes
from backend.knowledge.kb_not_in_notes_notice import _content_words, _word_stems
from backend.knowledge.knowledge_base_cards import _BLOCK_SENTINEL

# One note's header, as ``knowledge_base_cards._card_lines`` writes it. A tip's header has no kind.
_NOTE_HEADER = r"\n\[[^\]/\n]+/ [a-z_]+: (?P<name>[^\n]+)\] \(trust: "
_NOTE_HEADER_RE = re.compile(_NOTE_HEADER)
_NOTE_STARTS_RE = re.compile(rf"(?={_NOTE_HEADER.replace('?P<name>', '?:')})")


def notes_about_the_achievement(result: Any, achievement: dict[str, str], game_name: str) -> Any:
    """``result`` (a KnowledgeRetrievalResult) with only the notes that count; ``result`` itself when
    every one does, or when it holds no note."""
    if not result.attached or result.mod_block_only:
        return result
    body, end, rest = result.text_block.partition(_BLOCK_SENTINEL)
    header, *notes = _NOTE_STARTS_RE.split(body)

    def words(text: str) -> set[str]:
        return _word_stems(_content_words(text) - _content_words(game_name))

    asked = words(f"{achievement['name']} {achievement.get('description', '')}")
    keep = [i for i, block in enumerate(notes) if asked & words(_NOTE_HEADER_RE.match(block)["name"])]
    if len(keep) == len(notes):
        return result
    changes: dict[str, Any] = {
        "sources": [result.sources[i] for i in keep if i < len(result.sources)],
        "attached_ids": [result.attached_ids[i] for i in keep if i < len(result.attached_ids)],
    }
    if keep:
        kept = (header + "".join(notes[i] for i in keep)).rstrip("\n")
        changes["text_block"] = f"{kept}\n\n{end}{rest}"
    else:
        # Nothing counts. What follows the notes (a mod's load-order rule) is still sent.
        changes.update(
            text_block=rest.strip(), attached=bool(rest.strip()), mod_block_only=bool(rest.strip()),
            notes=f"no_hit ({result.notes})", top_card_keyword_score=0.0,
        )
    return dataclasses.replace(result, **changes)


def with_left_out_names(listed: list[dict[str, Any]], protected_names: Any) -> list[dict[str, Any]]:
    """``listed`` (the notes the screen is told of) plus a name-only entry for each protected name it
    lacks. A new list: the caller's own stays the notes the AI got."""
    have = {entry.get("name") for entry in listed}
    return [*listed, *names_only_notes([name for name in protected_names if name not in have])]
