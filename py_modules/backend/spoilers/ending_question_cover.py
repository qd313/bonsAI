"""Title: Covering the whole answer to "how does the game end?"

Purpose: Some questions ask for the biggest story spoiler there is: how a game ends, who the true final
boss is, who dies, what the plot twist is, how things turn out for somebody. The answer's first sentence
(Headline first: one short sentence that carries the point) is then the spoiler itself, in plain view. This puts the WHOLE answer, first
sentence included, inside one ```bonsai-spoiler``` cover the person opens on purpose. The back end does
it, in every Ask mode, so the cover does not depend on the AI remembering a rule.
Used for: ollama_ask_service.py (every flush of a streaming answer, and the decision for the turn) and
game_ai_request.py (the finished answer before it is saved and returned).
Solves: Seen on the Deck, question "How does Hollow Knight end?" (no game running, Speed): the answer
opened "The game ends after you defeat the final boss, who is the Hollow Knight itself ..." with nothing
covering it. The maintainer decided to allow the ending question, but make sure the whole response is
spoilered. Seen again on the Deck, 2026-12-24: "does the main character get what he wants when the story
is over" named no ending word, and the first sentence of the answer gave the outcome away.
Does not: change the Default spoiler paragraph or the Strategy Guide policy text, hide a sentence of any
other answer, or look at the model's words to decide (only at the question). It never covers an answer
when the person said spoilers are fine or chose Hide less.

How it works:
 1. ``question_asks_for_the_ending()`` reads the person's own question, lower-cased, with a few common
    typos put right (``_TYPOS``), in three steps. Matching is on whole words, so "plot" alone never
    matches (Stardew has farm plots) and "end the day" never matches.
      a. ``ENDING_PHRASES``, the shape "how does ... end" (or finish, or turn out) and ``_REVEAL_RE``
         (who the killer is, do we ever find out, what happens after the final boss, "spoil" next to the
         ending or finale): these always count.
      b. ``LATE_STORY_PHRASES`` (credits, last scenes, the story being over, twists, secrets, revenge):
         these count unless the question is about the player's own doing (``_OWN_DOING_RE``), as in
         "what can I do after the credits".
      c. ``_FATE_RE``: a person's fate, as in "does Ellie survive". The one asked about must be he, she,
         they, a story part such as "the hero", or a name. Never "I", "my ...", "the merchant" or a game
         thing such as ammo (``_GAME_THINGS``). The question must stop there or go on only about the
         end, so "does Torrent die if I fall" is left.
 2. ``ending_cover_applies()`` adds the two ways out: the existing consent reading
    (``user_consents_strategy_spoilers``, plus the Ask's own consent flag the caller passes in) and the
    Hide less spoiler tier.
 3. ``cover_whole_answer()`` writes the cover. While the answer streams, the fence is OPEN from the first
    word, which the screen draws as its "Spoiler hidden until complete" chip, so no word shows; when the
    answer is done the fence is closed and the screen draws the tap-to-open cover. A fence the model wrote
    itself is taken out first (a cover inside a cover would end the outer one early), and an ordinary
    code block inside is kept, drawn with tildes so it cannot end the cover either.

Gotchas:
 - A false match only costs the person one extra press to open the cover. The lists are therefore plain
   and err towards covering a person's fate in the story. A missed ending question is the costly side.
   They lean the other way for the player's own action, a level, a timer or a mechanic.
   tests/test_ending_question_wording.py holds both kinds of question, and the ways of asking that are
   known to slip past.
 - "final boss" alone is NOT on the list: "how do I beat the final boss" is a strategy question. Only the
   asking-who forms ("who is the final boss") match.
 - The screen opens a cover by itself in three cases (consent, a game on the no-story list, a boss the
   person named in the question). The first two hold here too. The third does not: ``ASKED_FOR_THE_ENDING``.
"""

from __future__ import annotations

import re

from backend.answer.no_words_answers import is_checklist_alone_answer, is_unread_choices_answer
from backend.answer.response_verify import (
    _fence_chunk_is_closed,
    _fence_opener,
    _split_fenced_segments,
)
from backend.spoilers.spoiler_title_profiles import TIER_PROFILE_OPEN
from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start
from backend.spoilers.strategy_spoiler_policy import (
    partial_fence_tail_match,
    user_consents_strategy_spoilers,
)

# Stands in for the asked-about name on a turn whose whole answer is covered. The screen opens a cover that names
# what the person asked about, and "What happens to Hornet at the end?" names Hornet: a typed name must never open
# the cover over an ending. An empty name would not do, because the screen then reads a name out of the question.
# The same words stand in src/features/spoilers/unwrapAskedEntitySpoilerFences.ts.
ASKED_FOR_THE_ENDING = "*the ending*"

# Typos seen often enough to matter, each put right before anything is matched.
_TYPOS = {
    "teh": "the", "waht": "what", "hapens": "happens", "happends": "happens", "doe": "does",
    "surive": "survive", "survie": "survive", "credts": "credits", "stroy": "story", "edning": "ending",
}

# The phrases that always count. Whole words, any run of spaces between the words, apostrophes of
# either kind. Each one is a way of asking how a story ends or for a big reveal. Not here on purpose: "plot" alone (a farm
# plot), "end the day", and "final boss" alone (see the header).
ENDING_PHRASES: tuple[str, ...] = (
    # "how does Hollow Knight end?" is the shape below; these are the others.
    "how it ends",
    "how it all ends",
    "how the game ends",
    "how the story ends",
    "what happens at the end",
    "what happens in the end",
    "what happens at the very end",
    # The ending itself.
    "the ending",
    "the endings",
    "an ending",
    "true ending",
    "real ending",
    "secret ending",
    "hidden ending",
    "good ending",
    "bad ending",
    "best ending",
    "worst ending",
    "happy ending",
    "alternate ending",
    "any ending",
    "which ending",
    # The last boss, asked as a who or a what (not "how do I beat it").
    "who is the final boss",
    "who is the last boss",
    "who is the true final boss",
    "who is the real final boss",
    "who was the final boss",
    "who's the final boss",
    "who's the last boss",
    # Deaths, betrayals, twists and reveals.
    "who dies",
    "who died",
    "who betrays",
    "who betrayed",
    "who survives",
    "plot twist",
    "plot twists",
    "story twist",
    "story reveal",
    "major reveal",
    "big reveal",
)

# The late parts of a story, and what somebody ends up with. These count only when the question is not
# about the player's own doing (_OWN_DOING_RE).
LATE_STORY_PHRASES: tuple[str, ...] = (
    "after the credits",
    "after credits",
    "before the credits",
    "before credits",
    "during the credits",
    "post credits",
    "post-credits",
    "final cutscene",
    "last cutscene",
    "final scene",
    "last scene",
    "epilogue",
    "happens in the finale",
    "happens during the finale",
    "finale of the story",
    "sequel hook",
    "cliffhanger",
    "end of the story",
    "end of the game story",
    "story is over",
    "story ends",
    "after the story",
    "happy end",
    "sad end",
    "sad ending",
    "happy or sad",
    "sad or happy",
    "turn out for",
    "turns out for",
    "what becomes of",
    "left alive",
    "get back together",
    "get what he wants",
    "get what she wants",
    "get what they want",
    "get revenge",
    "gets revenge",
    "get his revenge",
    "get her revenge",
    "get their revenge",
    "the twist",
    "final twist",
    "big twist",
    "last twist",
    "main twist",
    "what is the secret of",
    "what's the secret of",
    "whats the secret of",
    "is his secret",
    "is her secret",
    "is their secret",
)

# Reveals that are asked in a shape, not a fixed wording. These always count.
_REVEAL_RE = re.compile(
    r"\b(?:"
    # Who somebody is. A villain or bad guy only when asked as the real or true one.
    r"who(?: is|'s|s) the (?:(?:real |true |actual )?(?:killer|murderer|traitor|mastermind)|"
    r"(?:real|true|actual) (?:villain|bad guy))\b|"
    r"who turns out to be\b|who did it(?=\s*(?:[?!.,;]|$))|"
    r"(?<!how )(?:do|does|will) (?:we|you|i|he|she|they) (?:ever (?:learn|find out|discover)|"
    r"(?:learn|find out) (?:who|why|what happened))\b|"
    r"how (?:is|does|will) (?:it(?: all)?|everything|the (?:story|mystery|conflict|plot)) "
    r"(?:get |all )?resolved?\b|"
    r"what happens (?:(?:after|once)\b[^?.!]{0,20}?|when (?:you|i|we) (?:beat|defeat|kill) )"
    r"\b(?:final|last) (?:boss|fight|battle)\b"
    r")|"
    # "spoil" next to the ending. Words that allow spoilers are read before this, as consent.
    r"^(?=.*\bspoil)(?=.*\b(?:finale|endings?)\b)"
)

# The player asking what to do, or about the program: "how do I ...", "can I keep playing".
_OWN_DOING_RE = re.compile(
    r"\b(?:how to|(?:do|can|should|will|would|must) (?:i|we)|(?:i|we) (?:can|should|need to|have to)|"
    r"how (?:do|can) you|can you (?:still )?(?:play|keep|go back)|keep (?:playing|going)|"
    r"to do (?:after|before|once)|free roam|new game|unlocks?|my (?:save|deck))\b"
)

# "how does Hollow Knight end?": the game's name sits between, so up to five words are allowed there,
# and "end" must finish the question or the sentence ("how does the day end in Stardew" has more words
# after it, so it is not read as asking for the ending).
_HOW_DOES_END_RE = re.compile(
    r"(?<![a-z0-9])how\s+(?:does|did|will)\s+(?:[^\s?!.,;]+\s+){0,5}?"
    r"(?:ends?|finish|conclude|wrap\s+up|turn\s+out)(?=\s*(?:[?!.,;]|$))"
)
# "how does it end this time?", "how does the story end for real": where it can only be the story, words may follow.
# "how does it end up costing so much" is another thing.
_HOW_DOES_THE_STORY_END_RE = re.compile(
    r"(?<![a-z0-9])how\s+(?:does|did|will)\s+"
    r"(?:it|this|that|(?:the|this)\s+(?:whole\s+)?(?:story|game|plot|tale|campaign))\s+"
    r"(?:(?:all|really|actually|even|finally)\s+)*(?:ends?|finish|conclude|wrap\s+up|turn\s+out)\b(?!\s+up\b)"
)

# Things a game has that are never somebody: "does stamina come back", "what happens to ammo".
_GAME_THINGS = (
    r"(?:achievements|ammo|animals|armou?r|coins|companions|crops|damage|durability|enemies|"
    r"everything|followers|food|fuel|gear|gold|health|inventory|items?|loot|mana|mods|money|pets|"
    r"power|progress|runes|saves?|settings|shaders|souls|stamina|stuff|things|time|weapons?|weather|xp)"
)

# Who a fate question is about. A story part, or he/she/they, or a name (one or two words that are
# not the player, a thing of theirs, a game thing, or "the ..." anything).
_STORY_PART = (
    r"(?:he|she|they|the (?:main (?:character|guy|girl)|hero|heroine|protagonist|villain|"
    r"king|queen|prince|princess|girl|boy|dog|siblings))"
)
_ONE_NAME = (
    rf"(?!(?:i|we|you|me|us|it|my|your|our|this|that|these|those|the|a|an|{_GAME_THINGS})\b)[a-z][a-z'-]*"
)
_NAME = rf"{_ONE_NAME}(?: [a-z'-]+)??"
_WHO = rf"(?:{_STORY_PART}|{_NAME})"
# What may follow the fate: nothing, or more words about the end.
_AT_THE_END = r"(?:in|at) the (?:very )?end"
_TAIL = (
    rf"(?=\s*(?:[?!.,;]|$)|"
    rf"\s+(?:{_AT_THE_END}|to the (?:very )?end|after all|for good|or (?:not|die|live)|"
    rf"[^?!.]*\bin the story)\b)"
)
# "do" takes a story part or two names, never one plural: "do enemies die" is about how the game plays.
_ASKING = rf"(?:(?:does|did|will|is|are) {_WHO}|do (?:{_STORY_PART}|{_NAME} and {_NAME}))"
_FATE_RE = re.compile(
    rf"\b(?:{_ASKING} (?:ever |still )?(?:"
    rf"(?:survive|live|die|win|escape|alive|dead|come back|get out(?: alive)?|get away(?: with it)?|"
    rf"make it(?: out)?(?: alive| home)?|find out){_TAIL}|"
    rf"find (?:(?:his|her|their|the truth)\b|{_ONE_NAME}{_TAIL})|"
    r"(?:(?:be|get) )?reunited\b|end up (?:with|dead|alive|together)\b)|"
    rf"(?:does|do|did|will) {_STORY_PART} end up{_TAIL}|"
    rf"what happens to (?:(?:him|her|them){_TAIL}|{_WHO} {_AT_THE_END}\b|"
    rf"{_ONE_NAME}(?=\s*(?:[?!.,;]|$))))"
)


def _phrase_pattern(phrase: str) -> str:
    return r"(?<![a-z0-9])" + r"\s+".join(re.escape(w) for w in phrase.split()) + r"(?![a-z0-9])"


_PHRASES_RE = re.compile("|".join(_phrase_pattern(p) for p in ENDING_PHRASES))
_LATE_STORY_RE = re.compile("|".join(_phrase_pattern(p) for p in LATE_STORY_PHRASES))


# The question a press on a missing achievement asks, with curly quote marks the keyboard does not type. The name
# between them is what was asked for, so "True Ending" there asks for no ending.
_ACHIEVEMENT_NAME_RE = re.compile(r"^(How do I get )“.+”\?")


def speaks_of_an_ending(words: str) -> bool:
    """True when ``words``, any sentence, not only a question, speaks of an ending or a late part of a story."""
    low = words.lower().replace("’", "'")
    return bool(_PHRASES_RE.search(low) or _LATE_STORY_RE.search(low))


def question_asks_for_the_ending(question: str) -> bool:
    """True when the question asks how a story ends, how things turn out for somebody in it, or for a
    major story reveal.

    A false match only costs the person one extra press to open the cover.
    """
    low = _ACHIEVEMENT_NAME_RE.sub(r"\1it?", question or "").lower().replace("’", "'").replace("‘", "'")
    low = " ".join(re.sub(r"[a-z]+", lambda m: _TYPOS.get(m[0], m[0]), low).split())
    if not low:
        return False
    if any(rule.search(low) for rule in (_PHRASES_RE, _HOW_DOES_END_RE, _HOW_DOES_THE_STORY_END_RE, _REVEAL_RE, _FATE_RE)):
        return True
    return bool(_LATE_STORY_RE.search(low)) and not _OWN_DOING_RE.search(low)


def ending_cover_applies(question: str, *, consent: bool, title_profile: str = "") -> bool:
    """True when this turn's whole answer goes inside one cover.

    ``consent`` is the Ask's own consent (the strategy consent the caller already worked out); the
    person's words in ``question`` are read too, the same way Strategy Guide reads them. Hide less
    (the open tier) also turns it off: the person asked for no covers at all.
    """
    if consent or title_profile == TIER_PROFILE_OPEN:
        return False
    if user_consents_strategy_spoilers(question):
        return False
    return question_asks_for_the_ending(question)


def _inner_fence_lines(chunk: str, opener_info: str) -> list[str]:
    """The lines of one fence the model wrote, as they sit inside the cover: a spoiler fence
    loses its marks, any other fence keeps its words and swaps backtick marks for tildes."""
    lines = chunk.split("\n")
    closed = _fence_chunk_is_closed(chunk)
    body = lines[1:-1] if closed else lines[1:]
    if opener_info.lower().startswith("bonsai-spoiler"):
        glued = opener_info[len("bonsai-spoiler"):].strip()
        return ([glued] if glued else []) + body
    # An ordinary code block: tildes cannot end the cover's backtick fence. Quote marks and indent
    # are not kept on its opener (the cover is drawn from plain lines).
    out = ["~~~" + opener_info.split(" ", 1)[0] if opener_info else "~~~"] + body
    if closed:
        out.append("~~~")
    return out


# A line that starts with a run of backticks, behind any indent, quote or list marks.
_LINE_STARTS_WITH_TICKS = re.compile(r"^([ \t>*+-]*)(`{3,})(.*)$", re.MULTILINE)


def _tame_line_start_ticks(line: "re.Match[str]") -> str:
    """The same line with nothing in it that could end the outer cover: code in a sentence keeps its words
    between single backticks, and a fence mark becomes tildes."""
    before, ticks, rest = line.groups()
    if ticks in rest:
        return before + "`" + rest.replace(ticks, "`")
    return before + "~" * len(ticks) + rest


def cover_whole_answer(text: str, *, done: bool) -> str:
    """Put ``text`` (the whole answer so far) inside one ```bonsai-spoiler``` cover.

    ``done`` False is a stream still arriving: the cover is left open (the screen draws a chip, no
    word shows) and a half-typed fence mark at the very end is held back. ``done`` True closes it. An
    empty or blank answer comes back as it is, and so do the plugin's own sentence about choices it
    could not read and its mark for a checklist alone: there is nothing of the story in them. Running it twice gives the same text.
    """
    if not (text or "").strip() or is_unread_choices_answer(text) or is_checklist_alone_answer(text):
        return text
    parts: list[str] = []
    for kind, chunk in _split_fenced_segments(move_midline_fence_openers_to_line_start(text)):
        opener = _fence_opener(chunk.split("\n", 1)[0]) if kind == "fence" else None
        if opener is None:
            parts.append(chunk)
        elif opener[0] == "`" or opener[2].lower().startswith("bonsai-spoiler"):
            parts.append("\n".join(_inner_fence_lines(chunk, opener[2])))
        else:
            parts.append(chunk)
    body = "".join(parts)
    if not done:
        tail = partial_fence_tail_match(body)
        if tail:
            body = body[: tail.start()]
    # Marks inside a cover the model drew with tildes came through the loop as they were.
    body = _LINE_STARTS_WITH_TICKS.sub(_tame_line_start_ticks, body)
    body = (body.rstrip() if done else body).strip("\n")
    if not body.strip():
        return text
    return f"```bonsai-spoiler\n{body}\n```" if done else f"```bonsai-spoiler\n{body}"
