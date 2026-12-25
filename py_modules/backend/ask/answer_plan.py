"""Title: One decision about an answer, made when the question arrives

Purpose: The person picks one of two words: Auto or Quick. This file turns that word, and
what kind of question it is, into everything the rest of the question needs to know: which mode it
runs in, how long the answer is, whether the AI thinks first, whether a boss gets its steps at once,
and whether this is a short first answer that a longer part may follow.
Used for: `auto_mode_join.resolve_answer_plan()` makes the plan at the start of a background
question. `game_ai_request.py`, `ollama_ask_service.py` and the prompt builder are handed it.
Solves: The mode, the style and the thinking setting were three choices read in three places, two of
them long after the question had started. Now they are decided together, once.
Does not: Read the question (Auto's rules in `auto_mode_rules.py` do), or change anything for a
screen that sends no `answer_control`: then there is no plan and the old settings are read as before.

How it works:

    what the screen sent (Auto, Quick) + the kind of question
       |
       v
    one row of _TABLE                      -> mode, length, thinking, steps
       |
       +-- a tune_* setting that is not "auto" replaces its own column
       +-- no yes to the thinking notice?  -> no thinking, whatever the setting says
       |
       v
    AnswerPlan, handed from step to step as `answer_plan`, and put in the background state

The three kinds: "steps" is a boss, a place, a choice or being stuck. "trouble" is a crash, a log, or a
request for every detail: all three need the full answer at once. "plain" is everything else.
The table itself never asks for thinking: only the Developer tab's Thinking row (`tune_thinking`) does.
The length "glance" is two or three sentences. It is not one of the saved styles. Only Quick asks for it:
Auto answers an ordinary question as long as ever, because the two-sentence answer lost warnings about
lost files when it was tried. So `short_first` is never true today; it is kept for a long part that
follows a short first answer.
`saved_answer_plan()` cleans a plan read back from a chat file: every value must be a known one.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, fields
from typing import Any, Collection, Mapping, Optional

from backend.settings.settings_service import sanitize_reply_verbosity

ANSWER_CONTROLS = ("auto", "quick")
KINDS = ("plain", "steps", "trouble")
GLANCE = "glance"

# What a tune_* setting may hold. "auto" leaves the table's own value alone.
TUNE_MODES = ("auto", "speed", "strategy", "expert")
TUNE_LENGTHS = ("auto", "terse", "balanced", "detailed")
TUNE_THINKING = ("auto", "off", "low", "medium", "high")

# The mode each kind of question is answered in, and the kind an answer of that mode most likely had
# (for a follow-up to an answer whose kind nobody kept).
MODE_OF_KIND = {"plain": "speed", "steps": "strategy", "trouble": "expert"}
KIND_OF_MODE = {mode: kind for kind, mode in MODE_OF_KIND.items()}

# Auto's reason for its pick, as a kind. "carry" is missing on purpose: it has the last question's kind.
KIND_OF_REASON = {
    "quick": "plain",
    "detail": "trouble",  # "every step, the exact numbers": three sentences would not do
    "trouble": "trouble",
    "followup": "steps",
    "boss": "steps",
    "stuck": "steps",
    "choice": "steps",
    "place": "steps",
    "plan": "steps",
}

# (control, kind): mode, length, steps
_TABLE: dict[tuple[str, str], tuple[str, str, bool]] = {
    ("auto", "plain"): ("speed", "balanced", False),
    ("auto", "steps"): ("strategy", "balanced", True),
    ("auto", "trouble"): ("expert", "balanced", False),
    ("quick", "plain"): ("speed", GLANCE, False),
    ("quick", "steps"): ("strategy", GLANCE, False),
    ("quick", "trouble"): ("expert", GLANCE, False),
}

@dataclass(frozen=True)
class AnswerPlan:
    """How one question is answered. Nothing later reads the style or thinking setting again."""

    control: str  # auto, quick: what the person picked
    mode: str  # speed, strategy, expert: the way of answering
    length: str  # glance, terse, balanced, detailed
    thinking: str  # off, low, medium, high
    steps: bool  # a named boss or place gets its list of steps in this answer
    short_first: bool  # a short answer that a longer part may follow by itself
    kind: str  # plain, steps, trouble
    this_once: bool = False  # Auto or Quick was picked for this question alone, not the person's saved choice
    small_talk: bool = False  # a thank-you, a greeting, the time of day: there is no more to tell

    def as_dict(self) -> dict[str, Any]:
        return asdict(self)


def _tuned(settings: Mapping[str, Any], name: str, allowed: Collection[str], otherwise: str) -> str:
    """The saved tune value when it is a real choice, else what the table says."""
    value = settings.get(name)
    return value if isinstance(value, str) and value in allowed and value != "auto" else otherwise


def decide_answer_plan(
    control: str, kind: str, *, thinking_ok: bool, settings: Mapping[str, Any],
    this_once: bool = False, small_talk: bool = False,
) -> AnswerPlan:
    """The plan for one question. `thinking_ok`: the person once said yes to the thinking notice."""
    mode, length, steps = _TABLE[control, kind]
    mode = _tuned(settings, "tune_mode", TUNE_MODES, mode)
    length = _tuned(settings, "tune_length", TUNE_LENGTHS, length)
    thinking = _tuned(settings, "tune_thinking", TUNE_THINKING, "off")
    return AnswerPlan(
        control=control,
        mode=mode,
        length=length,
        # Thinking is not checked for spoilers, so nobody gets it before the notice that says so.
        thinking=thinking if thinking_ok else "off",
        steps=steps and mode == "strategy",
        short_first=control == "auto" and kind == "plain" and length == GLANCE,
        kind=kind,
        this_once=this_once,
        small_talk=small_talk,
    )


def saved_answer_plan(raw: Any) -> Optional[dict[str, Any]]:
    """A plan as a saved answer keeps it, or None when any of its values is not a known one."""
    known = {
        "control": ANSWER_CONTROLS,
        "mode": tuple(KIND_OF_MODE),
        "length": (GLANCE, *TUNE_LENGTHS[1:]),
        "thinking": TUNE_THINKING[1:],
        "kind": KINDS,
        "steps": (True, False),
        "short_first": (True, False),
    }
    if not isinstance(raw, dict):
        return None
    for name, allowed in known.items():
        value = raw.get(name)
        if type(value) is not type(allowed[0]) or value not in allowed:
            return None
    # A mark that is not there, or is anything but True, is off: a plan saved before there were marks stays good.
    return {f.name: raw[f.name] if f.name in known else raw.get(f.name) is True for f in fields(AnswerPlan)}


def length_and_thinking(plan: Optional[AnswerPlan], settings: Mapping[str, Any]) -> tuple[str, str]:
    """How long the answer is and how hard the AI thinks: from the plan, else from the old settings."""
    if plan is not None:
        return plan.length, plan.thinking
    return sanitize_reply_verbosity(settings.get("reply_verbosity")), str(settings.get("ask_think_effort") or "off")
