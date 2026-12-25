"""Title: One decision about an answer, made when the question arrives

Purpose: The person picks one of three words: Auto, Quick or Deep. This file turns that word, and
what kind of question it is, into everything the rest of the question needs to know: which mode it
runs in, how long the answer is, whether the AI thinks first, whether a boss gets its steps at once,
and whether this is a short first answer that a longer part may follow.
Used for: `auto_mode_join.resolve_answer_plan()` makes the plan at the start of a background
question. `game_ai_request.py` and `ollama_ask_service.py` read it back while the question runs.
Solves: The mode, the style and the thinking setting were three choices read in three places, two of
them long after the question had started. Now they are decided together, once.
Does not: Read the question (Auto's rules in `auto_mode_rules.py` do), or change anything for a
screen that sends no `answer_control`: then there is no plan and the old settings are read as before.

How it works:

    what the screen sent (Auto, Quick, Deep) + the kind of question
       |
       v
    one row of _TABLE                      -> mode, length, thinking, steps
       |
       +-- a tune_* setting that is not "auto" replaces its own column
       +-- no yes to the thinking notice?  -> no thinking, whatever the row or the setting says
       |
       v
    AnswerPlan, kept in the background state beside the question
       |
       v
    plan_for_request() gives it to the later steps by the question's number

The three kinds: "steps" is a boss, a place, a choice or being stuck. "trouble" is a crash or a log.
"plain" is everything else, a request for every detail too: its long part comes second.
The length "glance" is two or three sentences. It is not one of the saved styles.
`saved_answer_plan()` cleans a plan read back from a chat file: every value must be a known one.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, fields
from typing import Any, Collection, Mapping, Optional

from backend.settings.settings_service import sanitize_reply_verbosity

ANSWER_CONTROLS = ("auto", "quick", "deep")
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
    "detail": "plain",
    "trouble": "trouble",
    "followup": "steps",
    "boss": "steps",
    "stuck": "steps",
    "choice": "steps",
    "place": "steps",
    "plan": "steps",
}

# (control, kind): mode, length, thinking, steps
_TABLE: dict[tuple[str, str], tuple[str, str, str, bool]] = {
    ("auto", "plain"): ("speed", GLANCE, "off", False),
    ("auto", "steps"): ("strategy", "balanced", "off", True),
    ("auto", "trouble"): ("expert", "balanced", "off", False),
    ("quick", "plain"): ("speed", GLANCE, "off", False),
    ("quick", "steps"): ("strategy", GLANCE, "off", False),
    ("quick", "trouble"): ("expert", GLANCE, "off", False),
    ("deep", "plain"): ("expert", "balanced", "medium", False),
    ("deep", "steps"): ("strategy", "balanced", "medium", True),
    ("deep", "trouble"): ("expert", "balanced", "medium", False),
}

# The fact handed to the prompt builder (its `turn_flags`) when the first answer holds the steps.
TURN_FLAG_STEPS_FIRST = "steps_first"


@dataclass(frozen=True)
class AnswerPlan:
    """How one question is answered. Nothing later reads the style or thinking setting again."""

    control: str  # auto, quick, deep: what the person picked
    mode: str  # speed, strategy, expert: the way of answering
    length: str  # glance, terse, balanced, detailed
    thinking: str  # off, low, medium, high
    steps: bool  # a named boss or place gets its list of steps in this answer
    short_first: bool  # a short answer that a longer part may follow by itself
    kind: str  # plain, steps, trouble

    def as_dict(self) -> dict[str, Any]:
        return asdict(self)


def _tuned(settings: Mapping[str, Any], name: str, allowed: Collection[str], otherwise: str) -> str:
    """The saved tune value when it is a real choice, else what the table says."""
    value = settings.get(name)
    return value if isinstance(value, str) and value in allowed and value != "auto" else otherwise


def decide_answer_plan(
    control: str, kind: str, *, thinking_ok: bool, settings: Mapping[str, Any]
) -> AnswerPlan:
    """The plan for one question. `thinking_ok`: the person once said yes to the thinking notice."""
    mode, length, thinking, steps = _TABLE[control, kind]
    mode = _tuned(settings, "tune_mode", TUNE_MODES, mode)
    length = _tuned(settings, "tune_length", TUNE_LENGTHS, length)
    thinking = _tuned(settings, "tune_thinking", TUNE_THINKING, thinking)
    return AnswerPlan(
        control=control,
        mode=mode,
        length=length,
        # Thinking is not checked for spoilers, so nobody gets it before the notice that says so.
        thinking=thinking if thinking_ok else "off",
        steps=steps and mode == "strategy",
        short_first=control == "auto" and kind == "plain" and length == GLANCE,
        kind=kind,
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
    return {field.name: raw[field.name] for field in fields(AnswerPlan)}


def plan_for_request(plugin: Any, request_id: Optional[int]) -> Optional[AnswerPlan]:
    """The plan of the background question with this number, or None (no such question, or no plan)."""
    state = getattr(plugin, "_background_state", None)
    if request_id is None or not isinstance(state, dict) or state.get("request_id") != request_id:
        return None
    plan = saved_answer_plan(state.get("answer_plan"))
    return AnswerPlan(**plan) if plan else None


def length_and_thinking(plan: Optional[AnswerPlan], settings: Mapping[str, Any]) -> tuple[str, str]:
    """How long the answer is and how hard the AI thinks: from the plan, else from the old settings."""
    if plan is not None:
        return plan.length, plan.thinking
    return sanitize_reply_verbosity(settings.get("reply_verbosity")), str(settings.get("ask_think_effort") or "off")


def turn_flags_with_plan(turn_flags: Collection[str], plan: Optional[AnswerPlan]) -> Collection[str]:
    """The facts for the prompt builder, with "the steps come in this answer" added when the plan says so."""
    return frozenset({*turn_flags, TURN_FLAG_STEPS_FIRST}) if plan is not None and plan.steps else turn_flags
