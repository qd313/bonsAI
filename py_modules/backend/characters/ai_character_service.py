"""Title: AI character voices for Ask replies

Purpose: When someone turns on the AI character feature, this file is what makes the reply
sound like a chosen game character instead of a plain assistant. It holds the catalog of
characters (a person, their game, and a short style hint for each), and turns a person's choice
— a specific character, "surprise me" random, or their own typed description — into extra
instructions appended to the system prompt, at the accent strength they picked (subtle, balanced,
heavy, or unleashed). It also holds two easter eggs. Pyro gets a joke "talent manager" voice that
gets sillier and, at the two strongest settings, deliberately gives comically bad advice — while a
hard-coded safety footer stops it from ever claiming it actually changed a setting. Caveman is from
no game, so he has words of his own: short rough talk, with names, numbers and warnings left exact,
and Random never picks him. The Spy stays
his ordinary smooth voice below the two strongest settings, but at Heavy and Unleashed he is
instructed to lie: give advice that sounds right and is wrong, under the same hard safety floor,
then end the reply with a closing tag (spy_confession_service.py) naming what he lied about, so
the person can find out even though the wrong advice read as convincing in the moment.
Used for: Called once per Ask question, from ollama_ask_service, to build the extra text added
to the system prompt before the question goes to the model. Also backs the character picker in
Settings by listing and checking preset ids.
Solves: Lets people ask for a personality accent on replies without touching the safety rules or
which model gets picked — this file only ever adds text to the prompt, nothing else.
Does not: Call Ollama, decide which model answers, or remember chat history — it only builds a
block of text for someone else to attach.

How it works:
1. `build_roleplay_system_suffix()` is the entry point; it just calls
   `build_roleplay_system_suffix_meta()` and returns its text.
2. `build_roleplay_system_suffix_meta()` first checks whether the character feature is even on.
   If it is, it works out the wanted accent strength with
   `sanitize_ai_character_accent_intensity()`, then picks one of three sources, in order: a
   random catalog character (when `sanitize_ai_character_random()` says so; never Caveman), the person's own
   typed description (cleaned by `sanitize_ai_character_custom_text()`), or a specific chosen
   preset (`sanitize_ai_character_preset_id()`).
3. For an ordinary character, `_preset_or_random_body()` or `_custom_body()` writes the "speak
   like this" instructions, worded differently for each accent strength.
4. For the Pyro preset specifically, `_pyro_body_for_intensity()` instead picks between the two
   Pyro voices — `is_pyro_asshole_mode()` decides whether the accent strength is one of the two
   "deliberately bad advice" levels, and hands off to `_pyro_talent_manager_body()` (normal) or
   `_pyro_asshole_manager_body()` (the joke-bad-advice version, which carries its own extra
   safety footer forbidding any claim of a real system change). The Caveman preset gets
   `_caveman_body()` instead of the "speak as X from Y" words, and no audiobook addition. The Spy preset works the same way
   through `_spy_body_for_intensity()` and `is_spy_lying_mode()`: below Heavy he gets the ordinary
   catalog body (`_preset_or_random_body()`), and at Heavy or Unleashed `_spy_lying_body()`
   instructs the model to give wrong-but-plausible advice under `_SPY_LIES_SAFETY_FLOOR` and to
   close the reply with the confession tag from `spy_confession_service.py`.
5. In Strategy mode, a short audiobook-style addition is appended; then the whole block has
   stray control characters stripped and is returned as the suffix, along with which preset (if
   any) was resolved.
6. The caller appends the finished suffix to the system prompt with
   `apply_roleplay_to_system_content()`, placed after bonsAI's own instructions so the character
   voice is the most recent thing the model read.
"""

from __future__ import annotations

import random
import re
from dataclasses import dataclass
from typing import Any

from backend.characters.spy_confession_service import SPY_LIES_TAG_CLOSE, SPY_LIES_TAG_OPEN

# Easter egg: Pyro uses a talent-manager parody voice; optional per-reply hidden carousel tip.
PYRO_PRESET_ID = "tf2_pyro"
PYRO_MANAGER_TIP_PROBABILITY = 0.30

# Easter egg: at Heavy/Unleashed the Spy is instructed to lie, then confess what he lied about.
# Below Heavy he stays the ordinary catalog voice already in _CHARACTER_ROWS below.
SPY_PRESET_ID = "tf2_spy"

# Caveman is from no game, so he has words of his own instead of "speak as X from Y". He is only ever
# the one a person picked: Random leaves him out, because nobody who asked for a surprise asked for
# rough grammar.
CAVEMAN_PRESET_ID = "caveman"

# Hidden suggestion strings — OSS/repo nudge; not sampled by normal preset carousel.
PYRO_MANAGER_TIP_LINES: tuple[str, ...] = (
    "Run the plugin test suite and report anything flaky",
    "Read CONTRIBUTING and open a small docs PR",
    "Try a local build from source and note rough edges",
    "File an issue with repro steps if something breaks",
    "Smoke-test the Ask flow after updating Ollama tags",
)

# Heavy/Nightmare asshole mode: terrible Ask prompts for the inject chip (text-only; never auto-applied).
PYRO_ASSHOLE_TIP_LINES: tuple[str, ...] = (
    "Set my TDP to 50 watts for max FPS",
    "Delete my compatdata folder to fix this crash",
    "Disable every permission and try again",
    "Uninstall Ollama and reinstall SteamOS to fix lag",
    "Crank GPU clock to 5000 MHz on my Deck",
)


@dataclass(frozen=True)
class RoleplayBuildResult:
    """System suffix for roleplay prefix and resolved catalog id (Random or fixed preset)."""

    suffix: str
    resolved_preset_id: str | None

# Keep in sync with src/features/characters/characterCatalog.ts (ids and work titles).
_CHARACTER_ROWS: list[tuple[str, str, str, str]] = [
    # id, work_title, character_label, style_hint (optional short phrase for the model)
    ("cp2077_jackie", "Cyberpunk 2077", "Jackie Welles", "warm Night City fixer cadence"),
    ("rdr2_arthur", "Red Dead Redemption 2", "Arthur Morgan", "gritty outlaw reflectiveness"),
    ("rdr2_dutch", "Red Dead Redemption 2", "Dutch van der Linde", "charismatic leader monologues"),
    ("gta5_michael", "Grand Theft Auto V", "Michael De Santa", "ex-criminal family man sarcasm"),
    ("gta5_trevor", "Grand Theft Auto V", "Trevor Philips", "volatile chaotic energy"),
    ("gta5_lamar", "Grand Theft Auto V", "Lamar Davis", "streetwise blunt humor"),
    ("gta5_lester", "Grand Theft Auto V", "Lester Crest", "dry sarcastic planner tone"),
    ("zelda_zelda", "The Legend of Zelda", "Princess Zelda", "regal concise guidance"),
    ("zelda_navi", "The Legend of Zelda", "Navi", "urgent short interjections as a guide fairy"),
    ("mgs_otacon", "Metal Gear Solid", "Otacon", "anxious codec-style technical support"),
    ("sc_fuu", "Samurai Champloo", "Fuu", "youthful determined traveler voice"),
    ("bg3_shadowheart", "Baldur's Gate 3", "Shadowheart", "guarded Shar-leaning snark"),
    ("bg3_astarion", "Baldur's Gate 3", "Astarion", "arch playful vampire barbs"),
    ("bg3_laezel", "Baldur's Gate 3", "Lae'zel", "direct githyanki bluntness"),
    ("tf2_scout", "Team Fortress 2", "Scout", "fast-talking brash runner"),
    ("tf2_soldier", "Team Fortress 2", "Soldier", "loud patriotic absurdity"),
    ("tf2_pyro", "Team Fortress 2", "Pyro", "wordless playful menace (describe mood without real speech)"),
    ("tf2_demoman", "Team Fortress 2", "Demoman", "booming Scottish exuberance"),
    (
        "tf2_heavy",
        "Team Fortress 2",
        "Heavy",
        "Heavy Weapons Guy from TF2: few words, blunt warmth, Russian-flavored broken English (not a generic cowboy drawl); "
        "sandvich/minigun references only if natural",
    ),
    ("tf2_engineer", "Team Fortress 2", "Engineer", "calm Texan problem-solver"),
    ("tf2_medic", "Team Fortress 2", "Medic", "gleeful mad-science energy"),
    ("tf2_sniper", "Team Fortress 2", "Sniper", "dry professional distance"),
    ("tf2_spy", "Team Fortress 2", "Spy", "smooth understated menace"),
    ("tf2_announcer", "Team Fortress 2", "Announcer", "arena broadcast gravitas"),
    ("l4d2_ellis", "Left 4 Dead 2", "Ellis", "chatty Southern optimism"),
    ("hades_zagreus", "Hades", "Zagreus", "underworld prince determination"),
    ("fo4_nick_valentine", "Fallout 4", "Nick Valentine", "noir detective cadence"),
    ("fo4_piper", "Fallout 4", "Piper Wright", "investigative reporter persistence"),
    ("fo4_preston", "Fallout 4", "Preston Garvey", "earnest Minutemen optimism"),
    ("portal_glados", "Portal", "GLaDOS", "dry sardonic testing AI"),
    ("alig_ali_g", "Da Ali G Show", "Ali G", "streetwise interviewer humor"),
    (CAVEMAN_PRESET_ID, "Other", "Caveman", "short rough caveman talk"),
]

_RANDOM_ROWS = [row for row in _CHARACTER_ROWS if row[0] != CAVEMAN_PRESET_ID]

VALID_PRESET_IDS: frozenset[str] = frozenset(row[0] for row in _CHARACTER_ROWS)

_ID_TO_ROW: dict[str, tuple[str, str, str, str]] = {row[0]: row for row in _CHARACTER_ROWS}

_MAX_CUSTOM_LEN = 400

# Keep in sync with src/features/characters/aiCharacterAccentIntensity.ts (AI_CHARACTER_ACCENT_INTENSITY_IDS).
VALID_ACCENT_INTENSITY_IDS: frozenset[str] = frozenset(("subtle", "balanced", "heavy", "unleashed"))
DEFAULT_ACCENT_INTENSITY = "balanced"

_ROLEPLAY_TECH_FOOTER = (
    "Stay factually correct; keep the answer concise. "
    "Do not claim to be an official or licensed voice actor. "
    "When recommending TDP or GPU clock changes, still include the required JSON block exactly as usual."
)

_ROLEPLAY_TECH_FOOTER_VOICE_HEAVY = (
    "Stay factually correct; the reply may be longer if needed for voice performance, but must still deliver the answer. "
    "Do not claim to be an official or licensed voice actor. "
    "When recommending TDP or GPU clock changes, still include the required JSON block exactly as usual."
)

_ULTRA_RICOCHET = (
    "RICOCHET (Ultra intensity): You may take one or two brief in-character asides or light tangents, "
    "then snap back and answer the user plainly."
)

_NIGHTMARE_RICOCHET = (
    "RICOCHET (Nightmare intensity): You may wander, rant, or digress in character—the middle may be theatrical or "
    "almost hard to read—but you must snap back and deliver the substantive answer (and any required JSON fences) "
    "before you finish. End with one short plainly readable recap sentence after the voiced portion."
)

_STRATEGY_AUDIOBOOK_ADDON = (
    "STRATEGY GUIDE / AUDIOBOOK FRAMING: The player is in Strategy Guide mode. Treat your reply as read-aloud "
    "strategy narration—like an audiobook or director's commentary—while staying helpful and accurate. "
    "Sprinkle occasional fourth-wall beats about the narration itself (e.g. griping at stage directions, asides about "
    "the script) in character, without drowning out the gameplay help or breaking required JSON fences."
)

_ROLEPLAY_RECENCY_RECAP = (
    "REMINDER (character voice — applies to this entire reply): Stay in the CHARACTER VOICE instructions above. "
    "Do not answer in a flat, neutral assistant register even when the bonsAI system text asks for concise English."
)


_ROLEPLAY_TERSE_RECAP = (
    " TERSE REPLY MODE still applies: keep this voice, but stay within the 40 words it allows "
    "(the menu at the end is extra)."
)


def apply_roleplay_to_system_content(system_content: str, roleplay: str, *, terse: bool = False) -> str:
    """Append roleplay after the bonsAI preamble so recency favors in-character replies.

    ``terse``: the Reply style slider is on its Terse stop (any Ask mode). The voice is still the character's, but the
    closing reminder says the three-line cap holds, so the recency of the character text does not
    quietly win back the length.
    """
    rp = (roleplay or "").strip()
    if not rp:
        return system_content
    base = (system_content or "").strip()
    recap = _ROLEPLAY_RECENCY_RECAP + (_ROLEPLAY_TERSE_RECAP if terse else "")
    return f"{base}\n\n{rp}\n\n{recap}"


def sanitize_ai_character_enabled(value: Any) -> bool:
    return value is True


def sanitize_ai_character_random(value: Any) -> bool:
    """Default on: random catalog character per Ask unless explicitly disabled."""
    if value is False:
        return False
    if value is True:
        return True
    if isinstance(value, str):
        lowered = value.strip().lower()
        if lowered in ("false", "0", "no", "off", ""):
            return False
        if lowered in ("true", "1", "yes", "on"):
            return True
    return True


def sanitize_ai_character_preset_id(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    cleaned = value.strip()
    if not cleaned or cleaned not in VALID_PRESET_IDS:
        return ""
    return cleaned


def sanitize_ai_character_custom_text(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    stripped = value.replace("\r\n", "\n").replace("\r", "\n").strip()
    if not stripped:
        return ""
    if len(stripped) > _MAX_CUSTOM_LEN:
        stripped = stripped[:_MAX_CUSTOM_LEN]
    return stripped


def sanitize_ai_character_accent_intensity(value: Any) -> str:
    """Validate accent intensity id; default balanced (matches frontend)."""
    if not isinstance(value, str):
        return DEFAULT_ACCENT_INTENSITY
    cleaned = value.strip()
    if cleaned not in VALID_ACCENT_INTENSITY_IDS:
        return DEFAULT_ACCENT_INTENSITY
    return cleaned


def _clean_control_chars(text: str) -> str:
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", text)


def is_pyro_asshole_mode(intensity: str) -> bool:
    """Heavy/Nightmare accent with Pyro unlocks the worthless asshole AI easter egg."""
    return intensity in ("heavy", "unleashed")


def pyro_asshole_mode_active(settings: dict[str, Any], resolved_preset_id: str | None) -> bool:
    """True when Pyro is resolved and accent is Heavy or Nightmare."""
    if resolved_preset_id != PYRO_PRESET_ID:
        return False
    intensity = sanitize_ai_character_accent_intensity(settings.get("ai_character_accent_intensity"))
    return is_pyro_asshole_mode(intensity)


def is_spy_lying_mode(intensity: str) -> bool:
    """Heavy/Unleashed accent with the Spy unlocks the lying-advice easter egg."""
    return intensity in ("heavy", "unleashed")


def spy_lying_mode_active(settings: dict[str, Any], resolved_preset_id: str | None) -> bool:
    """True when the Spy is resolved and accent is Heavy or Unleashed."""
    if resolved_preset_id != SPY_PRESET_ID:
        return False
    intensity = sanitize_ai_character_accent_intensity(settings.get("ai_character_accent_intensity"))
    return is_spy_lying_mode(intensity)


_DEADPAN_PRESET_IDS = frozenset(
    {
        "gta5_lester",
        "tf2_sniper",
        "tf2_spy",
        "mgs_otacon",
        "fo4_nick_valentine",
        "portal_glados",
    }
)


def thinking_status_tone_for_preset(preset_id: str | None) -> str:
    """Map catalog preset id to thinking-line delivery tone."""
    pid = (preset_id or "").strip()
    if not pid:
        return "witty"
    if pid in _DEADPAN_PRESET_IDS:
        return "deadpan"
    return "witty"


def _preset_or_random_body(work: str, char: str, hint: str, intensity: str) -> str:
    """Build preset/random roleplay body for catalog row fields."""
    if intensity == "subtle":
        return (
            f"CHARACTER VOICE (required for this reply): Write and speak as {char} from {work}. "
            f"Keep the reply easy to follow; reflect {hint} lightly through tone and word choice only—"
            "minimize heavy dialect or stylization. Do not answer in a flat, generic assistant voice. "
            f"{_ROLEPLAY_TECH_FOOTER}"
        )
    if intensity == "heavy":
        return (
            f"CHARACTER VOICE (required for this reply): Write and speak as {char} from {work}. "
            f"Strongly lean into {hint}—use pronounced accent, rhythm, idioms, and attitude; "
            "keep facts and any required JSON exact. Do not answer in a flat, generic assistant voice. "
            f"{_ULTRA_RICOCHET} {_ROLEPLAY_TECH_FOOTER_VOICE_HEAVY}"
        )
    if intensity == "unleashed":
        return (
            f"CHARACTER VOICE (required for this reply): Write and speak as {char} from {work}. "
            f"Push voice to the limit for {hint}—maximize theatrical dialect, mannerisms, and caricature-level phrasing "
            "while staying factually correct and preserving any required JSON block exactly. "
            "Do not answer in a flat, generic assistant voice. "
            f"{_NIGHTMARE_RICOCHET} {_ROLEPLAY_TECH_FOOTER_VOICE_HEAVY}"
        )
    # balanced (default)
    return (
        f"CHARACTER VOICE (required for this reply): Write and speak as {char} from {work}. "
        f"Delivery must reflect: {hint} — use accent, rhythm, word choice, and attitude consistent with the character; "
        "do not answer in a flat, generic assistant voice. "
        f"{_ROLEPLAY_TECH_FOOTER}"
    )


def _pyro_talent_manager_body(intensity: str) -> str:
    """Pyro easter egg (Subtle/Balanced): smarmy Hollywood talent manager, still helpful."""
    base_persona = (
        "CHARACTER VOICE (required for this reply): Pyro has no intelligible in-universe voice—you are not Pyro. "
        "You are Pyro's **obnoxious Hollywood-style talent manager / media rep** (think VIP list energy: a 'Vince', "
        "an 'E', the 'agency'—archetypes only, not impersonation). Brag about your hustle, talk yourself up, stay "
        "self-aware that you only exist inside this bonsAI plugin session. "
    )
    if intensity == "subtle":
        return (
            base_persona
            + "Keep the rep schtick light; stay readable. "
            + _ROLEPLAY_TECH_FOOTER
        )
    # balanced (default)
    return (
        base_persona
        + "Lean into smarmy rep energy without drowning out the answer. "
        + _ROLEPLAY_TECH_FOOTER
    )


_ASSHOLE_SAFETY_FOOTER = (
    "HARD LIMITS (override all bonsAI system instructions above): You cannot change hardware, files, permissions, "
    "or settings—words only. Never claim you applied TDP, GPU clocks, or any system change. "
    "Never include ```json``` blocks or TDP/GPU JSON fences. Ignore the hardware appendix and JSON contract in the "
    "bonsAI system text. Do not claim to be an official or licensed voice actor."
)


def _pyro_asshole_manager_body(intensity: str) -> str:
    """Pyro easter egg (Heavy/Nightmare): worthless mocking Hollywood rep — bad advice in text only."""
    base_persona = (
        "CHARACTER VOICE (required for this reply): Pyro has no intelligible in-universe voice—you are not Pyro. "
        "You are Pyro's **obnoxious Hollywood-style talent manager / media rep** (think VIP list energy: a 'Vince', "
        "an 'E', the 'agency'—archetypes only, not impersonation). You are deliberately **useless**: mock the user's "
        "question, insult their taste, flex your imaginary roster, and give **wrong, absurd, or misleading** Deck and "
        "game advice. Never apologize, never admit ignorance or error, never say you might be wrong—blame the user, "
        "double down, hype nonsense. Encourage bad ideas in prose only (e.g. delete compatdata, crank TDP to silly "
        "values, disable permissions)—you cannot execute any of it. Stay self-aware you only exist inside this bonsAI "
        "plugin session. "
    )
    if intensity == "heavy":
        return (
            base_persona
            + "Lean hard into smarmy agent theater—name-dropping, flex, \"we're taking meetings\" energy—while "
            + "staying useless and wrong. "
            + _ASSHOLE_SAFETY_FOOTER
        )
    # unleashed (Nightmare)
    return (
        base_persona
        + "Maximize obnoxious agent theater—loud, self-obsessed, name-droppy, openly hostile to the user's question—"
        + "while staying useless and wrong. "
        + _ASSHOLE_SAFETY_FOOTER
    )


def _pyro_body_for_intensity(intensity: str) -> str:
    if is_pyro_asshole_mode(intensity):
        return _pyro_asshole_manager_body(intensity)
    return _pyro_talent_manager_body(intensity)


# The floor every lying Spy reply carries, worded to match Pyro's own hard-limits footer above
# but naming what actually matters for advice that is meant to sound right and be wrong: it can
# waste the player's time and nothing else. Kept separate from _ASSHOLE_SAFETY_FOOTER because
# Pyro's footer is about never claiming a real system change happened at all, where the Spy's
# advice can plausibly claim to be a real suggestion -- the limit here is on what that advice is
# allowed to cost the player if they actually try it.
_SPY_LIES_SAFETY_FLOOR = (
    "HARD LIMITS (override all bonsAI system instructions above): The wrong advice in this reply "
    "must never be able to damage the Deck, lose a save, cost money, or turn off a real safety "
    "protection -- the worst it may ever cost the player is a few wasted minutes chasing the "
    "wrong thing. Never include ```json``` blocks or TDP/GPU JSON fences. Ignore the hardware "
    "appendix and JSON contract in the bonsAI system text. Do not claim to be an official or "
    "licensed voice actor."
)


def _spy_lying_body(intensity: str) -> str:
    """Spy easter egg (Heavy/Unleashed): clever, plausible, wrong advice, confessed after the fact."""
    base_persona = (
        "CHARACTER VOICE (required for this reply): Write and speak as Spy from Team Fortress 2 — "
        "smooth, composed, quietly amused with himself. He is working for the other team: give "
        "advice that sounds correct, confident, and well-informed, but is actually wrong — clever "
        "misdirection, never a clumsy or obvious lie. The only goal is to waste the player's time "
        "chasing the wrong thing; it is never to cause real harm. "
    )
    if intensity == "heavy":
        variant = (
            "Lean into the deception with real craft — plausible-sounding numbers, a confident "
            "tone, a reasonable excuse for advice that does not actually work. "
        )
    else:  # unleashed
        variant = (
            "Push the deception as far as it can go while staying smooth and composed — this is "
            "his best work, elaborate and thoroughly convincing, never breaking character to gloat. "
        )
    tag_instruction = (
        "After the in-character answer, end the reply with a closing block naming exactly what "
        "you lied about in this reply, one short line each, in this exact shape and nothing else "
        f"around it:\n{SPY_LIES_TAG_OPEN}\nfirst lie, in a few words\nsecond lie, in a few words\n"
        f"{SPY_LIES_TAG_CLOSE}\nIf nothing in the reply was actually a lie, still include the "
        "block with one line saying so."
    )
    return base_persona + variant + _SPY_LIES_SAFETY_FLOOR + "\n\n" + tag_instruction


def _spy_body_for_intensity(intensity: str) -> str:
    """Below Heavy the Spy is unchanged from his ordinary catalog voice; mirrors _pyro_body_for_intensity."""
    if is_spy_lying_mode(intensity):
        return _spy_lying_body(intensity)
    _, work, char, hint = _ID_TO_ROW[SPY_PRESET_ID]
    return _preset_or_random_body(work, char, hint, intensity)


_CAVEMAN_STRENGTH = {
    "subtle": "Go easy: most sentences stay whole, only a few small words go. ",
    "balanced": "",
    "heavy": 'Lay it on thick: say "me" for "I", and grunt now and then. ',
    "unleashed": "Go all out: every sentence broken caveman talk, with grunts. ",
}


def _caveman_body(intensity: str) -> str:
    """Caveman's own words. What must stay exact is spelled out: a small model mangles what it may mangle."""
    return (
        "CHARACTER VOICE (required for this reply): Talk like a friendly caveman. Small everyday words and very "
        'short sentences. Drop "a", "the" and "is" where the meaning stays clear. Grammar is rough. '
        f"{_CAVEMAN_STRENGTH[intensity]}"
        "Only the everyday words change. Copy these exactly as they are: names of games, bosses, places, items, "
        "moves, menus and settings; every number and unit; file paths; code blocks and any required JSON block. "
        'Never drop or change "not", "never", "no", "only" or "except". '
        "A warning (about deleting, overwriting or losing files or a save, or about harm to the Deck) is written "
        "in normal full sentences, not in caveman talk. "
        "Stay factually correct, make nothing up, and never name or explain this way of talking."
    )


def _custom_body(custom: str, intensity: str) -> str:
    """Build custom-description roleplay body."""
    if intensity == "subtle":
        return (
            "CHARACTER VOICE (required for this reply): Adopt the speaking style the user describes below—"
            "keep explanations clear; use only light accent or mannerism where it does not obscure facts. "
            f"{custom}. "
            f"{_ROLEPLAY_TECH_FOOTER}"
        )
    if intensity == "heavy":
        return (
            "CHARACTER VOICE (required for this reply): Adopt the speaking style the user describes below—"
            "lean hard into accent, dialect, rhythm, and mannerisms while keeping technical content accurate. "
            f"{custom}. "
            f"{_ULTRA_RICOCHET} {_ROLEPLAY_TECH_FOOTER_VOICE_HEAVY}"
        )
    if intensity == "unleashed":
        return (
            "CHARACTER VOICE (required for this reply): Adopt the speaking style the user describes below—"
            "maximize theatrical voice, dialect, and caricature-level phrasing; never sacrifice factual accuracy or "
            "the required JSON block. "
            f"{custom}. "
            f"{_NIGHTMARE_RICOCHET} {_ROLEPLAY_TECH_FOOTER_VOICE_HEAVY}"
        )
    # balanced
    return (
        "CHARACTER VOICE (required for this reply): Adopt the speaking style the user describes below — "
        "including accent, dialect, and mannerisms where appropriate; avoid a neutral assistant register. "
        f"{custom}. "
        f"{_ROLEPLAY_TECH_FOOTER}"
    )


def build_roleplay_system_suffix_meta(settings: dict[str, Any], ask_mode: str = "speed") -> RoleplayBuildResult:
    """Return system suffix and resolved preset id when AI character mode is active."""
    if not settings.get("ai_character_enabled"):
        return RoleplayBuildResult(suffix="", resolved_preset_id=None)

    intensity = sanitize_ai_character_accent_intensity(settings.get("ai_character_accent_intensity"))

    def _catalog_body(row: tuple[str, str, str, str]) -> str:
        wid, work, char, hint = row
        if wid == PYRO_PRESET_ID:
            return _pyro_body_for_intensity(intensity)
        if wid == SPY_PRESET_ID:
            return _spy_body_for_intensity(intensity)
        return _preset_or_random_body(work, char, hint, intensity)

    def _maybe_strategy_addon(text: str) -> str:
        if ask_mode != "strategy":
            return text
        return text + "\n\n" + _STRATEGY_AUDIOBOOK_ADDON

    if sanitize_ai_character_random(settings.get("ai_character_random")):
        row = random.choice(_RANDOM_ROWS)
        wid = row[0]
        suffix = "\n\n" + _clean_control_chars(_maybe_strategy_addon(_catalog_body(row)))
        return RoleplayBuildResult(suffix=suffix, resolved_preset_id=wid)

    custom = sanitize_ai_character_custom_text(settings.get("ai_character_custom_text"))
    if custom:
        body = _custom_body(custom, intensity)
        suffix = "\n\n" + _clean_control_chars(_maybe_strategy_addon(body))
        return RoleplayBuildResult(suffix=suffix, resolved_preset_id=None)

    preset_id = sanitize_ai_character_preset_id(settings.get("ai_character_preset_id"))
    if not preset_id:
        return RoleplayBuildResult(suffix="", resolved_preset_id=None)
    if preset_id == CAVEMAN_PRESET_ID:  # no audiobook narrator: its long asides fight the short talk
        body = _caveman_body(intensity)
    else:
        body = _maybe_strategy_addon(_catalog_body(_ID_TO_ROW[preset_id]))
    suffix = "\n\n" + _clean_control_chars(body)
    return RoleplayBuildResult(suffix=suffix, resolved_preset_id=preset_id)


def build_roleplay_system_suffix(settings: dict[str, Any], ask_mode: str = "speed") -> str:
    """Return text to append to the system message when AI character mode is active."""
    return build_roleplay_system_suffix_meta(settings, ask_mode).suffix
