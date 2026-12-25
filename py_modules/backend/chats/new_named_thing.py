"""Title: Does a question name a thing of its own?

Purpose: Say which words of a question are the name of the thing it asks about ("How do I beat Nosk in Hollow
Knight?": nosk), or that it names nothing ("what about his second phase"), and whether an earlier exchange of the
same chat was about that thing.
Used for: chat_memory_service.turns_not_for_this_question, for each earlier answer about the same game.
Solves: A small model copies an answer it is shown. "How do I beat Nosk" got the Soul Master answer of the same
chat word for word, because both are about Hollow Knight and an answer about the same game always went along.
Does not: Know which things a game has (Nosk stands in no note), decide about spoilers (strategy_entity_extraction.py
does, and reads only fights), or read a language other than English: such a question names nothing here.

How it works: the name is what stands where a question puts it: after "how do I beat", "where is", "tips for",
"stuck at"; before "boss", "fight" or "tips" at the very end; or a word with a capital inside the sentence. The game's
own name, small words and general ones ("phase", "boss", "level"), numbers and what a tired player adds ("please",
"still dying") do not count. A word that points back (his, that, there, more, other) up to the end of the name, or
that, it, him and the like as the last word, makes it a follow-up, which names nothing. So does asking how to get
through the same fight ("how do I dodge the slam"). An exchange is about the thing when one of the name's words
stands in its question or answer, or when the new question also has the name the earlier question asked about.
When in doubt a question names nothing, and the answers go along as they always did.
"""

from __future__ import annotations

import re

_WORD = r"[^\W_]+(?:['’][^\W_]+)*"

# Its object is a move of the fight already talked about ("how do I dodge the slam"), not a thing of its own.
_IN_A_FIGHT = "dodge|avoid|block|parry|heal|survive|jump|roll|time|react|interrupt|stagger|stun|fight without"

# The words around a name. Each pattern ends where the name starts, except the last, where it ends.
_BEFORE_A_NAME = re.compile(
    r"\bhow (?:do|can|would|should|to|did)(?: (?:i|you|we|one))? (?:best |even |actually )?"
    rf"(?!(?:{_IN_A_FIGHT})\b)[a-z]+(?: (?:up|down|past|through|to|off|out|out of|rid of|into|over|with|at|on|against))? "
    r"|\bwhere(?:'?s| is| are| do i (?:find|get|buy|go for)| can i (?:find|get|buy)| to (?:find|get|buy)) "
    r"|\bhow does (?=.* work)"
    r"|\b(?:tips?|tricks?|strategy|strategies|advice|help|guide|build|loadout|weapons?|counter)(?: (?:for|on|against|with|to|vs))+ "
    r"|\b(?:stuck|lost) (?:at|on|in|with|against) "
    r"|\b(?:beat|beating|defeat|defeating|kill|killing|fight|fighting|against|versus|vs|unlock|craft|catch"
    r"|get past|deal with|dealing with) "
)
_NAME_FIRST = re.compile(r"^(.+?) (?:boss fight|boss|fight|strategy|tips?|guide|location)$")  # and nothing after it
# The name stops here: what follows is about it, or another part of the sentence.
_ENDS_A_NAME = frozenset(
    "without after before when while if so because unless until but though which who against with from into using than "
    "versus vs and or in at on for to as during is are does do work can keeps keep i you or by".split()
)
_POINTS_AT_SOMETHING = frozenset(
    "he him his she her hers it its it's he's she's they them their theirs that this those these one ones same both".split()
)
_POINTS_BACK = _POINTS_AT_SOMETHING | set(
    "other others another again also else more next now then instead still there here back".split()
)
_NOT_A_NAME = frozenset(
    "a an the of some any all every my your me us him to do i you we what which how why best good better easiest first second "
    "third fourth last final new old early late fast quickly easily quick easy hard "
    "boss bosses fight fights battle enemy enemies phase phases part parts attack attacks move moves pattern patterns hit hits "
    "damage health heal healing step steps level levels stage area areas room rooms place way ways thing things stuff game "
    "tips tip strategy help guide advice time end start beginning beat dodge avoid win survive point projectiles projectile "
    "door gate key puzzle weapon weapons build item items spell spells charm charms money armor stamina people players "
    # how many, and how a tired player asks
    "two three four five six seven eight nine ten fifth half few many much less lot bit bunch other such "
    "please pls plz thx thanks need needs want ideas idea too very really just only not dont don't cant can't no yes ok okay "
    "bro man dude lol still dying died dead die dies killed kills losing lost stuck tried trying works working going gets getting "
    "got keep bad worse decent any anything something nothing everything someone up down out inside outside away far close go get "
    "big huge small little main whole entire low high top bottom middle left right side entrance exit ending "
    "beginner beginners noob noobs timing window opening range speed gear loadout stats "
    "slam charge jump jumps spin swing swings combo grab throw laser beam slash dash adds minions moveset npc".split()
)


def _words(text: str) -> list[str]:
    return re.findall(_WORD, str(text or "").replace("’", "'"))


def _without_the_game(text: str, game_name: str) -> str:
    """A question about a game says its name, which is not the thing asked about: "DOOM Eternal" is not Doom Hunter."""
    return re.sub(rf"(?<!\w){re.escape(game_name)}(?!\w)", " ", text, flags=re.IGNORECASE) if game_name else text


def named_words(question: str, game_name: str = "") -> set[str]:
    """The words (lower case) of the thing ``question`` names, empty when it names none or points back."""
    text = re.sub(r"\b(?:in|on|for) (?:this|that|the) game\b", " ", str(question or ""), flags=re.IGNORECASE)
    text = _without_the_game(text, game_name)
    low = " ".join(_words(text)).lower()
    if low and low.split()[-1] in _POINTS_AT_SOMETHING:  # "the armour for that": the name is over, the question still points back
        return set()
    first = _NAME_FIRST.match(low)
    if first and _POINTS_BACK.intersection(first.group(1).split()):  # "this boss", "more tips"
        return set()
    named: set[str] = set()
    for found in _BEFORE_A_NAME.finditer(low):
        name: list[str] = []
        for word in low[found.end():].split()[:5]:
            if word in _POINTS_BACK:
                return set()
            if word in _ENDS_A_NAME:
                break
            name.append(word)
        named.update(name)
        if _POINTS_BACK & set(low[: found.start()].split()):
            return set()
    if first and len(first.group(1).split()) <= 4 and not _ENDS_A_NAME.intersection(first.group(1).split()):
        named.update(first.group(1).split())
    capital = re.search(rf"(?<=[a-z,] )([A-Z]{_WORD}(?: (?:of |the |of the )?[A-Z]{_WORD})*)", " ".join(text.split()))
    if capital and re.search(r"\b(?:the|how|what|do|is|where|for|to|any|about|can)\b", low):
        if _POINTS_BACK & set(low[: low.find(capital.group(1).lower())].split()):
            return set()
        named.update(_words(capital.group(1).lower()))
    return {word for word in named if word not in _NOT_A_NAME and len(word) > 2 and not word.isdigit()}


def about_something_else(
    new_question: str, named: set[str], earlier_question: str, earlier_answer: str, game_name: str = ""
) -> bool:
    """True when ``new_question``, which names ``named``, has nothing to do with this earlier exchange."""
    if not named:
        return False
    if named & {word.lower() for word in _words(f"{earlier_question} {earlier_answer}")}:
        return False
    return not named_words(earlier_question, game_name) & {word.lower() for word in _words(_without_the_game(new_question, game_name))}
