"""Title: Knowledge-base attribution notices

Purpose: Output-side notes telling the user a reply came from the model's own training
knowledge rather than the local knowledge base. Two are about the notes of a game the library
holds (Strategy/Expert only); the third, "No notes for this game" (plan 104), is for a game it does
not hold and shows in every mode.
A line for the tip sheet ("No tip for this") was retired by the maintainer on 2026-09-27:
four cut-offs were measured and none made it appear without losing right tips.
Used for: Post-generation step in run_game_ai_request (game_ai_request.py), run once the KB
attach/coverage/domain signals for the turn are known -- alongside the destructive-advice safety
notice this copies the shape of.
Solves: Without these, a reply built entirely from the model's general knowledge read
identically to one grounded in a note or a tip, so the player had no way to tell which kind of
answer they were looking at.
Does not: Decide whether to run the knowledge-base search, judge answer quality, or change what
was asked. It only reads signals the retrieval step already produced -- `kb_attached` (did
something actually reach the model this turn), `kb_coverage_status` (does the corpus have
strategy notes for this game at all), `kb_domain` (was this turn routed to the notes or the tip
sheet), `kb_unavailable_reason` and `kb_notes` (why nothing attached) -- and appends one fixed
line per case. See destructive_advice_guard.py for the sibling check/append pair this mirrors.
`tip_sheet_turn_came_back_empty` below is not a line of its own: the call site uses it to keep
"Not in my notes" off a turn whose search looked in the tip sheet, never in the notes.
"""

from __future__ import annotations

import re
import sqlite3

from backend.knowledge.kb_other_game_named import other_game_named_in

# Wording decided 1 September, locked 2026-09-07 -- do not reword without the same process.
_NOT_IN_NOTES_LINE = "Not in my notes — this answer is from the model's own knowledge."

# Same footer shape as destructive_advice_guard._NOTICE (blank line, rule, then the line) but
# italic rather than bold: this is a quiet attribution note, not a safety warning.
_NOTICE = f"\n\n—\n*{_NOT_IN_NOTES_LINE}*"

# Strategy and Expert are the only Ask modes that declare themselves an explicit game ask (see
# `_DECLARED_GAME_ASK_MODES` in knowledge_base_service.py). Speed never shows this line even on
# a turn where the other two signals would otherwise qualify.
_ELIGIBLE_ASK_MODES = frozenset({"strategy", "expert"})

# `summarize_kb_coverage` (knowledge_base_service.py) returns this status only when the corpus
# has strategy sections for the resolved game. Its other statuses -- kb_off, corpus_missing,
# no_app, no_sections, app_unresolved, corpus_error (see transparency_service.py's
# kb_coverage_chip_label) -- all mean the game is not covered, or the library is off, or nothing
# is running, so none of them should show this line.
_COVERED_STATUS = "sections"


def should_show_not_in_notes_notice(
    *, ask_mode: str, kb_attached: bool, kb_coverage_status: str, kb_notes: str = ""
) -> bool:
    """True when the notes cover this game but nothing in them matched the question this turn.

    ``kb_attached`` is `build_knowledge_base_transparency`'s `kb_attached` field -- whether a
    note actually reached the model. ``kb_coverage_status`` is
    `kb_coverage_to_transparency`'s `kb_coverage_status` field -- whether the corpus has
    anything for this game at all. Both are already computed once per turn in
    run_game_ai_request; this just reads them.

    ``kb_notes`` is the same result's `kb_notes` field. When it reads "dropped for room" (see
    `_BUDGET_DROPPED_NOTE` below), a note or tip WAS found and the context budget cut it before
    it reached the model -- so `kb_attached` is False, but "nothing in my notes" would be a false
    claim. On a tip turn the notes were not even searched. Plan 74 lane 5: no line either way.
    """
    mode = (ask_mode or "").strip().lower()
    if mode not in _ELIGIBLE_ASK_MODES:
        return False
    if kb_attached:
        return False
    if (kb_notes or "").strip() == _BUDGET_DROPPED_NOTE:
        return False
    return kb_coverage_status == _COVERED_STATUS


def append_not_in_notes_notice(response_text: str, should_show: bool) -> str:
    """Append the fixed attribution line when `should_show`; unchanged otherwise.

    Appends after whatever is already in `response_text` -- including a destructive-advice
    safety notice, if one was appended first -- so the two footers stack in the order their
    callers add them rather than this function reordering anything.
    """
    if not should_show:
        return response_text
    return (response_text or "").rstrip() + _NOTICE


# --- Was this a tip-sheet turn that came back empty? ------------------------------------------
#
# This used to decide a third line, "No tip for this", retired by the maintainer on 2026-09-27
# (four cut-offs measured in plan 70, none made it appear without losing right tips). The check
# itself stays for one job: "Not in my notes" must not appear on a turn whose search went to the
# tip sheet, because the notes were never searched that turn. The inputs and the answer are the
# same as before the line was retired, so "Not in my notes" behaves exactly as it did.

# `should_retrieve_knowledge` (knowledge_base_service.py) returns this domain only for a
# troubleshooting-shaped question. It is never "compat" while the local knowledge base setting
# is off.
_COMPAT_DOMAIN = "compat"

# `run_game_ai_request` (game_ai_request.py) writes this exact string into `kb_notes` when a
# compat card was found and scored, but the context budget cut it before it reached the model.
_BUDGET_DROPPED_NOTE = "dropped_by_context_budget"

# `retrieve_knowledge_context` (knowledge_base_service.py) writes this exact string into its
# result's ``notes`` -- and so into ``kb_transparency["kb_notes"]`` -- whenever the tip sheet is
# what actually answered the turn, including a turn `_reroute_to_game_tip_if_it_fits` sent there
# (plan 70, helper E2) even though `should_retrieve_knowledge` had already locked the turn's
# `kb_domain` to "strategy" before the question was even read. `kb_domain` is computed once,
# before retrieval runs, and is never updated after a reroute -- so a rerouted turn's `kb_domain`
# still reads "strategy" everywhere downstream. Checking `kb_notes` alongside `kb_domain` is the
# same fix `transparency_service.py`'s "Source: shared troubleshooting tips" line already uses
# for this exact staleness (see its own `kb_domain == "compat" or kb_notes == "compat_tips"`).
_COMPAT_TIPS_RESOLUTION = "compat_tips"


def tip_sheet_turn_came_back_empty(
    *, kb_attached: bool, kb_domain: str, kb_unavailable_reason: str = "", kb_notes: str = ""
) -> bool:
    """True when this turn was routed to the tip sheet and nothing from it reached the model.

    All four are fields of `build_knowledge_base_transparency`'s result, already computed once
    per turn in run_game_ai_request. A missing corpus (``kb_unavailable_reason``) and a tip the
    context budget trimmed (``kb_notes``) both return False, as they always have.
    """
    if kb_attached:
        return False
    if (kb_domain or "").strip().lower() != _COMPAT_DOMAIN:
        return False
    if (kb_unavailable_reason or "").strip():
        return False
    if (kb_notes or "").strip() == _BUDGET_DROPPED_NOTE:
        return False
    return True


# --- "No close match in my notes" (D88, 2026-09-07) -----------------------------------------
#
# The second line, and the only one that fires on a turn where a note DID reach the model.
# "Not in my notes" says "nothing came from the notes"; this one says "something did, and it
# was a stretch".
#
# **Why it exists.** The "not in my notes" line above shows only when nothing attached, and
# something nearly always attaches -- ten Strategy questions about covered games, gibberish
# included, all attached a note (plan 47's device evening). Fixing that by raising the attach
# floor was measured and refused: catching the four questions that caused this would cost twenty
# or more correct notes elsewhere (see STRATEGY_MEANING_FLOOR in knowledge_base_service.py). The
# maintainer's call on 2026-09-07 was to change what the line keys off instead -- keep the note,
# and say the match was thin. Nothing is taken away from anybody; a sentence is added.
#
# Wording approved by the maintainer 2026-09-07, through the same process as the two lines above.
# **The comma is theirs and is deliberate** -- the draft used a dash, to match the siblings, and
# they asked for a comma instead. Do not "fix" it to a dash or a semicolon on the grounds that the
# other two use a dash; that difference was chosen.
_NO_CLOSE_MATCH_LINE = (
    "No close match in my notes, this answer leans on the model's own knowledge."
)

_NO_CLOSE_MATCH_NOTICE = f"\n\n—\n*{_NO_CLOSE_MATCH_LINE}*"

# Measured 2026-09-07 by scripts/measure_kb_thin_match.py over all 361 Strategy rows of
# tests/fixtures/kb_eval_v2.json plus the four device sentences that caused the line, running the
# real pipeline end to end.
#
# The obvious rule -- "warn when the best meaning score is low" -- does not work on its own, and
# the numbers say so plainly. To warn on all four device sentences it needs 0.64 or higher, which
# also warns on 43 of the 188 rows that attach their RIGHT note. Nearly one right answer in four
# would carry a warning. That is the same wall STRATEGY_MEANING_FLOOR's comment already documents:
# raw closeness does not separate "really about this" from "shares enough words to score high".
#
# What does separate them is a second signal: whether the KEYWORD search ranked the winning note
# at all, or whether only the meaning search found it. A note that no word in the question points
# at, chosen purely because a machine judged it vaguely similar, is exactly the thin case.
#
# Requiring both -- no keyword support AND a meaning score under 0.65 -- gives, on the rows above:
#
#   warned on a right note (the cost)      11 of 188   about one in seventeen
#   warned on a wrong note (a win)          3 of 35
#   warned on a row with no recorded
#     right answer (also a win, and
#     invisible to any bucket count)       12          e.g. "how to save the game" answered with a
#                                                      note about Girlfriends, "how to have a baby"
#                                                      with one about raising a skill
#   the four device sentences               3 of 4     "where do i buy a house" is the miss: the
#                                                      keyword half really did rank a card for it
#
# Read the third row before judging the first. Twelve of the fifteen catches are on rows the test
# set records no right answer for, so they move no counter at all -- the same blind spot that
# nearly caused the attach floor to be reverted on 2026-09-07.
#
# Held-back rows only, for a check that generalises: 5 of 89 right notes warned, 0 of 24 wrong.
# The rule costs little and wins little on rows that all have a right answer somewhere, which is
# expected -- the questions it is FOR are the ones with no right answer at all, and the test set
# barely holds any.
_THIN_MATCH_MEANING_CEILING = 0.65

# A note the keyword search never ranked carries this score. `top_card_keyword_score` is the
# winning card's own BM25 score, and a card the keyword half found always has one above zero.
_NO_KEYWORD_SUPPORT = 0.0

# --- Question-minus-game-name overlap (HONESTY-TEXT-GAME-01, plan 56 lane J, 2026-09-16) -----
#
# Device evening 2026-09-15: nothing running, "black mesa how do i tame a horse". The question
# names the game, so `_resolve_game_id` (knowledge_base_service.py) scopes the keyword search to
# Black Mesa's own section rows -- every one of which repeats "Black Mesa" in its own title. That
# alone was enough for the keyword search to return a nonzero score for three cards, none of them
# about a horse, because the check above used to treat any nonzero score as proof of a real
# match. It is not, when the only word the query and the card share is the game's own name.
#
# The fix below does not touch retrieval or the score itself -- the three cards still attach
# exactly as before. It adds one more thing this function checks before trusting a nonzero score:
# strip the game's own name and a short list of filler words from the question, and see whether
# anything is left that also shows up in the titles of what attached. "Houndeye" and "the opening
# tram ride" share nothing with "tame a horse"; a question asking "how do i beat the gonarch"
# shares that exact word with a card titled "Gonarch". Only the first case may now turn a nonzero
# score back into "no real support" and let the line through.
#
# ``kb_source_titles`` and ``kb_game_name`` both default to empty, and with neither titles nor
# texts the score is trusted outright (see `_none_in_attached_notes` below). This every-word
# check still runs only when the game's name was typed into the question
# (``check_every_word``); since plan 98 lane L the turn wrapper always passes the words, for the
# named-thing check that applies to a running game too (see `_NAMED_THING_RES`).
#
# --- Read the note's own text too, not only its title (bug found on the Deck 2026-09-23) -----
#
# Titles alone under-count a real match. A Hollow Knight question that describes a boss instead
# of naming it -- "the boss past the crystal spike area" -- shares no word with the title "Broken
# Vessel", so the check above threw the real match away and printed this line under a reply that
# plainly used that note (workshop:test-evidence/plan64-NO-CLOSE-MATCH-HK.json; the same shape hit a
# Half-Life 2 walkthrough reply built on three attached chapter notes,
# workshop:test-evidence/plan64-BUSY-DOT-01.json). The note's own text usually has the word the
# title does not: Broken Vessel's card reads "...far west in the Ancient Basin past a gap that
# needs the Crystal Heart..." -- "past" and "crystal" are right there.
#
# ``kb_source_texts`` carries each attached note's own card text, in the same order and the same
# optional, additive spirit as ``kb_source_titles``: empty by default, so every call site and
# every test that predates this fix is unaffected, and it only ever narrows a "no real support"
# verdict back to "trust the score" -- it can never turn a real match into a warning.
_QUESTION_FILLER_WORDS = frozenset(
    {
        "a", "an", "the", "i", "my", "me", "do", "does", "did", "is", "are", "was", "were",
        "to", "of", "for", "in", "on", "at", "and", "or", "it", "its", "this", "that", "you",
        "your", "how", "what", "when", "where", "why", "which", "who", "can", "could", "would",
        "should", "with", "about", "from", "into", "get", "got", "out", "up", "down", "will",
        "so", "if", "then", "there", "am", "be", "been", "being",
        # Ordinal/position words, added with the note-text check below. A real device reply
        # (workshop:test-evidence/plan58p1-QA-NOTES-BLOCK-02.json, "How do I beat the boss at the
        # end of the first area in Hades?") shows why: the wrong Hades notes attached (Temple of
        # Styx, Theseus and Asterius) and the reply named the wrong boss -- a genuine "no close
        # match" case the line must keep catching. Their card text happens to say "...killing
        # Asterius first...", which shares nothing about the question except this one structural
        # word. Counting it as content would have silenced this exact wrong-subject case.
        "first", "last", "next",
    }
)

# --- Generic advice words (plan 98 lane L, 2026-10-24) ------------------------------------------
#
# Words that say what KIND of help is wanted, not what it is about. "How do I buy a house in
# this game" attached Gold and Nitra on the Deck, whose cards say "Buys player stat upgrades":
# "buy" is shared, "house" is not, and the house is the subject. These words are left out of the
# thing a question names before it is looked for in the attached notes, so "beat the boss" or
# "get the third one" names nothing and is left to the scores. Each word can only make the line
# rarer. Seeded from GAME_ADVICE_WORDS in src/features/knowledge-library/kbNoteUsedByAnswer.ts
# (the screen's own list of words too general to show a note was used), the asking verbs, and the
# positions (the same reason "first"/"last"/"next" are filler above). Measured 2026-10-24 with
# scripts/measure_kb_thin_match.py --line-gate: once the check reads only the named thing, no
# measured row turns on this list (the one generic word inside a named thing was "early", and it
# was in the notes each time); it is kept as a margin, not tuned.
_GENERIC_ADVICE_WORDS = frozenset(
    """
    come early path piece real step answer area attack attacks away back boss bosses break chance
    close damage distance easy end enemies enemy fast fight fights fighting fire focus free full
    game games hard health help hit hits hold kill learn level levels lose main mode move moves
    moving nothing open play player point points power quick quickly room run runs safe side slow
    space spot start started starting stay time times turn work world
    buy get find unlock called named
    second third fourth fifth final
    """.split()
)


def _singular_form(word: str) -> str:
    """Strip one trailing "s" from a plural, so "chapters" in a question can match a note that
    only ever says "chapter" -- same one-letter tolerance strategy_entity_extraction.py's
    `_match_known_entity` already uses for the mirror-image case (a plural in the question,
    the card's own name singular). Left alone for "ss" endings ("access") and anything three
    characters or shorter, where stripping the last letter would just invent a different word.
    """
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word


def _content_words(text: str) -> set[str]:
    """Lowercase word tokens with filler words and single characters dropped.

    Each word also contributes its singular form (see `_singular_form`) so a plural in the
    question and a singular in a note's own text -- "chapters" asked, "chapter" written -- still
    count as the same word once compared.
    """
    words = {
        word
        for word in re.findall(r"[a-z0-9']+", (text or "").lower())
        if word not in _QUESTION_FILLER_WORDS and len(word) > 1
    }
    return words | {_singular_form(word) for word in words}


def _word_stems(words: set[str]) -> set[str]:
    """Each word folded the way the keyword search folds it (FTS5's porter stemmer), so "armored"
    asked and "armor" written, or "drowning" and "drown", count as the same word -- the keyword
    search already matched them, and a check cruder than the search would call its real match a
    miss. The stemmer is SQLite's own, the one the library's index is built with; where it cannot
    be loaded the words come back as they are (the one-letter plural fold already applied).
    """
    if not words:
        return set()
    try:
        con = sqlite3.connect(":memory:")
        try:
            con.execute("CREATE VIRTUAL TABLE t USING fts5(x, tokenize='porter unicode61')")
            con.execute("CREATE VIRTUAL TABLE v USING fts5vocab(t, 'row')")
            con.execute("INSERT INTO t(x) VALUES (?)", (" ".join(sorted(words)),))
            terms = [str(row[0]) for row in con.execute("SELECT term FROM v")]
        finally:
            con.close()
    except sqlite3.Error:
        return set(words)
    # One-letter terms are what is left of a split "there's"; they would match any "it's".
    return {term for term in terms if len(term) > 1} | set(words)


# The questions this check is for NAME the thing they ask about: "buy a house", "tame a horse",
# "the boss called Zorblax", "beat the bone hydra". A question that describes instead ("there's a
# fight with a guy on a chariot and a huge minotaur") is left to the scores, because its right
# note often shares none of its words -- measured, the plain "no word of the question in any
# note" rule warned on 19 right-note asks of that shape. A named thing is the object of an asking
# verb, or what follows "called"/"named", one to three words long, at the end of the question
# once the trailing phrases below are cut; or, failing that, a whole question of three words or
# fewer ("qqqq zzzz wwww", "gunner or scout"), which can only be a name. A name after
# "called"/"named" is also read in the middle of a question (`_CALLED_ANYWHERE_RE`, further down).
_ASKING_VERBS = (
    "beat|defeat|kill|buy|tame|find|unlock|get|catch|craft|build|ride|recruit|romance|marry"
)
_NAMED_THING_RES = (
    re.compile(r"\b(?:called|named)\s+(?:the\s+|a\s+|an\s+)?((?:[a-z0-9'-]+\s*){1,3})$"),
    re.compile(
        rf"\b(?:{_ASKING_VERBS})\s+(?:the|a|an)\s+((?:[a-z0-9'-]+\s*){{1,3}})$"
    ),
)

# Endings cut off the question, over and over ("in this run please" goes in two passes), before
# the named thing is looked for; "in <game>" is added per turn. The first eight are how players
# end a question (the session's list, 2026-10-24: with one of them left on, "How do I beat the
# boss named Grimthak in this run" named nothing and the scores alone decided); the last five
# are the endings the fixture's right-note questions actually use (tests/fixtures/
# kb_eval_v2.json: "first" 7 times, "early" 5, "fast" 2, "early on" 2, "again" 1). Measured with
# scripts/measure_kb_thin_match.py --line-gate: all 80 ending variants of the device sentences
# and the 2026-10-24 Deck questions warn (72 with this line, 8 attach nothing and get "Not in my
# notes"), and no right-note ask gains the line. The three-word bare name is what catches
# "qqqq zzzz wwww in this run".
_TRAILING_PHRASES = (
    "in this game", "in this run", "in this level", "in this mission", "here", "right now",
    "please", "at the start", "early on", "early", "first", "fast", "again",
)


# A comma and then a request, at the end of the question: "..., give me the full attack pattern", "...,
# tell me everything", "..., explain it", "..., what is the best way". The request is open ended, so no
# list of endings can hold it, and it hides the name that comes before it from the patterns above, which
# want the name at the very end (plan 104, row P104-M9-TRAILING-PHRASE: "What is the best way to beat the
# boss Quillgrave in Hollow Knight, give me the full attack pattern" was never marked as uncovered). Only
# a request that opens with one of these words counts; a second question ("..., and how do I refill it")
# is not a request and is left alone. Matched on the lower-cased question before its punctuation goes.
_TRAILING_REQUEST_RE = re.compile(
    r",\s*(?:please\s+)?"
    r"(?:(?:give|tell|show|walk)\s+(?:me|us)\b|explain\b|describe\b|list\b|what(?:'s|\s+is|\s+are)\b)"
    r".*$",
    re.DOTALL,
)

# A name after "called" or "named" is read wherever it sits (plan 107 lane KC, 2026-11-20). The
# patterns above want the name at the very end, so "Who is the final boss called Zorblax in this
# game and how do I beat it" (the made-up boss of Deck check P103-HONEST-02 and of the answer test)
# named nothing and the two scores decided: the line came only on nights when no card scored on a
# word. After "called" or "named" the name is what follows, up to three words, until the question
# ends or one of these words begins the rest of it. Read only when the whole question names nothing
# by the older patterns, so a question that named a thing before still names that thing. Of the
# 2,090 asks measured (the line gate's, 190 with no recorded right note, the answer test's 71) it
# changes one, that Zorblax question; no line is gained or lost anywhere else.
_NAME_ENDS = (
    "in|and|or|but|so|then|because|if|when|where|how|what|why|who|which|that|is|are|was|were|do|does|"
    "did|can|could|should|would|will|for|from|with|to|at|on|i|you|it|he|she|they|we|here|please|now|right"
)
_CALLED_ANYWHERE_RE = re.compile(
    rf"\b(?:called|named)\s+(?:the\s+|a\s+|an\s+)?((?:(?!(?:{_NAME_ENDS})\b)[a-z0-9'-]+\s*){{1,3}})"
    rf"(?=(?:{_NAME_ENDS})\b|$)"
)


def _named_thing(text: str, tails: tuple[str, ...], *, bare_name_allowed: bool) -> str:
    """The thing ``text`` names (see `_NAMED_THING_RES`), after the trailing phrases are cut; ``""`` if none.

    ``bare_name_allowed`` keeps the three-words-or-fewer rule (a whole question that can only be a name)
    to the whole question: cut at a comma, what is left is often a preamble ("in hades"), not a name.
    """
    trimmed = True
    while trimmed:  # "in this run please" goes in two passes
        trimmed = False
        for tail in tails:
            if text.endswith(" " + tail):
                text = text[: -len(tail)].strip()
                trimmed = True
    for pattern in _NAMED_THING_RES:
        match = pattern.search(text)
        if match:
            return match.group(1)
    if bare_name_allowed and 0 < len(text.split()) <= 3:
        return text
    return ""


def _question_subject_words(question: str, kb_game_name: str) -> set[str]:
    """The words of the thing the question names (see `_NAMED_THING_RES`), minus filler, the
    game's own name and the generic advice words; empty when it names nothing.

    The whole question is read first, as it always was. Only when it names nothing is the trailing
    request cut at its comma (`_TRAILING_REQUEST_RE`) and what is left read again, so a name that a
    request hid is found and a name the request itself carries is never lost. Only when that names
    nothing either is a name after "called" or "named" looked for in the middle of the question
    (`_CALLED_ANYWHERE_RE`).
    """
    lowered = (question or "").lower()

    def words_of(raw: str) -> str:
        return " ".join(re.findall(r"[a-z0-9']+", raw.lower()))

    game = words_of(kb_game_name or "")
    tails = _TRAILING_PHRASES + ((f"in {game}",) if game else ())
    whole = words_of(lowered)
    thing = _named_thing(whole, tails, bare_name_allowed=True)
    if not thing:
        without_request = _TRAILING_REQUEST_RE.sub("", lowered, count=1)
        if without_request != lowered:
            thing = _named_thing(words_of(without_request), tails, bare_name_allowed=False)
    if not thing:
        called = _CALLED_ANYWHERE_RE.search(whole)
        thing = called.group(1) if called else ""
    return _specific_words(thing, kb_game_name)


def _specific_words(text: str, kb_game_name: str) -> set[str]:
    """The content words of ``text`` minus the game's own name and the generic advice words."""
    return {
        word
        for word in _content_words(text) - _content_words(kb_game_name)
        if word not in _GENERIC_ADVICE_WORDS
        and _singular_form(word) not in _GENERIC_ADVICE_WORDS
    }


# --- A typing slip is still the same word (plan 107 lane KC, 2026-11-20) ------------------------
#
# The checks here compare whole words (folded by `_word_stems`), and so does the word search. A
# typo is a different word to both, so a right note that only the meaning search found looked like
# no match at all: "vortigant" attached Vortigaunt, "jetpak where" attached Jetpack, "gta5 stungun"
# attached Stun Gun, and each answer still ended "No close match". The meaning score cannot tell
# these from a made-up name: "barnicle hl2" scores 0.53 with its right note, "Zorblax" 0.58.
#
# What can: a typo of a note's NAME is one slip away from it, and a made-up name is not. A word of
# five letters or more counts as found when a note's name holds the same word with one slip (a
# letter missing, one too many, one changed, or two neighbours swapped; the first letter the same),
# or when two neighbouring words of a note, name or text, run together make it ("stungun",
# "hardhat", "molerat"), or two words of the question run together make a word of a name ("jet
# pack"). A note's TEXT is not searched for slips. That was measured and turned down: against three
# notes of one game, an everyday noun that is in none of them ("house", "market", "tiger") was read
# as a typo of some word in their text 1.4 times in a hundred (1,223 of 86,391), nearly as often as
# such a noun really is there (1.6); against the names alone 0.08 times (66 of 86,391: "house"
# beside a note named "Horse bonding"), and a made-up name never (0 of 76,000). The same check finds
# a seeded typo of a note's own name in that note 72 to 100 times in a hundred, by kind of slip; a
# five-letter name with a letter missing is the kind it cannot find.
#
# Measured on this PC, 2026-11-19, library 2026.11.16, the line gate's own asks
# (scripts/measure_kb_thin_match.py --line-gate), before and after:
#
#   the line over a right note                 27 of 1,524  ->  10
#   the line on the fixture's other asks       15 of 213    ->  15   none lost
#   the four device sentences                   3 of 4      ->   3
#   the 2026-10-24 Deck questions               4 of 4      ->   4
#   their 80 ending variants                   69           ->  69
#   190 asks with no recorded right note       17           ->  17   none lost
#
# The ten right notes still under the line are paraphrases that share no word with their note
# ("the flyers" for Mactera, "a bank raid" for Heists) and two names the note never uses ("gunner
# or scout" for Classes); no rule on the facts a turn holds tells those from a wrong note.
_SLIP_MIN_LETTERS = 5

# How `knowledge_base_cards._format_block` writes a source's title: the game, this, the note's name.
_TITLE_NAME_SEPARATOR = " — "


def _one_slip_apart(a: str, b: str) -> bool:
    """True when two words start with the same letter and differ by exactly one typing slip: a
    letter missing, a letter too many, one letter changed, or two neighbouring letters swapped."""
    if a == b or a[:1] != b[:1] or abs(len(a) - len(b)) > 1:
        return False
    if len(a) > len(b):
        a, b = b, a
    i = 0
    while i < len(a) and a[i] == b[i]:
        i += 1
    if len(a) < len(b):
        return a[i:] == b[i + 1 :]
    if a[i + 1 :] == b[i + 1 :]:
        return True
    return a[i] == b[i + 1] and a[i + 1] == b[i] and a[i + 2 :] == b[i + 2 :]


def _run_together(text: str) -> set[str]:
    """Each pair of neighbouring words of ``text`` written as one ("stun gun" gives "stungun"),
    and its singular; pairs that hold a filler word or a single letter are left out."""
    ordered = re.findall(r"[a-z0-9']+", (text or "").lower())
    joined = {
        a + b
        for a, b in zip(ordered, ordered[1:])
        if len(a) > 1 and len(b) > 1 and not {a, b} & _QUESTION_FILLER_WORDS
    }
    return joined | {_singular_form(word) for word in joined}


def _found_with_a_slip(
    words: set[str], kb_source_titles: tuple[str, ...], kb_source_texts: tuple[str, ...]
) -> bool:
    """True when one of ``words`` is a word of an attached note's name with one typing slip in it,
    or is two neighbouring words of a note run together, or (two of them, run together) is a word
    of a note's name. Words under five letters never count. See the comment above for the numbers.
    """
    long_words = {word for word in words if len(word) >= _SLIP_MIN_LETTERS}
    name_words: set[str] = set()
    name_pairs: set[str] = set()
    for title in kb_source_titles:
        name = title.split(_TITLE_NAME_SEPARATOR, 1)[-1]
        name_words |= _content_words(name)
        name_pairs |= _run_together(name)
    if {a + b for a in words for b in words if a != b} & name_words:
        return True
    text_pairs: set[str] = set()
    for text in kb_source_texts:
        text_pairs |= _run_together(text)
    if long_words & (name_pairs | text_pairs):
        return True
    name_forms = {form for form in name_words | name_pairs if len(form) >= _SLIP_MIN_LETTERS}
    return any(_one_slip_apart(word, form) for word in long_words for form in name_forms)


def _none_in_attached_notes(
    words: set[str], kb_source_titles: tuple[str, ...], kb_source_texts: tuple[str, ...]
) -> bool:
    """True when there are words to look for, notes to look in, and none of the words (folded
    by `_word_stems`) is in any attached note's title or own text, not even with a typing slip
    (`_found_with_a_slip`).

    False when there is nothing to check against (no titles or texts were passed) or no word to
    look for -- "how do I get started" names no subject, so nothing can be missing from a note.
    """
    if not words or (not kb_source_titles and not kb_source_texts):
        return False
    attached_words: set[str] = set()
    for text in (*kb_source_titles, *kb_source_texts):
        attached_words |= _content_words(text)
    if _word_stems(words) & _word_stems(attached_words):
        return False
    return not _found_with_a_slip(words, kb_source_titles, kb_source_texts)


# Which of the two ways the line shows (plan 107 lane KC). A caller that only wants to know whether
# it shows asks `should_show_no_close_match_notice`. kb_notes_turn_flags.py reads the difference: it
# keeps notes from the AI only for the first, because the two scores can doubt a right note (they
# did for 8 of the 10 right notes still under the line), while a name that is in none of the notes
# cannot be what those notes are about.
NO_CLOSE_MATCH_NAMED_THING = "named_thing_in_no_note"
NO_CLOSE_MATCH_WEAK_SCORES = "weak_scores"


def no_close_match_reason(
    *,
    ask_mode: str,
    kb_attached: bool,
    kb_coverage_status: str,
    kb_domain: str,
    kb_best_meaning: float | None,
    kb_top_card_keyword_score: float,
    question: str = "",
    kb_game_name: str = "",
    kb_source_titles: tuple[str, ...] = (),
    kb_source_texts: tuple[str, ...] = (),
    kb_best_meaning_without_game_name: float | None = None,
    kb_notes: str = "",
    check_every_word: bool = True,
) -> str:
    """Why the "No close match" line shows on a turn: `NO_CLOSE_MATCH_NAMED_THING` when the thing
    the question names is in none of the attached notes, `NO_CLOSE_MATCH_WEAK_SCORES` when only the
    two scores say the match is thin, ``""`` when a note reached the model and matched closely
    enough (or none did), so no line shows.

    Reads the same two eligibility signals as `should_show_not_in_notes_notice` -- the Ask mode
    and whether the notes cover this game -- plus three from the retrieval result:
    ``kb_domain`` (this is the notes path, not the tip sheet, which has its own floor on a
    different scale), ``kb_best_meaning`` and ``kb_top_card_keyword_score``.

    ``kb_notes`` (plan 70, helper P) backs up the ``kb_domain`` check for a turn
    `_reroute_to_game_tip_if_it_fits` (knowledge_base_service.py) sent to the tip sheet even
    though `should_retrieve_knowledge` had already locked `kb_domain` to "strategy" before the
    reroute ran -- `kb_domain` is never updated afterward, so it still reads "strategy" for a
    turn the tip sheet actually answered. Measured on the Deck 2026-09-26
    (workshop:test-evidence/plan70-R4-try3.json): Deep Rock Galactic: Survivor's own Render Scale
    tip attached and the answer used it, and this line still printed "No close match in my
    notes" underneath it, judging a tip-sheet turn by the notes' own floor. See
    `_COMPAT_TIPS_RESOLUTION`'s module comment for why `kb_notes` is the reliable signal here --
    the same fix `transparency_service.py` already applies to its own domain-keyed label.
    Blank by default, so a caller that predates this keeps its old behaviour unchanged.

    ``question``, ``kb_game_name``, ``kb_source_titles`` and ``kb_source_texts`` are optional.
    With them, a question whose subject (see `_question_subject_words`) is in none of
    the attached notes gets the line whatever the two scores say (plan 98 lane L): a keyword hit
    on a generic word ("buy" in "Buys") or a meaning score a game's look-alike note earned is not
    a match on what was asked. Leave them blank to decide on the scores alone, as before.
    ``check_every_word`` keeps the older every-word check (below) to the turns it was built and
    measured for, a game typed into the question; on a running game's turn it warned on three
    right-note asks of the descriptive kind (measured 2026-10-24), so the wrapper turns it off
    there.

    ``kb_source_texts`` (the bug found on the Deck 2026-09-23) is each attached note's own card
    text, alongside its title in ``kb_source_titles`` -- a question that describes a boss instead
    of naming it shares nothing with a short title but often shares a word with the note's own
    description of it. See the module comment above `_QUESTION_FILLER_WORDS` for
    the Hollow Knight and Half-Life 2 replies this was found from.

    **``kb_best_meaning`` of None means "nothing was measured", not "a weak match".** Speed mode,
    no embed model reachable, and a corpus baked without meaning vectors all arrive here with
    None. Treating that as weak would print this line on every single turn of a Deck with no
    embed model, which is the opposite of what it is for -- so None returns False.

    **``kb_best_meaning_without_game_name`` (HONESTY-TEXT-GAME-01, part two, plan 56 lane K)**
    is the same meaning score, measured a second time with the game's own name stripped out of
    the question -- see knowledge_base_service.py's `_question_without_game_name` for how it is
    built. Fixing the keyword half alone (lane J, `f2e358a`) was not enough: a question naming
    its own game can also score high on MEANING purely because every one of that game's own
    cards repeats the game's name, which is exactly the "black mesa how do i tame a horse" case
    this whole line exists for. When this second score was measured (it is None on every turn
    that never had a text-resolved title, or where the meaning half did not run), it -- not the
    raw score -- decides the ceiling check below, because it is the one number a repeated game
    name cannot inflate.

    This can never collide with either line above: both of those require ``kb_attached`` to be
    False and this requires it to be True, so no tie-break is needed and none is written.
    """
    mode = (ask_mode or "").strip().lower()
    if mode not in _ELIGIBLE_ASK_MODES:
        return ""
    if not kb_attached:
        return ""
    if kb_coverage_status != _COVERED_STATUS:
        return ""
    if (kb_domain or "").strip().lower() == _COMPAT_DOMAIN:
        return ""
    if (kb_notes or "").strip() == _COMPAT_TIPS_RESOLUTION:
        return ""
    # Decisive on its own (plan 98 lane L, 2026-10-24): the thing the question names is in none
    # of the attached notes. Before the meaning-score checks below, so a Deck whose meaning half
    # did not run still warns. It never changes what attaches. Measured with
    # scripts/measure_kb_thin_match.py --line-gate: see that commit's message for the table.
    if _none_in_attached_notes(
        _question_subject_words(question, kb_game_name), kb_source_titles, kb_source_texts
    ):
        return NO_CLOSE_MATCH_NAMED_THING
    # The older check (HONESTY-TEXT-GAME-01): every content word of the question, generic ones
    # included, missing from the notes. A keyword hit is not trusted then, and a note only the
    # meaning half supported gets the line ("How do I beat the boss at the end of the first area
    # in Hades?" names nothing past generic words, so only this check still catches it).
    # The word search cannot see a typing slip either (plan 107 lane KC): "molerat disease dig up"
    # scored nothing with its right note, Mole rats, attached. A specific word of the question that
    # is a slip of a note's name counts as the word search having found it.
    has_keyword_support = kb_top_card_keyword_score != _NO_KEYWORD_SUPPORT or _found_with_a_slip(
        _specific_words(question, kb_game_name), kb_source_titles, kb_source_texts
    )
    reflects_the_question = not check_every_word or not _none_in_attached_notes(
        _content_words(question) - _content_words(kb_game_name), kb_source_titles, kb_source_texts
    )
    if has_keyword_support and reflects_the_question:
        return ""
    effective_meaning = (
        kb_best_meaning_without_game_name
        if kb_best_meaning_without_game_name is not None
        else kb_best_meaning
    )
    if effective_meaning is None:
        return ""
    # No keyword support and no word of the question in any attached note: the meaning score
    # alone supported them, and it is not trusted past its ceiling (0.6508 against 0.65 for "in
    # black mesa how do I tame a horse", workshop:test-evidence/plan70-NO-CLOSE-MATCH-HK-02.json).
    if not has_keyword_support and not reflects_the_question:
        return NO_CLOSE_MATCH_WEAK_SCORES
    return NO_CLOSE_MATCH_WEAK_SCORES if effective_meaning < _THIN_MATCH_MEANING_CEILING else ""


def should_show_no_close_match_notice(**turn_facts) -> bool:
    """True when a note reached the model but nothing in the notes matched the question closely.
    Takes the arguments of `no_close_match_reason`, which also says which of the two ways it was."""
    return bool(no_close_match_reason(**turn_facts))


def no_close_match_reason_for_turn(
    *,
    ask_mode: str,
    kb_transparency: dict,
    kb_coverage_transparency: dict,
    text_resolved_title: str,
    question_for_kb_search: str,
    kb_attached_notes: list,
) -> str:
    """Wraps `no_close_match_reason`, building its close-match-only arguments
    (question, game name, source titles, source texts) from a turn's already-computed state
    instead of asking every caller to assemble them by hand.

    Since plan 98 lane L the question, the attached titles and texts, and the game's name (the
    typed one, else the attached notes' own game title, so a running game's name is never part
    of what was asked about) are passed on every turn: "How do I buy a house in this game", with
    the game running, attached notes that never mention a house and showed no line, because the
    check that would have caught it ran only when the game was typed (2026-10-24 Deck reading).
    The older every-word check keeps to typed-name turns (``check_every_word``), as measured.

    `kb_source_texts` (the bug found on the Deck 2026-09-23) is each attached note's own card
    text, alongside its title in `kb_source_titles` -- a question that describes a boss instead
    of naming it shares nothing with a short title but often shares a word with the note's own
    description of it.

    Moved out of game_ai_request.py (plan 70, growth-limit fix) so that file keeps one call for
    this instead of building these four arguments inline.

    Always passes `kb_transparency`'s own `kb_notes` through -- see
    `no_close_match_reason`'s own docstring for why a rerouted tip-sheet turn needs
    it alongside `kb_domain`.
    """
    # Always filled in since plan 98 lane L: a running game's turn needs the subject check as
    # much as a typed-name one ("How do I buy a house in this game", 2026-10-24). The game's name
    # is the typed one, else the attached notes' own game title, so it is never a subject word.
    notes = [n for n in kb_attached_notes if isinstance(n, dict)]
    game_names = [text_resolved_title] if text_resolved_title else sorted(
        {str(n.get("game_title") or "") for n in notes} - {""}
    )
    close_match_source_titles = tuple(
        str(source.get("title") or "") for source in (kb_transparency.get("kb_sources") or [])
    )
    return no_close_match_reason(
        ask_mode=ask_mode,
        kb_attached=bool(kb_transparency.get("kb_attached")),
        kb_coverage_status=str(kb_coverage_transparency.get("kb_coverage_status") or ""),
        kb_domain=str(kb_transparency.get("kb_domain") or ""),
        kb_best_meaning=kb_transparency.get("kb_best_meaning"),
        kb_top_card_keyword_score=float(
            kb_transparency.get("kb_top_card_keyword_score") or 0.0
        ),
        question=question_for_kb_search,
        kb_game_name=" ".join(game_names),
        kb_source_titles=close_match_source_titles,
        kb_source_texts=tuple(str(n.get("card") or "") for n in notes),
        kb_best_meaning_without_game_name=kb_transparency.get(
            "kb_best_meaning_without_game_name"
        ),
        kb_notes=str(kb_transparency.get("kb_notes") or ""),
        check_every_word=bool(text_resolved_title),
    )


def should_show_no_close_match_notice_for_turn(**turn) -> bool:
    """True when the turn's reply ends with the "No close match" line. Takes the arguments of
    `no_close_match_reason_for_turn`; the footer step asks this, the turn's facts ask that."""
    return bool(no_close_match_reason_for_turn(**turn))


def append_no_close_match_notice(response_text: str, should_show: bool) -> str:
    """Append the fixed "no close match" line when `should_show`; unchanged otherwise.

    Same stacking rule as the two siblings above.
    """
    if not should_show:
        return response_text
    return (response_text or "").rstrip() + _NO_CLOSE_MATCH_NOTICE


# --- "No notes for this game" (plan 104 lane H2, 2026-11-15) -------------------------------
#
# The third line, for the games the library holds nothing on. The two lines above only exist for a
# game the library holds, so a Stardew Valley or Terraria answer came from the model's memory and
# said nothing about it. The plugin already knows this before the model is asked (Show details
# prints "KB: none for this game"), so it tells the person, in every Ask mode. Wording proposed by
# the plan and shown to the maintainer on the checks page; the dash matches the first line.
_NO_NOTES_FOR_GAME_LINE = "No notes for this game — this answer is from the model's own knowledge."

_NO_NOTES_FOR_GAME_NOTICE = f"\n\n—\n*{_NO_NOTES_FOR_GAME_LINE}*"

# The coverage statuses (summarize_kb_coverage) that mean the library has no notes for the game
# the turn is about: no entry at all, or an entry with no notes under it.
_NO_NOTES_STATUSES = frozenset({"app_unresolved", "no_sections"})

# "no_app" is nothing running and no game found for the question. It counts only when the
# question itself names a well-known game (kb_other_game_named.py) -- the library's own title match
# already found nothing, or the status would not be "no_app".
_NO_APP_STATUS = "no_app"


def should_show_no_notes_for_game_notice(
    *,
    kb_coverage_status: str,
    kb_transparency: dict,
    kb_attached_notes: list,
    question: str,
) -> bool:
    """True when the library holds no notes for the game this turn is about.

    The caller has already left out a thank-you or off-topic turn (the footer step returns the
    reply untouched for those) and never asks when either older line shows, which the two older
    rules make impossible anyway: they need a game the library holds, this needs one it does not.

    Stays quiet on a turn that went to the shared troubleshooting tips (those are not about one
    game, whether or not a tip attached), on a note found but cut for room, and whenever a real
    note about the game reached the model. A genre card does not count as a note: it is attached
    when nothing matches, carries no sources and is no note about the game, so the line still shows.
    """
    status = (kb_coverage_status or "").strip()
    if status == _NO_APP_STATUS:
        if not other_game_named_in(question):
            return False
    elif status not in _NO_NOTES_STATUSES:
        return False
    if (kb_transparency.get("kb_domain") or "").strip().lower() == _COMPAT_DOMAIN:
        return False
    kb_notes = str(kb_transparency.get("kb_notes") or "").strip()
    if kb_notes in (_COMPAT_TIPS_RESOLUTION, _BUDGET_DROPPED_NOTE):
        return False
    if kb_transparency.get("kb_attached") and (kb_attached_notes or kb_transparency.get("kb_sources")):
        return False
    return True


def append_no_notes_for_game_notice(response_text: str, should_show: bool) -> str:
    """Append the fixed "no notes for this game" line when `should_show`; unchanged otherwise.

    Same stacking rule as the other two: after whatever footer is already there.
    """
    if not should_show:
        return response_text
    return (response_text or "").rstrip() + _NO_NOTES_FOR_GAME_NOTICE


def put_notes_line_above_cover(
    covered_text: str, *, not_in_notes: bool, no_close_match: bool, no_notes_for_game: bool
) -> str:
    """The line this turn earned, if any, ABOVE an answer that sits whole inside one ending cover.

    Plan 111, board 10 tab 5, card A: with the line under the cover, nothing said that the answer is not
    from the notes before the person opened it. The line is a paragraph of its own, in italics, with no
    dash; the cover starts the next one. Only fixed words go up here, never a word the model wrote. The
    screen knows the line by these exact words and this shape (notesLineAboveCover.ts).
    """
    for shown, line in (
        (not_in_notes, _NOT_IN_NOTES_LINE),
        (no_close_match, _NO_CLOSE_MATCH_LINE),
        (no_notes_for_game, _NO_NOTES_FOR_GAME_LINE),
    ):
        if shown:
            return f"*{line}*\n\n{covered_text.lstrip()}"
    return covered_text


def kb_attach_log_line(
    kb_transparency: dict,
    kb_attached_notes: list,
    *,
    not_in_notes_shown: bool,
    no_close_match_shown: bool,
    no_notes_for_game_shown: bool = False,
    notes_held_back: bool = False,
) -> str:
    """One plain log line saying which notes reached the model and which footer, if any, was added.

    Written so the plugin log and the answer on screen tell the same story. The budget line
    ``ask_ollama: budget ... (attached N chars)`` counts the notes text (plus any Proton log), not
    the rules or cards, so "attached" there means real notes. The footers are a separate verdict:
    "No close match" is added to a reply whose attached notes were a weak match, so a log that
    says notes were attached and an answer that ends "No close match" do not contradict each
    other (the 2026-10-08 Deck report). The screen shows the line as written; it no longer takes
    it off an answer that used a note (plan 98 lane D removed that rule).
    """
    if kb_transparency.get("kb_attached"):
        names = [str(n.get("name") or "") for n in kb_attached_notes if isinstance(n, dict)]
        count = len(names) or len(kb_transparency.get("kb_sources") or [])
        noun = "note" if count == 1 else "notes"
        listed = f" ({'; '.join(n for n in names if n)})" if any(names) else ""
        if notes_held_back:
            # Plan 104 lane H1: the search found them but the AI was not sent them, so the line must not say attached.
            found = f"{count} {noun}" if count else "a general card"
            attached = f"notes held back from the AI: {found} found{listed}; none was used"
        else:
            attached = f"{count} {noun} attached{listed}; they are the 'attached chars' in the budget line above"
    elif (kb_transparency.get("kb_notes") or "").strip() == _BUDGET_DROPPED_NOTE:
        attached = "no notes attached: a note was found but cut for room"
    else:
        reason = str(kb_transparency.get("kb_unavailable_reason") or "").strip()
        attached = "no notes attached" + (f" ({reason})" if reason else "")
    if no_close_match_shown:
        footer = (
            "'No close match' line added to the reply (the notes found were a weak match)"
            if notes_held_back
            else "'No close match' line added to the reply (the attached notes were a weak match)"
        )
    elif not_in_notes_shown:
        footer = "'Not in my notes' line added to the reply (nothing matched)"
    elif no_notes_for_game_shown:
        footer = "'No notes for this game' line added to the reply (the library holds nothing on the game)"
    else:
        footer = "no footer line added"
    return f"ask_ollama: notes for this answer: {attached}; {footer}"
