"""Title: The words about a game's Proton folder

Purpose: Two checks, one line and a short note for the AI. Is the player asking about clearing a
game's Proton data (also called its prefix, or its compatdata folder)? Does the AI's answer tell
them to? In either case the plugin puts its own line under the answer: how to find the right folder,
what never to delete and what to copy first.
Used for: run_game_ai_request() in game_ai_request.py (the note for the AI) and
check_the_finished_answer() in ask_answer_cleanup.py (the line).
Solves: The AI often named the wrong folder, and following it could delete saves or every game's
data.
Does not: Put a game's folder or number under an answer by itself, or read any of Steam's files. A
question can be about another game than the one running ("the prefix for Battle.net", "that
prefix"), and a wrong folder named with certainty is worse than none. The two lines that do name a
folder are used only after the person pressed "Look it up" on the card (proton_folder_card.py). It
deletes nothing and does not change the AI's words. It is matching by words, so an answer that says to
clear the folder without naming it gets no line unless the question was about it.
"""

from __future__ import annotations

import re

_FOLDER = (
    r"compat\s?data\b|compat(?:ibility)?[\s-]+(?:files?|data|folders?)\b|pfx\b|"
    r"(?:wine|proton)(?:'s|’s)?[\s-]+(?:prefix(?:es)?|files|data|folder)\b"
)
_FOLDER_RE = re.compile(rf"\b(?:{_FOLDER})", re.I)
_BARE_PREFIX_RE = re.compile(r"\bprefix(?:es)?\b", re.I)
_PREFIX_TOPIC_RE = re.compile(r"\b(?:wine|proton|compatdata)\b", re.I)
# "prefix" is also the first word of a weapon's name in many games.
_PREFIX_OF_A_THING_RE = re.compile(r"\b(?:weapons?|guns?|items?|names?|affix(?:es)?|swords?|armou?r)\b", re.I)

# Whole words only: "clearly" is not "clear".
_DELETE = r"delet(?:e|es|ed|ing)|wip(?:e|es|ed|ing)|eras(?:e|es|ed|ing)|reset(?:s|ting)?|rebuil(?:d|ds|ding|t)"
_CLEAR = rf"{_DELETE}|remov(?:e|es|ed|ing)|clear(?:s|ed|ing)?|recreat(?:e|es|ed|ing)"
_ASK_CLEAR_RE = re.compile(rf"\b(?:{_CLEAR}|fresh|start(?:ing)?\s+over|get(?:ting)?\s+rid|broken|corrupt\w*)\b", re.I)
_ASK_LOOK_RE = re.compile(r"\b(?:fix\w*|where|find|safe|open)\b", re.I)
# A bare "prefix" is also a word about items and names, so only the plainest verbs count with it.
_SUFFIX_RE = re.compile(r"\bsuffix", re.I)
_ASK_DELETE_RE = re.compile(rf"\b(?:{_DELETE})\b", re.I)

_ANSWER_CLEAR_RE = re.compile(rf"\b(?:{_CLEAR}|nuk(?:e|es|ed|ing)|rm\s+-rf|get(?:ting)?\s+rid\s+of)\b", re.I)
# "do not delete", "never just delete", "no need to delete"
_NOT_BEFORE_RE = re.compile(r"(?:n't|\bnot|\bnever|\bno need to|\bwithout|\bavoid)\s+(?:\w+\s+)?$", re.I)
_SENTENCE_RE = re.compile(r"(?<=[.!?])\s+|\n+")


def question_is_about_proton_data(question: str) -> bool:
    """Does the player ask where a game's Proton data is, or about clearing or mending it?"""
    q = question or ""
    if _FOLDER_RE.search(q):
        return bool(_ASK_CLEAR_RE.search(q) or _ASK_LOOK_RE.search(q))
    if _SUFFIX_RE.search(q) or _PREFIX_OF_A_THING_RE.search(q):
        return False
    return bool(_BARE_PREFIX_RE.search(q) and _ASK_DELETE_RE.search(q))


def answer_tells_to_clear_proton_data(answer: str) -> bool:
    """Does one sentence of the answer say to delete or reset a prefix or the compatdata folder?"""
    text = (answer or "").replace("`", "")
    means_a_folder = bool(_PREFIX_TOPIC_RE.search(text))
    for sentence in _SENTENCE_RE.split(text):
        if _FOLDER_RE.search(sentence):
            verbs = _ANSWER_CLEAR_RE
        elif means_a_folder and _BARE_PREFIX_RE.search(sentence) and not _SUFFIX_RE.search(sentence):
            verbs = _ASK_DELETE_RE
        else:
            continue
        if any(not _NOT_BEFORE_RE.search(sentence[: m.start()]) for m in verbs.finditer(sentence)):
            return True
    return False


def proton_data_fact_block(question: str = "") -> str:
    """What the AI is told before it answers a question about a game's Proton folder.

    The steps are written out because a small model copies a list far more faithfully than it follows
    rules about one. ``question``: one that speaks of deleting "compatdata" also gets the sentence to
    open with, since the player means one game's folder or was told wrong.
    """
    opener = ""
    if re.search(r"compat\s?data", question, re.I) and _ASK_CLEAR_RE.search(question):
        opener = (
            "Begin your answer with this sentence: Do not delete the compatdata folder itself, it holds every "
            "game's saves.\n"
        )
    return (
        "PROTON FOLDER FACTS (trust them over the notes and over memory):\n"
        "- steamapps/compatdata holds one numbered folder for each game: that game's Proton folder, or prefix. "
        "Saves are often inside it, and deleting it deletes them.\n"
        "- compatdata itself holds every game's saves. Never say it can be deleted: if asked, the answer is no.\n"
        "- One game's folder is its Proton folder. The name compatdata belongs only to the big folder around them.\n"
        "- Never write a Steam number or an AppID, not even the running game's, and never one folder's path. The "
        "player finds the number in Steam under the game's Properties, Updates. For a game you added yourself, do "
        "not guess.\n"
        f"{opener}"
        "If the player asks about deleting or resetting it, answer with these four steps and no other file step:\n"
        "1. In Steam, open the game's Properties, Installed Files, and verify the integrity of the game files.\n"
        "2. Under Properties, Compatibility, try another Proton version.\n"
        "3. Back up: copy that game's Proton folder somewhere else.\n"
        "4. Only if it still fails, delete that one folder and nothing else. Steam makes a new one at the next start."
    )


def proton_data_line() -> str:
    """The plugin's line, one paragraph: how to find the folder, and what never to delete."""
    return (
        "**bonsAI safety check:** Each game has its own folder in steamapps/compatdata, named with the game's "
        "Steam number. The number is in the game's Properties, under Updates. For a game you added yourself, do "
        "not guess. Never delete all of compatdata. Saves can be inside the folder, so copy it somewhere else first."
    )


def _as_text(name: str) -> str:
    """A game's name as words in the line: markdown's own marks in it are only letters."""
    return re.sub(r"([\\`*_\[\]<>])", r"\\\1", name)


def proton_data_found_line(name: str, path: str, where: str = "", older: bool = False) -> str:
    """The line that names the folder, after the person confirmed the game. ``older``: another library
    holds an earlier folder of it. That is said last, so every "it" before means the folder named."""
    line = (
        f"**bonsAI safety check:** The Proton data for {_as_text(name)} is in `{path}`{_as_text(where)}. If you delete it, "
        "delete only that folder, never all of compatdata. Saves can be inside it, so copy it somewhere else first."
    )
    if older:
        line += " An older one lies in another Steam library, and the game does not use it now."
    return line


_NOT_ANOTHERS = (
    "Do not delete another game's folder in its place, and never all of compatdata. Copy your saves somewhere else "
    "before you delete anything."
)


def proton_data_none_line(name: str, leftover: bool = False) -> str:
    """The line for a confirmed game with no Proton folder to name. ``leftover``: a folder with its number
    is there all the same, so the line does not say there is nothing."""
    found = f"I found no Proton folder for {_as_text(name)} on this Deck."
    if leftover:
        found = (
            f"I found no Proton folder in use for {_as_text(name)} on this Deck. A folder with its Steam number is "
            "there, but Proton's own files are not in it."
        )
    return f"**bonsAI safety check:** {found} {_NOT_ANOTHERS}"


def proton_data_gone_line(name: str) -> str:
    """The line for a game that left Steam's list after the card named it. Its folder is not looked for."""
    return (
        f"**bonsAI safety check:** {_as_text(name)} is no longer in Steam's list of installed games, so I name no "
        f"folder for it. Its Proton folder may still be there. {_NOT_ANOTHERS}"
    )


def append_proton_data_line(response_text: str) -> str:
    """``response_text`` with the line under it, marked off as the plugin's own like its other lines."""
    return f"{(response_text or '').rstrip()}\n\n—\n{proton_data_line()}"
