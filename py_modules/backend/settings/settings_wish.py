"""Title: Was that line a wish about one of bonsAI's settings? The question to the AI, and reading its reply

Purpose: The words of one short question to the small AI, and the strict reading of what it says back: nothing, a
change (which setting, to what) or "where is it" (which setting).
Used for: settings_wish_look.py, which asks before a typed question is answered. The screen checks what is named against its own
list of settings (settingsWishOffer.ts) before anything is shown.
Solves: A list of words understood 5 of 60 requests in everyday words; this question understood 43 of 60 on the
Deck's model (plan 118). It also took 29 of 120 trick sentences about a game for a wish, so what it says is only
ever an offer and never a change.
Does not: Send anything, change anything, or decide what may be offered. The line a person typed goes in as the
last turn and nowhere else.
How it works: The instruction with the settings listed in a fixed order, eighteen worked examples, then the typed
line with the game's name. `read_wish()` takes the reply's first line and accepts only a setting and a value out of
the fixed table; a language is handed on as written, for the screen to look up.
Gotchas: Every letter of the question is the measured one. Changing any of it means measuring again; a test pins it.
The names in it are the model's names for the settings ("Use the game notes"), not all of them the screen's.
"""
from __future__ import annotations

from typing import Optional

_ON_OFF = ("On", "Off")

# The model's name of a setting, the screen's id for it, the values it may name (None: any language), and the line that
# tells the model about it. The order is the measured one.
_SETTINGS = (
    ("Text size", "textSize", ("Tiny", "Small", "Normal", "Large"),
     "Text size = Tiny | Small | Normal | Large  (size of the letters this helper app writes in. Normal = how it came)"),
    ("Suggestion chips", "suggestionChips", ("Off", "One", "Two"),
     "Suggestion chips = Off | One | Two  (the ready-made example questions the app offers as buttons near the typing box)"),
    ("Remember what I typed", "rememberTyped", _ON_OFF,
     "Remember what I typed = On | Off  (whether unsent words stay in the app's typing box after it is closed)"),
    ("Hide spoilers until I tap", "hideSpoilers", _ON_OFF,
     "Hide spoilers until I tap = On | Off  (story secrets in the app's answers are blacked out until tapped. Off = show everything)"),
    ("How much to hide", "spoilerTier", ("Hide more", "Default", "Hide less"),
     "How much to hide = Hide more | Default | Hide less  (how much of an answer gets blacked out)"),
    ("Answer as a character", "character", _ON_OFF,
     "Answer as a character = On | Off  (the app's answers role-play someone from the game. Off = plain)"),
    ("Accent intensity", "accentIntensity", ("Light", "Default", "Strong", "Wild"),
     "Accent intensity = Light | Default | Strong | Wild  (how heavy that role-play accent is. Wild = the most)"),
    ("Picture quality of screenshots", "pictureQuality", ("Save memory", "Balanced", "Best detail"),
     "Picture quality of screenshots = Save memory | Balanced | Best detail  (how sharp the pictures are that the app reads)"),
    ("Offer to ask about new screenshots", "screenshotNotice", _ON_OFF,
     "Offer to ask about new screenshots = On | Off  (the app's popup after the player takes a screenshot)"),
    ("Answer language", "answerLanguage", None,
     "Answer language = Same as Steam | Always English | German | French | other language  (language the app answers in)"),
    ("Quick or Auto answers", "answerControl", ("Quick", "Auto"),
     "Quick or Auto answers = Quick | Auto  (Quick = fast short replies every time. Auto = the app decides how long to think)"),
    ("Use the game notes", "knowledgeBase", _ON_OFF,
     "Use the game notes = On | Off  (the app reads its own stored library of game facts before it answers)"),
)

SETTING_IDS = tuple(sid for _name, sid, _values, _line in _SETTINGS)

_INSTRUCTION = """You sort lines a player types while in a game. Reply GAME for anything about the game. That is nearly every line.

The only other lines are orders or questions about the helper app you are part of. The app has only these settings:
{SETTINGS}

Reply with one line only:
GAME
SETTING = VALUE    (the player wants an app setting changed)
WHERE = SETTING    (the player asks where an app setting is)

GAME covers the game's people and their voices, its sounds, subtitles, menus, options, items, clothes, maps, saves, camera, difficulty, and every how-do-i about playing. It is GAME even when it uses words like small, hide, voice, language, quick, save or remember. When unsure: GAME."""

_TYPED = "Game being played: {game}\nTyped: {text}"

# The worked examples: the game, the typed line, the reply.
_EXAMPLES = (
    ("Stardew Valley", "where do i turn on subtitles", "GAME"),
    ("Stardew Valley", "your font is hard on my eyes, go up a lot", "Text size = Large"),
    ("Elden Ring", "how do i make my armour look smaller", "GAME"),
    ("Elden Ring", "lose the sample questions please", "Suggestion chips = Off"),
    ("Celeste", "can i turn her dialogue beeps off", "GAME"),
    ("Celeste", "write to me in spanish from today", "Answer language = Spanish"),
    ("Skyrim", "make the guards shut up", "GAME"),
    ("Skyrim", "stop pretending to be a pirate at me", "Answer as a character = Off"),
    ("Forza Horizon 5", "radio is too loud, knock it down", "GAME"),
    ("Forza Horizon 5", "which menu has your font size", "WHERE = Text size"),
    ("Minecraft", "hide the hand and the hotbar", "GAME"),
    ("Minecraft", "quit covering up what you write, show me all of it", "Hide spoilers until I tap = Off"),
    ("Terraria", "set the world to small", "GAME"),
    ("Terraria", "i want you to be fast every single time", "Quick or Auto answers = Quick"),
    ("Celeste", "whats a quick way past the wind part", "GAME"),
    ("Hades II", "where do i tell you to stop doing the accent", "WHERE = Answer as a character"),
    ("The Witcher 3", "does geralt remember what i told him earlier", "GAME"),
    ("The Witcher 3", "where can i change how sharply you see my screen grabs", "WHERE = Picture quality of screenshots"),
)

_MAX_LANGUAGE_CHARS = 30


def wish_messages(question: str, game: str) -> list[dict]:
    """The messages for /api/chat. In: the typed line and the running game's name ("" for none)."""
    listed = "\n".join(line for _name, _sid, _values, line in _SETTINGS)
    messages = [{"role": "system", "content": _INSTRUCTION.replace("{SETTINGS}", listed)}]
    for example_game, typed, reply in _EXAMPLES:
        messages.append({"role": "user", "content": _TYPED.format(game=example_game, text=typed)})
        messages.append({"role": "assistant", "content": reply})
    messages.append({"role": "user", "content": _TYPED.format(game=game or "none", text=question)})
    return messages


def _plain(text: str) -> str:
    """The reply's line as it is compared: no stars, quotes or doubled spaces, small letters."""
    for mark in ("*", "`", '"'):
        text = text.replace(mark, " ")
    return " ".join(text.lower().split()).strip(" .")


def read_wish(reply: str) -> Optional[dict]:
    """What the reply names, or None. In: the model's text. Out: {"kind": "change", "setting": id, "value": words} or
    {"kind": "where", "setting": id}. A setting or a value outside the table is nothing."""
    lines = [line for line in str(reply or "").splitlines() if line.strip()]
    said = _plain(lines[0]) if lines else ""
    where = said.startswith("where")
    if where:
        said = said[5:].lstrip(" =:-")
    elif said.startswith("setting ="):
        said = said[9:].strip()
    said = said.replace("use the knowledge base", "use the game notes")
    for name, sid, values, _line in _SETTINGS:
        if not said.startswith(name.lower()):
            continue
        if where:
            return {"kind": "where", "setting": sid}
        rest = said[len(name) :].lstrip(" =:-").strip(" .")
        if values is None:
            value = rest if 0 < len(rest) <= _MAX_LANGUAGE_CHARS else None
        else:
            value = next((v for v in sorted(values, key=len, reverse=True) if rest.startswith(v.lower())), None)
        return {"kind": "change", "setting": sid, "value": value} if value else None
    return None
