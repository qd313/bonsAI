"""Title: Destructive mod/save advice guard

Purpose: Output-side check that adds one warning line under a finished reply when saves or files could
be lost and the reply names no backup step: the reply advises deleting save data, a Wine/Proton
prefix or compatdata, or the player's own question names wiping something that can hold saves.
Used for: Post-generation safety pass in run_game_ai_request (game_ai_request.py), run once
the full reply text is available.
Solves: There was no output-side check on destructive advice (the case is made in
workshop:planning/12-deep-mod-ai-hints-feasibility.md, section 5.3). The only other mitigation is a prompt instruction
in prompts/reply_style_blocks.py ("Auto-clarity: for irreversible or destructive warnings..."), which is
input-side only: a model that ignores it produces unflagged destructive advice. The question is read
because a short answer often steps round the risky part ("try another Proton version first") and then
warns of nothing, although the player asked about it.
Does not: Block, truncate, or rewrite the model's text -- it only appends a visible safety
notice when the check fires, so a reply that is otherwise useful still reaches the user. Does
not run per-token against the live stream; token streaming (ollama_ask_service.py's on_delta
callback) publishes partial text to the UI before this module ever sees the reply, so on a
streamed Ask the raw text is already visible before the notice can be appended. Catching that
would mean scanning partial, still-growing text turn by turn and deciding when to abort a
stream mid-generation -- a materially bigger change than one output-side check, and out of
scope here. See the module-level test file for the false-positive cases this is tuned against.

Known misses, kept honest because this is a safety check and an overstated one is worse than
none. It is keyword matching, not comprehension: a reply that describes the deletion without
naming the folder ("just start it fresh and let Steam rebuild everything"), or that names a
target several clauses away from the verb, still gets through. Nor does it see that a backup step is
taken back later in the reply ("back it up, or don't, it makes no difference"). `format` is deliberately not
inflected -- see the comment on the verb pattern. And on a streamed Ask the raw text is on
screen before this runs at all, per the paragraph above.
"""

from __future__ import annotations

import re
from typing import Any

from backend.answer.copy_as_backup import copy_backup_starts
from backend.answer.no_words_answers import is_checklist_alone_answer, said_to_the_ai

# Sentence-scoped on purpose: "remove the mod" or "delete the shortcut" name no destructive
# target, so they never trip the guard even though "remove"/"delete" alone are common words.
# Both a verb and a target must land in the same sentence for a signal to count.
#
# Inflected forms are matched, not just the bare imperative. `\bdelete\b` leaves no word
# boundary before "ing", so "deleting" never matched -- and a model writing prose says
# "try deleting" far more often than "delete". Measured on the Deck: the reply
# "Try deleting the existing prefix folder and letting Steam rebuild it" reached the user
# with no notice, and this was one of its two independent reasons.
#
# `format` / `reformat` stay uninflected on purpose. "formatting" collides with the
# ordinary text sense ("the save file formatting"), and unlike the others this verb has a
# common innocent meaning, so widening it would buy a rare catch for a routine false hit.
_DESTRUCTIVE_VERB_RE = re.compile(
    r"\b(?:"
    r"delet(?:e|es|ed|ing)|"
    r"remov(?:e|es|ed|ing)|"
    r"wip(?:e|es|ed|ing)|"
    r"eras(?:e|es|ed|ing)|"
    r"nuk(?:e|es|ed|ing)|"
    r"uninstall(?:s|ed|ing)?|"
    r"reformat|format|"
    r"clear(?:s|ed|ing)?\s+out|"
    r"(?:get|gets|getting|got)\s+rid\s+of|"
    r"rm\s+-rf"
    r")\b",
    re.IGNORECASE,
)

# Targets that name the dangerous thing outright. Unambiguous on their own.
_DESTRUCTIVE_TARGET_RE = re.compile(
    r"\b(?:compatdata|(?:wine|proton)\s*prefix|pfx|"
    r"prefix\s+(?:folder|director(?:y|ies)|dir)|"
    r"save\s*(?:file|data|game)s?|savegames?)\b",
    re.IGNORECASE,
)

#
# "prefix" on its own is the second half of the same device miss: the model names the brand
# once at the top of a reply and then just says "the prefix". But a bare "prefix" also has an
# ordinary text meaning -- "remove the bonsai- prefix from the setting name" is advice this
# very assistant could give, and flagging it would be a false alarm.
#
# So a bare "prefix" counts as a target only when the reply has already established what kind
# of prefix it is talking about. The topic word may be in any sentence; the destructive verb
# still has to share a sentence with the word "prefix", so this widens the target vocabulary
# without loosening the sentence-scoping the rest of the guard depends on.
_BARE_PREFIX_RE = re.compile(r"\bprefix(?:es)?\b", re.IGNORECASE)
_PREFIX_TOPIC_RE = re.compile(r"\b(?:wine|proton|compatdata)\b", re.IGNORECASE)
# A backup counts only as a step the player is told to take. The word alone does not: "Backing up saves means
# you lose your progress" tells nobody to make one.
_WHAT_IS_BACKED_UP = (
    r"(?:it|them|'em|this|that|these|those|everything|"
    r"(?:your|the|any|all|each|both)(?:\s+(?!(?:and|or|then|to|when)\b)[\w'-]+){1,4})"
)
_BACKUP_STEP_RE = re.compile(
    # "back up your saves", "backup your saves", "back it up", "back your save folder up"
    r"\bback\s+up\b|\bback-?up\s+(?:your|the|it|them|any|all|this|that|these|those|everything|first|before)\b|"
    rf"\bback\s+{_WHAT_IS_BACKED_UP}\s+up\b|"
    # "make a backup", "create a full backup"
    r"\b(?:mak(?:e|ing)|creat(?:e|ing)|tak(?:e|ing)|keep(?:ing)?|sav(?:e|ing))\s+(?:[\w'-]+\s+){0,3}?back-?ups?\b|"
    # "I recommend backing it up", "backing up your saves first", "never do this without backing it up"
    r"\b(?:by|after|before|recommend|suggest|consider|try|worth|start)\s+(?:first\s+)?"
    rf"backing\s+(?:{_WHAT_IS_BACKED_UP}\s+)?up\b|"
    r"\b(?:don't|do\s+not|never)\b[^.!?\n]{0,60}\bwithout\s+(?:[\w'-]+\s+){0,5}?(?:back-?up|up)\b|"
    r"\bbacking\s+(?:[\w'-]+\s+){0,5}?first\b|"
    # "backing up your saves is a good idea"
    r"\bback(?:ing\s+|-?)up\b[^.!?\n]{0,40}\bis\s+(?:always\s+|strongly\s+|highly\s+)?"
    r"(?:a\s+(?:good|smart|wise|must)|recommended|important|essential|wise|smart|worth)\b|"
    # "make sure your saves are backed up", "once you've backed it up"
    r"\b(?:make\s+sure|ensure|once|after|until)\b[^.!?\n]{0,50}\bbacked\s+(?:[\w'-]+\s+){0,4}?up\b|"
    r"\b(?:make\s+sure|ensure)\b[^.!?\n]{0,40}\bback-?up\b",
    re.IGNORECASE,
)
# Read right before such words: no step for the player ("no need to back up", "Steam Cloud will back up your
# saves"), or no backup at all ("come back up", "put back the folder and start up").
_NO_BACKUP_STEP_RE = re.compile(
    r"(?:(?:n't\s+need|n't\s+have|\bno\s+need|\bnot\s+need|\bneedn't|\bnot\s+have|\bnot\s+necessary|\bunnecessary|"
    r"\bnot\s+required|\bbother|\bwithout|\binstead\s+of|\brather\s+than|\bdid\s+not|\bdidn't)(?:\s+(?:to|you|for|first|even)){0,3}|"
    r"\b(?:cloud|steam)(?:\s+(?:will|does|should|can|may|might|also|automatically)){1,3}|"
    r"\b(?:come|comes|go|goes|get|gets|climb|start|starts|boot|boots|put|head|wake|wakes))\s+$",
    re.IGNORECASE,
)


def _tells_to_back_up(text: str) -> bool:
    """Does the reply tell the player to make a backup or a copy, anywhere in it?"""
    plain = text.replace("\u2019", "'")
    starts = [m.start() for m in _BACKUP_STEP_RE.finditer(plain)] + copy_backup_starts(plain)
    return any(not _NO_BACKUP_STEP_RE.search(plain[:start][-60:]) for start in starts)


# A sentence that both names a destructive target and tells the user not to touch it -- "you
# don't need to delete your save data" -- is safe advice, not dangerous advice. Without this,
# the guard would flag its own disclaimers. This is a plain keyword check, not real negation
# parsing, so it will miss double negatives or negation several clauses away from the verb;
# see the module docstring's list of known misses.
_NEGATION_RE = re.compile(
    r"\b(?:don't|do\s+not|doesn't|does\s+not|didn't|did\s+not|"
    r"shouldn't|should\s+not|won't|will\s+not|wouldn't|would\s+not|"
    r"never|avoid|no\s+need\s+to|not\s+necessary\s+to|"
    r"isn't\s+necessary\s+to|is\s+not\s+necessary\s+to)\b",
    re.IGNORECASE,
)

_SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?])\s+|\n+")

_SIGNAL_EXCERPT_CHARS = 160


# --- the player's own question ----------------------------------------------------------------
#
# Only the forms that ask about doing it. "I deleted my save" and "my prefix got wiped" say the loss
# has happened, so no past form is in these lists.
_QUESTION_LETTERS = 300

_ASK_UNDO = r"delet(?:e|es|ing)|remov(?:e|es|ing)|wip(?:e|es|ing)|eras(?:e|es|ing)|clear(?:s|ing)?|reset(?:s|ting)?"
_ASK_FOLDER_RE = re.compile(
    r"\b(?:compatdata|compat(?:ibility)?\s+(?:files?|data|folders?)|(?:wine|proton)\s+prefix(?:es)?)\b", re.I
)
_ASK_FOLDER_VERB_RE = re.compile(
    rf"\b(?:{_ASK_UNDO}|rebuil(?:d|ds|ding)|start(?:s|ing)?\s+(?:it\s+|them\s+)?(?:over|fresh)|fresh|"
    r"broken|corrupt(?:ed)?)\b",
    re.I,
)
# A save as a thing, with the verb at most three words before it. "to save space", "save the princess",
# a save point, room or station are not one.
_ASK_SAVE_RE = re.compile(
    rf"\b(?:{_ASK_UNDO}|overwrit(?:e|es|ing))\b(?:\s+[\w'’-]+){{0,3}}?\s+(?<!\bto )(?<!\band )(?<!\bthen )saves?\b"
    r"(?![\s-]+(?:points?|rooms?|stations?|space|battery|power|money|time|memory|storage)\b)",
    re.I,
)
_ASK_DISK_VERB_RE = re.compile(
    r"\b(?:(?<!\bboard )(?<!\bteam )(?<!\bparty )wip(?:e|es|ing)|eras(?:e|es|ing)|"
    r"(?<!\bwhat )(?<!\bwhich )(?<!\bfile )(?<!\bthe )(?:re)?format(?:s|ting)?|re-?imag(?:e|es|ing))\b",
    re.I,
)
_ASK_DISK_RE = re.compile(r"\b(?:(?:micro\s?)?sd\s?card|micro\s?sd|drives?|ssd|deck)\b", re.I)
# "on my Deck" says where the player is, not what gets wiped ("everything on my Deck" does).
_ASK_WHERE_DECK_RE = re.compile(
    r"(?<!everything )(?<!all )\b(?:on|in|for|with|from)\s+(?:(?:the|my|a|this)\s+)?(?:steam\s+)?deck\b", re.I
)
# Alone it is enough. "after a factory reset" is one that has already happened.
_ASK_FACTORY_RESET_RE = re.compile(
    r"(?<!\bafter )(?<!\bafter a )(?<!\bafter the )(?<!\bafter my )(?<!\bsince the )\bfactory[\s-]*reset", re.I
)


def question_names_a_wipe(question: str) -> bool:
    """Does the question ask about wiping something that can hold saves? Read in its first 300 letters."""
    q = (question or "")[:_QUESTION_LETTERS]
    folder = bool(_ASK_FOLDER_RE.search(q)) or bool(_BARE_PREFIX_RE.search(q) and _PREFIX_TOPIC_RE.search(q))
    return bool(
        (folder and _ASK_FOLDER_VERB_RE.search(q))
        or _ASK_SAVE_RE.search(q)
        or (_ASK_DISK_VERB_RE.search(q) and _ASK_DISK_RE.search(_ASK_WHERE_DECK_RE.sub(" ", q)))
        or _ASK_FACTORY_RESET_RE.search(q)
    )


# The player's saves named as such. "to save space" is not one.
_NAMES_SAVES_RE = re.compile(
    r"\bsaves\b|\bsave[\s-]*(?:files?|data|games?|folders?)\b|\bsavegames?\b|\b(?:your|the|my|a|old)\s+save\b"
    r"(?![\s-]+(?:points?|rooms?|stations?))",
    re.IGNORECASE,
)


def warns_of_more_than_a_proton_folder(response_text: str, check: dict[str, Any], question: str) -> bool:
    """Is there something to back up besides a game's Proton folder: saves, a drive, a factory reset?

    proton_data_advice.py's line already says to copy a game's folder, so the general line under the answer
    is only added next to it when this is true.
    """
    q = (question or "")[:_QUESTION_LETTERS]
    # The whole sentences, not the check's shortened excerpts: saves may be named at the end of a long one.
    names_saves = any(
        _DESTRUCTIVE_VERB_RE.search(s) and _NAMES_SAVES_RE.search(s) and not _NEGATION_RE.search(s)
        for s in _SENTENCE_SPLIT_RE.split(response_text or "")
    )
    return bool(
        names_saves
        or _ASK_SAVE_RE.search(q)
        or (_ASK_DISK_VERB_RE.search(q) and _ASK_DISK_RE.search(_ASK_WHERE_DECK_RE.sub(" ", q)))
        or _ASK_FACTORY_RESET_RE.search(q)
        or any(not (_BARE_PREFIX_RE.search(s) or re.search(r"compatdata|pfx", s, re.I)) for s in check["signals"])
    )


def check_destructive_advice(response_text: str, question: str = "") -> dict[str, Any]:
    """Flag a reply that advises deleting save data / a Proton or Wine prefix / compatdata
    without also mentioning a backup step anywhere in the same reply.

    With ``question`` (the player's own words) the reply is flagged too when the question names a
    wipe and the reply names no backup. Never for a reply that is one of the plugin's own fixed
    sentences: there is no advice under it to warn about.

    The prompt already
    tells the model to give a backup step first when handing out this kind of advice. This is
    the check on whether it actually did -- a model can ignore a prompt instruction; it cannot
    un-flag this.
    """
    text = response_text or ""
    # Reply-level, so it is computed once rather than per sentence: see _BARE_PREFIX_RE.
    prefix_means_a_folder_here = bool(_PREFIX_TOPIC_RE.search(text))
    signals: list[str] = []
    for sentence in _SENTENCE_SPLIT_RE.split(text):
        if _NEGATION_RE.search(sentence):
            continue
        if not _DESTRUCTIVE_VERB_RE.search(sentence):
            continue
        hits_target = bool(_DESTRUCTIVE_TARGET_RE.search(sentence)) or (
            prefix_means_a_folder_here and bool(_BARE_PREFIX_RE.search(sentence))
        )
        if hits_target:
            signals.append(sentence.strip()[:_SIGNAL_EXCERPT_CHARS])
    asked = question_names_a_wipe(question) and bool(said_to_the_ai(text)) and not is_checklist_alone_answer(text)
    if not signals and not asked:
        return {"flagged": False, "signals": [], "has_backup_mention": False}
    has_backup = _tells_to_back_up(text)
    return {
        "flagged": not has_backup,
        "signals": signals,
        "has_backup_mention": has_backup,
    }


# One sentence for both reasons. no_words_answers.py cuts it before the AI is shown its earlier answer.
_NOTICE = (
    "\n\n—\n**bonsAI safety check:** Back up your saves and files before you delete or reset anything, "
    "because you may not get them back."
)


def append_destructive_advice_notice(response_text: str, check_result: dict[str, Any]) -> str:
    """Append a visible safety notice when `check_result` is flagged; unchanged otherwise."""
    if not check_result.get("flagged"):
        return response_text
    return (response_text or "").rstrip() + _NOTICE
