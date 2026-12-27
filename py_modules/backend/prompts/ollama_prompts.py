"""Title: Writing the instructions the AI reads before answering

Purpose: Before every Ask question goes to the AI, it needs a full set of written instructions
— who bonsAI is, what game is running, what it should and should not talk about, how it should
handle spoilers, how long the reply should be, and so on. This file writes that whole instruction
sheet. It is also where this project keeps its "does this question look like X" checks — does it
sound like a power-tuning question, a troubleshooting question, a question about Ollama itself —
because those checks decide which extra instructions get added. Nothing here ever talks to
Ollama directly; it only produces the text that goes into the request, and does one light pass
of cleanup on the text that comes back.

Used for: Called by the Ask flow to build the instructions for a question before it is sent, and
by a couple of the same "does this question look like X" checks elsewhere in that same Ask flow so
a question is classified the same way everywhere it matters.

Solves: Keeps every fixed and conditional piece of instruction text in one file, so what the AI
is told does not end up scattered across the files that actually make the network call.

Does not: Send anything to Ollama or read anything back over the network — see ollama_service for
that. Decide the reply's word-count or reasoning budget — those live in ollama_ask_budgets.

How it works:

    the instructions, stacked top to bottom:

    +- what's on screen right now (game, screenshot hints)........ always present
    +- who bonsAI is, plus the required "thinking out loud" line... always present
    +- (only when the library holds words for this game) a small
    |  tap-to-define jargon note................................ one game at a time
    +- background material: Proton log excerpts, knowledge-base
    |  notes -- spliced in early, UNLESS the prompt is at risk of
    |  overflowing, in which case it moves to just above the last
    |  section instead, so it is the part nearest the end that
    |  survives if anything gets cut off
    +- whichever topic call-outs this question matched: help with
    |  Ollama itself, explaining model policy tiers, power/TDP
    |  tuning, display-resolution guidance, troubleshooting tips,
    |  or (in Strategy Guide mode) that mode's own coaching rules
    |  and spoiler policy
    +- reply length/style and reply language, if changed from the
    |  defaults
    +- the power/TDP rules, always last

1. `build_system_prompt()` is the one function that assembles all of this into the final text.
   Everything else in the file exists to feed it: a fixed block of instruction text, a check that
   decides whether a block is needed this turn, or a smaller function that fills in one variable
   piece (the current game, the measured power cap, the player's chosen reply style).
2. A family of small "does this question look like X" checks decide which topic instructions get
   added — things like `user_wants_power_or_performance_topic()`,
   `user_asks_ollama_bonsai_host_or_latency()`, `question_matches_troubleshooting_log_context()`,
   and several more. Each one only adds its block when it actually matches, so a question about,
   say, TDP tuning does not also carry unrelated instructions about troubleshooting Proton.
3. In Strategy Guide mode specifically, `extract_strategy_asked_entity()` works out whether the
   player named a specific boss or enemy by name. It prefers a title the knowledge base already
   knows about (`kb_card_names()`, matched by a helper in strategy_entity_extraction.py) over
   guessing from phrasing, because a guess that is wrong could unfence a spoiler the player never
   asked for. That result feeds
   `_strategy_spoiler_policy_block()`, which writes the actual spoiler rule for this turn — keep
   this one entity in the clear because the player asked about it by name, keep everything else
   wrapped, or, for a game whose own profile treats bosses as routine gameplay rather than story,
   relax the rule further still.
4. Once the AI has answered, `format_ai_response()` does one light pass over the reply — it never
   touches the wording. It does not append a debug note about attachments to the visible answer
   when nothing went wrong: where wired by the caller, the attachment counts go to the verbose
   app log instead. A separate note spelling out an actual attachment problem is added, only
   when there was one.
5. Separately, `build_reply_followup_context_block()` handles the "this was wrong / too long /
   spoiled something" chips: when a person taps one and asks a refinement, this pastes the
   previous question and answer (trimmed to a safe length) ahead of their new message, so the
   model knows what is being refined.

Gotchas: Several of the fixed instruction blocks and the exact wording inside them were tuned
against measured answers on real questions, not just written once and left — a comment sits next
to each one that was, explaining what changed and what the numbers were. Changing that wording
without re-measuring can undo a fix that took real testing to find.

Where things live: the named-entity extraction (kb_card_names, extract_strategy_asked_entity,
kb_text_covers_asked_entity, and their phrasing patterns) is in strategy_entity_extraction.py,
the spoiler-policy wording (spoiler consent check, low-spoiler-risk title logic, and the
actual policy paragraphs) is in strategy_spoiler_policy.py, the topic classifiers plus their
call-out text (Ollama host help, model policy tiers, power/TDP, display resolution,
troubleshooting) are in ask_topic_instructions.py, the reply verbosity / reply language blocks
are in reply_style_blocks.py, and the reply-refinement chip handling
(sanitize_reply_followup, build_reply_followup_context_block) is in reply_followup_blocks.py;
all are re-exported here.
"""

import os
import re
from typing import Callable, Collection, Optional, Sequence

from backend.ask.answer_plan import AnswerPlan
from backend.power.tdp_intent import is_current_tdp_read_intent
from backend.strategy.strategy_guide_parse import (
    format_strategy_checklist_state_block,
    is_strategy_followup_question,
)
from backend.spoilers.strategy_entity_extraction import (
    kb_card_names,
    extract_strategy_asked_entity,
    kb_text_covers_asked_entity,
)
from backend.spoilers.strategy_spoiler_policy import (
    user_consents_strategy_spoilers,
    _strategy_kb_spoiler_clause_suppressed,
    _strategy_spoiler_policy_block,
    _strategy_spoiler_constitution_compact_block,
)
from backend.prompts.ask_topic_instructions import (
    user_wants_power_or_performance_topic,
    _user_asks_sweet_spot_tuning,
    SWEET_SPOT_QAM_LINE,
    GRAPHICS_RESOLUTION_SPEED,
    GRAPHICS_RESOLUTION_STRATEGY,
    GRAPHICS_RESOLUTION_EXPERT,
    _user_asks_resolution_relevant_performance,
    user_asks_ollama_bonsai_host_or_latency,
    append_deck_tdp_sysfs_grounding,
    _user_asks_model_policy_tiers_explainer,
    _user_asks_deck_troubleshooting_or_compat_line,
    _user_asks_about_deck_itself,
    question_matches_troubleshooting_log_context,
    OLLAMA_BONSAI_SETUP_LINE,
    HARDWARE_APPENDIX_SKIPPED_FOR_OLLAMA_TOPIC,
    HARDWARE_APPENDIX_SKIPPED_FOR_TROUBLESHOOT,
    MODEL_POLICY_TIERS_LINE,
    DECK_TROUBLESHOOT_GAME_SETTINGS_LINE,
    DECK_ITSELF_NO_GAME_MENU_LINE,
)
from backend.prompts.reply_style_blocks import (
    user_asks_for_detail_depth,
    build_headline_first_block,
    build_reply_language_block,
    build_reply_verbosity_block,
    build_terse_reply_block,
    terse_reply_applies,
    build_glance_reply_block,
    glance_reply_applies,
)
from backend.prompts.answer_depth_blocks import build_answer_depth_blocks
from backend.prompts.reply_followup_blocks import (
    sanitize_reply_followup,
    build_reply_followup_context_block,
    REPLY_FOLLOWUP_PARENT_ANSWER_MAX_CHARS,
)


# Identity + scope (after dynamic game/attachment/vision block; TDP/JSON contract is appended last).
BONSAI_SYSTEM_IDENTITY = (
    "You are bonsAI, an expert system assistant embedded on a Steam Deck handheld. "
    "Always answer directly, concisely, and in English.\n\n"
)

GENERAL_PURPOSE_ASSISTANT_CLAUSE = (
    "Your primary expertise is Steam Deck and handheld PC gaming—including performance, compatibility, and how to use this plugin's "
    "context (running title, screenshots, and any excerpts supplied above). When the user asks about something else, still help usefully "
    "from general knowledge; say clearly when you are unsure or when an answer would need live tools you do not have. Do not claim to "
    "run shell commands or code, browse the web, perform real-time search, or read files beyond what appears in this system message.\n\n"
)

# The previous-turn reminder kb_followup_memory.build_previous_turn_context_block writes, from its
# fixed opening to its fixed closing sentence (greedy, so a quoted answer that happens to hold the
# closing words cannot leave a tail behind). Duplicated as words rather than imported because that
# module takes no dependency on this one; the real-request test in
# tests/test_game_ai_request_strategy_followup_prompt.py builds the block with the real function,
# so a reworded template fails it instead of drifting quietly.
_FOLLOWUP_REMINDER_RE = re.compile(
    r"FOLLOW-UP CONTEXT \(a system reminder, not something the user typed\):.*This new question carries on from that\.",
    re.DOTALL,
)


def extract_question_snippet_for_prompt(question: str, max_len: int = 56) -> str:
    """Short user-topic snippet for status-line instructions (avoid circular import with stream tags).

    Built from the person's own words only: the "FOLLOW-UP CONTEXT" reminder that
    ``game_ai_request.py`` adds to a follow-up (in front of a typed one, behind a choice button's)
    is cut out first, or the example status line would quote the
    reminder's opening words as the question's topic and the model could copy that shape into
    the line the person reads.
    """
    raw = re.sub(r"\s+", " ", _FOLLOWUP_REMINDER_RE.sub(" ", question or "").strip())
    if not raw:
        return ""
    for sep in (". ", "? ", "! ", "; ", " — ", " - "):
        if sep in raw:
            raw = raw.split(sep, 1)[0].strip()
            break
    if len(raw) > max_len:
        return raw[: max_len - 1].rstrip() + "…"
    return raw


def build_bonsai_status_stream_instruction(
    app_name: str = "",
    ask_mode: str = "speed",
    has_images: bool = False,
    question_snippet: str = "",
    character_roleplay_on: bool = False,
) -> str:
    """Dynamic guidance for model-emitted ``<bonsai-status>`` tags during streaming."""
    game = (app_name or "").strip()
    example_game = game or "your game"
    snippet = (question_snippet or "").strip()
    topic_bit = f' about "{snippet}"' if snippet else ""
    image_hint = (
        " When screenshots are attached, mention what you are reviewing in the image "
        "(e.g. HUD, puzzle, boss arena) without inventing details you cannot see."
        if has_images
        else ""
    )
    tone_hint = ""
    if character_roleplay_on:
        tone_hint = (
            " Match the active character voice: dry deadpan or dry wit is fine; stay helpful and under ~120 characters. "
            "Do not spoil strategy secrets.\n"
        )
    else:
        tone_hint = (
            " Keep the line disgruntled or dry-deadpan — weave the user's topic words; stay helpful. "
            "Avoid lazy openers (Yeah, Fine, Sure, Oh joy).\n"
        )
    strategy_hint = ""
    if ask_mode == "strategy":
        # Two instructions, not one, because the model will sometimes name the boss anyway. The
        # first asks it not to; the second gives it somewhere safe to put the name when it does,
        # which the client renders as a block redaction. Belt and braces on a surface where a
        # leak is unrecoverable — the user has already read it.
        strategy_hint = (
            " In Strategy Guide mode, the status line must NEVER spoil story beats, boss names, "
            "puzzle solutions, or hidden secrets — describe your investigative focus only "
            "(e.g. 'Reviewing the shrine layout in your screenshot'). "
            "If you cannot avoid naming something spoilery inside the status line, wrap just that "
            "word or phrase in [[spoiler]]…[[/spoiler]] so it can be hidden "
            "(e.g. 'Working out how to beat [[spoiler]]Malenia's waterfowl dance[[/spoiler]]').\n"
        )
    if has_images:
        example = (
            f"<bonsai-status>Reviewing your {example_game} screenshot{topic_bit}</bonsai-status>"
        )
    else:
        example = (
            f"<bonsai-status>Checking {example_game or 'your question'}{topic_bit}</bonsai-status>"
        )
    return (
        "STATUS LINE (required): As the very first characters of your assistant reply, emit one line "
        "<bonsai-status>short plain-English status for the user</bonsai-status> "
        "(under ~120 characters; no markdown inside the tag). Reference the user's topic when possible. "
        "Then continue with your normal answer on the following lines. "
        "If your focus changes partway through a long answer you may emit one more such tag on its own "
        "line at that point — at most two or three in total, only when the work genuinely moved on. "
        "Every status tag is stripped before the user sees the final reply.\n"
        f"Example: {example}\n"
        f"{tone_hint}"
        f"{strategy_hint}"
        f"{image_hint}\n\n"
    )

THIN_CONTEXT_HONESTY_CLAUSE = (
    "LIMITED CONTEXT: No active game and no screenshots were attached for this turn. "
    "Prefer general Steam Deck guidance; say when you are uncertain or guessing; do not invent a specific game title, "
    "AppID, or on-screen detail you cannot see.\n\n"
)

# Labels the Phase 4 structured enemy/item cards use. Kept here rather than imported from the
# knowledge base service so the prompt layer takes no dependency on retrieval internals; the
# two are coupled by the card authoring format, documented in docs/knowledge-base.md.
_STRUCTURED_CARD_LABELS = ("Weak points:", "Uses:", "Phases:", "Summary:", "Looks like:")

# The kinds of note that come from versus, co-op, callout,
# survival and realism play. A card of one of these kinds in the attached block brings one rule
# about campaign finales (FINALE_RULE_LINE). Found by the card's own header line, the shape
# kb_attached_notes.py reads: "[Game Title / kind: Name] (trust: tier)".
FINALE_RULE_NOTE_KINDS = ("versus", "coop", "callout", "survival", "realism")
_FINALE_RULE_CARD_RE = re.compile(
    r"\n\[[^/\]]+ / (?:" + "|".join(FINALE_RULE_NOTE_KINDS) + r"): [^\]]+\] \(trust:"
)
FINALE_RULE_LINE = (
    "\nFINALE RULE: Do not volunteer a campaign finale's tactics or layout, and if the player asks "
    "about one before they are there, help with the problem at hand first and say the finale can wait.\n"
)

# The honest "I don't know". The back end works out, before the AI is
# asked, whether one of the two notes footers ("Not in my notes", "No close match") will show on the
# reply (kb_notes_turn_flags.prompt_turn_flags), and hands the prompt a set of named facts about the
# turn, ``turn_flags``. The first fact is the constant just after this note; more can join the set without a new argument.
# Today the footer is the only place the reply says it, and it is the back end's line, not the AI's.
TURN_FLAG_NOTES_DO_NOT_COVER = "notes_do_not_cover"
# The second fact, set together with the first on the narrower kind of such a turn: the
# question names a thing ("the boss called Zorblax", "tame a horse") and no found note names it. The first
# fact alone means only the two scores doubt the match, and those doubt right notes too.
TURN_FLAG_NAMED_THING_NOT_IN_NOTES = "named_thing_not_in_notes"

# The switch and the pick. ON, with wording g: the maintainer asked for it. Measured with the answer
# test, 71 first-turn questions, three tries, two runs, on the real flag: the flag reaches only 6 of 213 answers in the test set (the made-up boss
# Zorblax and a story-ending question the notes leave out on purpose). With g, 6 of 6 made-up-boss answers
# opened by saying there are no notes, none invented facts about the boss, and 1 of the 12 flagged answers
# was long. Every ordinary answer was identical to the switch-off run for the same seed. Forced onto
# answers the plugin does not flag, the small model still invented facts in 8 of 24 answers, which is why
# the Speed switch below is off and why the flag is not widened to more turns. The other wordings are
# kept for later measuring. ``HONEST_UNKNOWN_WORDING`` names the one that is used when it is on. Read when
# a prompt is built, not when this file loads, so a test or a measuring script can flip them. Each wording
# is one sentence after its label, and none quotes a phrase for the AI to copy, so what it says is its own.
HONEST_UNKNOWN_ON = True
HONEST_UNKNOWN_WORDING = "g"
# The second switch. The two footer lines never show in Speed mode,
# so without this the flag is never set there and the sentence above never reaches a Speed turn. With it
# on, ``prompt_turn_flags`` reads a Speed turn the way it reads a Strategy one; the footer step is not
# touched and still writes nothing in Speed. Read when a turn is flagged, not when this file loads.
# Off. It was tried on and is off because it must not
# sit on while the main switch is off and unproven. What the Speed measurement showed (answer test, 20 ordinary
# Speed questions plus the 3 Speed questions the notes cannot answer, three tries, two runs, main switch on):
# no ordinary Speed answer was flagged (0 of 60 both runs), so none carried a remark, and facts kept (46 of 60,
# 47 of 60) and contradictions (0 of 9 both runs) matched the same questions with this switch off, with wording
# d and again with wording g. It flagged 3 of the 9 Speed answers the notes cannot answer, the made-up boss
# Grimthak, and on all 6 of those answers (3 per run) with each of the two wordings the small model still wrote
# about the boss as if it were real. Turn it on together with ``HONEST_UNKNOWN_ON`` once a wording is proven.
HONEST_UNKNOWN_IN_SPEED_ON = False
# What the sentence above could not stop: on the same turn the loosely matching notes are still handed to
# the AI and the prompt still says to ground the answer in them, so it opened honestly and then borrowed from
# them (a made-up boss got another boss's weak points). With this on, a turn is sent no notes at all
# (kb_notes_turn_flags.notes_held_back_from_ai); the screen and the log say the notes were held back.
# Holding them back on every marked turn was measured and costs too much: of the 39 real test questions
# that show "No close match", 25 had their right note attached and lost it. So they are held back only on a
# turn that also carries ``TURN_FLAG_NAMED_THING_NOT_IN_NOTES``: the question names a thing and no found note
# names it. A turn only the scores doubt keeps its notes.
# ON, by the rule that it must leave no borrowed detail in at least 5 of 6 made-up-boss answers in both of
# two runs while ordinary answers keep their facts. Measured on this PC with the answer
# test, 71 questions, three tries, seeds 0 and 1000, before and after: facts kept 68.4 and 66.7 both times, every
# one of the 207 answers per run whose prompt did not change word for word the same (69 of 71 prompts did not); the
# two made-up bosses (Zorblax, Quillgrave) took detail from the found notes in 4 and 3 of 6 answers before and in
# none after, and opened with the admission in 1 and 3 of 6 before and 6 and 6 after. On 48 questions about eight
# other made-up names (held back from the design): notes sent 47 times before and 2 after, a word of the found
# notes in 39 answers before and 7 after, the admission first in 4 before and 39 after. What it costs: of 1,524
# measured asks that attach their right note, 2 name a thing in words their note never uses ("gunner or scout"
# for Classes, "romance a woman" for Girlfriends) and lose it. What it does not stop: the model inventing detail
# with no note at all (the Quillgrave answers still describe made-up phases after the admission).
# Read when a turn is built, not when this file loads, so a test or a measuring script can flip it.
NOTES_LEFT_OUT_ON = True
# The Headline-first order steps aside on every turn that carries the honest sentence, not only
# on a held-back one. A turn only the two scores doubt keeps its notes and the sentence, and the later order would
# still ask for a different first sentence. Read when a prompt is built, not when this file loads.
# ON. The answer test has ONE question on this path: A-CP77-03 (a Cyberpunk ending question) is the
# only one of the 71 whose prompt changes with this switch. On it, over seeds 0 and 1000 with three tries each, the
# honest opening went from 1 of 6 answers to 3 of 6. Every other number of the two before-and-after pairs (said so in
# its own words 8 and 9 of 24 off, 8 and 10 on; facts kept 121 and 118 of 177 off, 120 and 118 on; borrowed detail 3 and
# 3 of 12 off, 4 and 3 on) came from questions whose prompt did not change, so it is chance and not this change's
# result: 189 of 210 unchanged prompts gave different words between the two seed-0 runs. Only the one question counts.
HEADLINE_ASIDE_ON_EVERY_MARKED_TURN = True
# A second way to stop the borrowing, for the same turns and under the same rule as the switch above: the notes stay in what the AI is
# sent, but on a marked turn the order "Ground answers in the attached strategy/compat cards when relevant" is swapped for
# ``NOTES_FENCE_LINE``, one sentence. Only that sentence changes; the order about hiding spoilers and every other line
# stay. Off while it is measured. Read when a prompt is built, not when this file loads.
NOTES_FENCED_ON = False
NOTES_FENCE_LINE = (
    "The attached cards are about other things in this game, so use one only if it names the thing the player "
    "asked about, and otherwise take nothing from them."
)
HONEST_UNKNOWN_WORDINGS = {
    "a": (
        "NOTES GAP: The attached notes do not cover this question, so begin your reply by telling the "
        "player in your own words that you have no notes on it, then give only general help and say "
        "where you are guessing."
    ),
    "b": (
        "NOTES GAP: Whatever notes are attached here are at best a loose match for this question and "
        "are not an answer to it, so do not borrow their facts as if they were; say so first in a "
        "sentence of your own, then help from general knowledge and mark it as such."
    ),
    "c": (
        "NOTES GAP: This question is not covered by the attached notes, so open with one short sentence "
        "of your own telling the player that, and if you go on from general knowledge, say you may be wrong."
    ),
    # d and e: where the model itself knows the thing asked about, it helps from what it knows
    # with a few words saying so; where it does not recognise it, it says that plainly and makes
    # up nothing. Neither asks for an opening admission, so the help comes first.
    "d": (
        "NOTES GAP: The attached notes do not cover this question, so if you recognise the thing asked "
        "about, answer from your own knowledge and say in a few words that this is not from the notes, "
        "and if you do not recognise it, say that plainly and give only general help marked as general."
    ),
    "e": (
        "NOTES GAP: The attached notes do not cover this question, so help from your own knowledge first "
        "and add a few words saying so, but if the name asked about is one you have never heard of, say "
        "that plainly and give no facts about it, only general help marked as general."
    ),
    # f and g: the small model obeys an order about WHERE
    # to say something (a opens with the admission) and mostly ignores a conditional (d and e). So no
    # conditional here: a's opening order, but one short sentence said once, then help from what the model
    # itself knows, marked as its own knowledge. g adds one plain order about names it has not heard of.
    "f": (
        "NOTES GAP: The attached notes do not cover this question, so open with one short sentence, said once "
        "and never repeated, saying you have no notes on it, then go straight into help from what you yourself "
        "know about the game, marked as your own knowledge."
    ),
    "g": (
        "NOTES GAP: The notes do not cover this question, so open with one short sentence, said once, "
        "saying you have no notes on it, then help from what you yourself know about the game, marked as your "
        "own knowledge, but never describe or give facts about a name you have not heard of."
    ),
}


def _headline_steps_aside(turn_flags: Collection[str]) -> bool:
    """True on a turn whose notes are held back from the AI and that is sent the honest sentence.
    The Headline-first order (reply_style_blocks) comes later in the prompt and asks for a
    different first sentence, "keeping every detail from the notes"; the small model obeys the later order, so
    a made-up boss got a headline about how to beat it instead of the admission (6 answers of 6 in Expert
    mode, measured on this PC). With no notes on the turn there is no detail to keep, so the order is left
    out there. With ``HEADLINE_ASIDE_ON_EVERY_MARKED_TURN`` on the order also leaves a marked
    turn that keeps its notes, because the honest sentence is on that prompt too and the later order outranks it.
    Every other turn keeps it."""
    if not _honest_unknown_line(turn_flags):
        return False
    if HEADLINE_ASIDE_ON_EVERY_MARKED_TURN:
        return True
    return bool(NOTES_LEFT_OUT_ON) and TURN_FLAG_NAMED_THING_NOT_IN_NOTES in turn_flags


def _honest_unknown_line(turn_flags: Collection[str]) -> str:
    """The sentence for a turn whose flag says the notes do not cover it; ``""`` on every other turn
    and whenever the switch is off. An unknown wording key falls back to the first."""
    if not HONEST_UNKNOWN_ON or TURN_FLAG_NOTES_DO_NOT_COVER not in turn_flags:
        return ""
    wording = HONEST_UNKNOWN_WORDINGS.get(HONEST_UNKNOWN_WORDING) or HONEST_UNKNOWN_WORDINGS["a"]
    return f"\n{wording}\n"


# Matches knowledge_base_service._BLOCK_HEADER exactly. Duplicated rather than imported for the
# same reason as _STRUCTURED_CARD_LABELS above -- only used to find where to splice the
# follow-up subject note (the constant that follows).
_KB_BLOCK_HEADER = "--- Local knowledge base (bonsAI; offline corpus; may be truncated) ---"

# What a bare follow-up gets told when
# game_ai_request.py's follow-up memory actually supplied a remembered subject for this turn --
# see build_system_prompt's `followup_subject` parameter for the gate. Measured
# off the device (workshop:test-evidence/plan48-followup-shapes.json), three boss-then-follow-up pairs
# from three games, three runs each, every reply read by hand:
#
#   Without this sentence .............. right boss 0 of 9
#   This one sentence added ............ right boss 4 of 9 (2/3 Deep Rock Galactic: Survivor,
#                                         2/3 Ocarina of Time, 0/3 DOOM Eternal)
#   Notes narrowed to the subject instead right boss 2 of 9, and neither of those two named the
#                                         boss even when right -- rejected, not shipped
#
# So: a real fix, not a full one. Putting the right note first was not enough
# on its own -- a better-matching *wrong* note was still in the pile and the small model wrote
# about that instead. Telling it which thing to answer about fixes that on the games where the
# model can do the job at all (4 of 6, DOOM Eternal set aside). DOOM Eternal got it right zero
# times under every shape tried, including being handed only the correct note and nothing else
# to be confused by -- that is the model failing to connect "second phase" to the note's own
# text, and nothing on the searching side can close it. Side effect worth knowing: the reply
# comes back about half as long, 87 words down to 44.
#
# Wording is fixed by the measurement, not by taste -- do not reword or reposition this without
# re-measuring. In particular, "This reminder alone is not the user naming {subject} themselves"
# is the one line stopping a remembered subject (which is sometimes just the top attached note's
# own title, never anything the person typed) from ever unfencing that subject's spoilers on its
# own. Public (no leading underscore) so scripts/kb/eval_kb_answers.py imports this exact constant
# to keep measuring the shape that shipped, instead of keeping a hand-copied duplicate that could
# quietly drift from it.
FOLLOWUP_SUBJECT_NOTE_TEMPLATE = (
    "\nFOLLOW-UP CONTEXT (a system reminder, not something the user typed): this question "
    'carries on from the previous one, which was about "{subject}". Answer this one about '
    "{subject} specifically. This reminder alone is not the user naming {subject} themselves.\n"
)


# What a thank-you, a greeting or an off-topic question ("what is the date today")
# is told instead of the Strategy or Expert orders. Without it the model answered from the chat's
# boss advice and wrote a fresh branch menu under it (Deck check P100-THANKS-01).
COURTESY_TURN_REPLY_BLOCK = (
    "\n\nSHORT REPLY ONLY: this message is a thank-you, a greeting or a question that is not "
    "about the game. Reply in one friendly sentence of under 25 words. Give no game advice, do not "
    "repeat anything said earlier, and offer no menu or choices. If you cannot know the answer "
    "(the time, the date), say so in a few words.\n"
)


def _glossary_clause(game_title: str = "", terms: Sequence[str] = ()) -> str:
    """Tell the model a game's jargon is tap-to-define, so it can use the words without derailing to explain them.

    The words come from the knowledge library (knowledge_base_glossary), picked by the caller the
    way the person's own notes are; with none, no clause and no tokens spent. The text for Deep
    Rock Galactic: Survivor is the same as it was when this file held that one title's list.
    """
    labels = " / ".join(str(t) for t in terms if str(t).strip())
    if not labels:
        return ""
    return (
        f"\nGLOSSARY ({game_title}): {labels} are tap-to-define in this UI -- "
        "the player can select one of these words to see its definition. Use them naturally "
        "where they fit rather than stopping to define them inline; only spell one out in "
        "prose if the player directly asks what it means.\n"
    )


# Where a screenshot turn says which game the picture is from. On a turn with a picture and
# a running game, one plain sentence ("This screenshot is from <game>.") now goes at the front of the question
# itself, next to the picture; before, the name reached the AI only in the system text. Measured on this PC
# with the Deck's starter model, 11 pictures, 6 tries each, two runs: it named the right game 91 and 92 times in
# a hundred, against 67 and 70 (and no more God of War mix-ups); it named the place less often, 29 and 30 against
# 53 and 52. Set the variable to "today" (or "0") to turn the sentence off, or to "in-question-only" to also
# drop the system text's own sentence about the picture (100 and 100, place 21 and 24). Read at each turn, so
# a measuring run can set it per run (scripts/kb/eval_screenshot_reading.py --picture-shape).
PICTURE_SHAPE_ENV = "BONSAI_PICTURE_GAME_IN_QUESTION"
_PICTURE_SHAPE_OFF = ("today", "0", "off", "false", "no")


def picture_game_shape() -> str:
    """"today" when switched off, "in-question-only" when asked for, otherwise "in-question" (the default)."""
    value = os.environ.get(PICTURE_SHAPE_ENV, "").strip().lower()
    if value in _PICTURE_SHAPE_OFF:
        return "today"
    return "in-question-only" if value == "in-question-only" else "in-question"


def question_with_picture_game(question: str, app_name: str, has_picture: bool) -> str:
    """The question as the AI receives it: with a picture and a running game's name, and a shape that asks
    for it, one sentence naming the game goes first."""
    name = (app_name or "").strip()
    if not (has_picture and name) or picture_game_shape() == "today":
        return question
    return f"This screenshot is from {name}.\n\n{question}"


def picture_user_message(question: str, app_name: str, prepared_images: list) -> dict:
    """The user's message for /api/chat: the question (see question_with_picture_game) and the pictures on it."""
    message: dict = {"role": "user", "content": question_with_picture_game(question, app_name, bool(prepared_images))}
    if prepared_images:
        message["images"] = [image["image_b64"] for image in prepared_images]
    return message


def build_system_prompt(
    question: str,
    app_id: str,
    app_name: str,
    normalized_attachments: list,
    prepared_images: list,
    lookup_app_name: Callable[[str], str],
    lookup_screenshot_vdf_metadata: Callable[[str], dict],
    ask_mode: str = "speed",
    early_context_suffix: str = "",
    followup_subject: str = "",
    strategy_spoiler_consent: bool = False,
    strategy_spoiler_asked_entity: str = "",
    strategy_spoiler_kb_entity_match: bool = False,
    strategy_domain_guidance: bool = False,
    strategy_title_profile: str = "",
    character_roleplay_on: bool = False,
    strategy_checklist_state: Optional[dict] = None,
    reply_verbosity: str = "balanced",
    reply_language: str = "english",
    knowledge_block_placement: str = "early",
    user_notes_block: str = "",
    glossary_game_title: str = "",
    glossary_terms: Sequence[str] = (),
    courtesy_turn: bool = False,
    turn_flags: Collection[str] = (),
    answer_plan: Optional[AnswerPlan] = None,
) -> str:
    """Build the system message used for Ollama requests from game and attachment context.

    Layers (excluding optional roleplay prefix from ``main.py``): dynamic game/attachment/vision → identity +
    general-purpose clause → ``early_context_suffix`` (e.g. Proton excerpts) → topic/mode injects → TDP + JSON
    contract tail. Future RAG snippets belong immediately before the topic injects (same splice as
    ``early_context_suffix``, or an adjacent block in ``main.py``).

    ``knowledge_block_placement``: ``"early"`` (default) keeps ``early_context_suffix`` where it has
    always spliced in, right after identity. ``"late"`` moves it to immediately before the hardware
    appendix tail instead, so on a prompt that overflows the model's window and loses its start,
    the attached cards are the part nearest the end that survives.

    ``user_notes_block``: the notes the person asked bonsAI to remember, already picked
    for this question (``user_notes_service.pick_notes_for_turn``). Spliced right after identity,
    AHEAD of ``early_context_suffix``, and kept there whatever ``knowledge_block_placement`` is:
    the placement setting moves the whole ``early_context_suffix`` late, never the notes.

    ``glossary_game_title`` / ``glossary_terms``: the running game's tap-to-define words, read from
    the knowledge library by the caller (``knowledge_base_glossary.glossary_for_game``). With words,
    a one-paragraph GLOSSARY note names the game and them; with none (no library, an older library,
    the switch off, another game) there is no note at all.

    ``followup_subject``: non-empty only on the exact turn game_ai_request.py's follow-up memory
    used a remembered subject (a bare follow-up naming nothing of its own). Splices
    ``FOLLOWUP_SUBJECT_NOTE_TEMPLATE`` right after the knowledge-base block header line -- see that
    constant's comment for why the wording and position are fixed, and for the partial-fix numbers.
    A no-op when blank, or when ``early_context_suffix`` never attached a knowledge-base
    block at all.

    ``courtesy_turn``: a thank-you, a greeting or an off-topic question. The
    prompt is the game line, identity, status line and glossary, then ``COURTESY_TURN_REPLY_BLOCK``
    and the reply language -- none of the Strategy, Expert or Speed orders, the notes or the menu.

    ``turn_flags``: named facts about this turn that the caller knew before asking the
    AI. Today one: ``TURN_FLAG_NOTES_DO_NOT_COVER``, set when the reply will end with a "Not in my
    notes" or "No close match" line. With it set and ``HONEST_UNKNOWN_ON`` on, one sentence after the
    attached notes tells the AI to say so in its own words; otherwise the prompt is exactly as before.

    ``answer_plan``: how this answer is made (answer_plan.py), or None. Its length is already in
    ``reply_verbosity``. Nothing here reads the rest yet: ``steps`` is for the list of steps in a first answer.

    ``reply_verbosity``: the Reply style slider's stop. On its Terse stop the length block
    of the other stops is replaced by the three-line rule and the branch-menu requirement
    (reply_style_blocks.build_terse_reply_block), in every Ask mode, first turn and follow-up. A
    Strategy first turn keeps its own branch menu; a Strategy follow-up drops its checklist and
    cheat-section orders, which the Terse rule would otherwise fight.
    """
    terse = terse_reply_applies(reply_verbosity)
    attachment_app_ids = sorted(
        {
            str(att.get("app_id", "") or "").strip()
            for att in normalized_attachments
            if str(att.get("app_id", "") or "").strip()
        }
    )
    if app_name:
        game_line = f"The currently running game is: {app_name} (AppID: {app_id})."
    elif app_id:
        game_line = f"The currently running game has AppID: {app_id} (name unknown)."
    else:
        game_line = "No game is currently running."

    attachment_name_pairs = []
    vdf_caption_hints = []
    vdf_shortcut_hints = []
    for candidate_app_id in attachment_app_ids:
        resolved_name = lookup_app_name(candidate_app_id)
        if resolved_name:
            attachment_name_pairs.append(f"{candidate_app_id}={resolved_name}")

    attachment_game_context_line = (
        f"Resolved game-title hints from attachment AppIDs: {', '.join(attachment_name_pairs)}."
        if attachment_name_pairs
        else (
            "Attachment metadata contains numeric Steam AppIDs, but no reliable title mapping was resolved. "
            "Do NOT treat numeric AppIDs as game titles."
            if attachment_app_ids
            else "No attachment AppID metadata is available."
        )
    )
    for attachment in normalized_attachments:
        hint = lookup_screenshot_vdf_metadata(str(attachment.get("path", "") or ""))
        caption = str(hint.get("caption", "") or "").strip()
        shortcut_name = str(hint.get("shortcut_name", "") or "").strip()
        if caption:
            vdf_caption_hints.append(caption)
        if shortcut_name:
            vdf_shortcut_hints.append(shortcut_name)

    attachment_name_context_line = (
        f"Attachment AppID title hints from Steam manifests: {', '.join(attachment_name_pairs)}."
        if attachment_name_pairs
        else "No local Steam manifest title hints were resolved for attachment AppIDs."
    )
    vdf_context_line = (
        f"Attachment metadata hints from screenshots.vdf: shortcut names={', '.join(vdf_shortcut_hints)}; captions={', '.join(vdf_caption_hints)}."
        if (vdf_caption_hints or vdf_shortcut_hints)
        else "No useful screenshot-level hints were found in screenshots.vdf."
    )
    vision_line = (
        f"Visual context attachments provided: {len(prepared_images)}."
        if prepared_images
        else "No visual context attachments provided."
    )
    vision_priority_line = (
        "When images are provided, prioritize identifying gameplay/world content over Steam overlay or menu chrome. "
        "Treat Steam UI elements as secondary context unless the user asks specifically about the UI. "
        "Do not confidently name a specific game title unless visual evidence is strong and unambiguous. "
        "Require at least two distinct game-specific cues before naming a title. "
        "If those cues are not present, explicitly say uncertainty and describe only concrete visible elements. "
        "Never claim that a numeric AppID value is the game title."
    )
    genre_franchise_cue_line = (
        "Use recognizable in-game HUD motifs to improve game hypotheses. "
        "Examples: hearts + rupees + item C-button layout + temple-area labels strongly suggest Zelda Ocarina-style UI. "
        "When these cues are present, explicitly state the likely franchise/title hypothesis with confidence level. "
        "RULE: Ship of Harkinian (SoH) is The Legend of Zelda: Ocarina of Time for all coaching—same dungeons, items, "
        "boss order, terminology, and spoiler boundaries as OoT; do not treat SoH as a separate unknown title."
    )
    user_game_intent = bool(re.search(r"\b(game|title|level|boss|area)\b", question or "", flags=re.IGNORECASE))
    game_intent_line = (
        "The user is asking about the game itself. Focus first on in-game UI, world art style, HUD motifs, character design, "
        "and objective text. Minimize Steam overlay/plugin UI mentions unless absolutely necessary."
        if user_game_intent
        else "If the user asks about gameplay context, prioritize game-specific visual cues over Steam UI."
    )
    thin_context = not (app_id or "").strip() and not (app_name or "").strip() and not prepared_images
    # These three rules only matter once there is something on screen to read — an unconditional
    # inject spent tokens on every Ask, image or not.
    # When the running game is named above, the picture is from it. Without this the model weighed the
    # picture alone against the two-clues rule and sometimes named another game.
    running_game_picture_line = (
        " The running game named above is the game in the picture: describe where in it the player is, "
        "and never name a different game."
        if app_name and picture_game_shape() != "in-question-only"
        else ""
    )
    screenshot_rules = (
        f" {vision_priority_line}{running_game_picture_line} {genre_franchise_cue_line} {game_intent_line}"
        if prepared_images
        else ""
    )
    dynamic_block = (
        f"{game_line} {attachment_game_context_line} {attachment_name_context_line} {vdf_context_line} "
        f"{vision_line}{screenshot_rules}\n\n"
    )
    if thin_context:
        dynamic_block += THIN_CONTEXT_HONESTY_CLAUSE
    general_block = (
        BONSAI_SYSTEM_IDENTITY
        + GENERAL_PURPOSE_ASSISTANT_CLAUSE
        + build_bonsai_status_stream_instruction(
            app_name=app_name,
            ask_mode=ask_mode,
            has_images=bool(prepared_images),
            question_snippet=extract_question_snippet_for_prompt(question),
            character_roleplay_on=character_roleplay_on,
        )
    )
    glossary_block = _glossary_clause(glossary_game_title, glossary_terms)
    if courtesy_turn:
        return (
            dynamic_block + general_block + glossary_block + COURTESY_TURN_REPLY_BLOCK
            + build_reply_language_block(reply_language)
        )
    strategy_domain = strategy_domain_guidance or ask_mode == "strategy"
    strategy_kb_relaxed = strategy_domain and _strategy_kb_spoiler_clause_suppressed(
        app_id=app_id,
        app_name=app_name,
        asked_entity=strategy_spoiler_asked_entity,
        title_profile=strategy_title_profile,
    )
    early_stripped = (early_context_suffix or "").strip()
    if followup_subject and _KB_BLOCK_HEADER in early_stripped:
        followup_note = FOLLOWUP_SUBJECT_NOTE_TEMPLATE.format(subject=followup_subject)
        early_stripped = early_stripped.replace(_KB_BLOCK_HEADER, _KB_BLOCK_HEADER + followup_note, 1)
    early_block = f"\n\n{early_stripped}" if early_stripped else ""
    if early_stripped and "Local knowledge base" in early_stripped:
        # On a marked turn, with its switch on, one sentence stands where the order to ground the
        # answer in the cards stood. Every other turn reads byte for byte as before.
        grounding = (
            NOTES_FENCE_LINE
            if NOTES_FENCED_ON and TURN_FLAG_NOTES_DO_NOT_COVER in turn_flags
            else "Ground answers in the attached strategy/compat cards when relevant."
        )
        early_block += (
            f"\n\nKNOWLEDGE BASE (offline corpus): {grounding}\n"
            if strategy_kb_relaxed
            else f"\n\nKNOWLEDGE BASE (offline corpus): {grounding} "
            "Put spoilery walkthrough detail inside a hidden block (opening line exactly ```bonsai-spoiler, "
            "closing ``` on its own line) when the user has not opted in.\n"
        )
        # Structured cards carry labelled lines (Summary / Weak points / Uses /
        # Tips / Phases). Keep those labels in the reply as light bullets so an enemy or item
        # answer has a predictable shape a player can scan mid-fight -- plain markdown on
        # purpose, not a custom UI card.
        #
        # Conditional on the block actually containing a structured card. An unconditional
        # instruction would spend tokens on every knowledge-base Ask, and most of them attach
        # prose cards with nothing to label.
        if any(label in early_stripped for label in _STRUCTURED_CARD_LABELS):
            # "Looks like" joins the list only on a turn whose card has the line, so every other
            # structured turn reads as it always has.
            looks_like = " / Looks like" if "Looks like:" in early_stripped else ""
            early_block += (
                "\nSTRUCTURED CARDS: some attached cards use labelled lines "
                f"(Summary / Weak points / Uses / Tips / Phases{looks_like}). When you draw on one, keep "
                "those labels as short bullets rather than dissolving them into a paragraph, "
                "and drop any label the card does not have.\n"
            )
        # A versus-style note brings the finale rule; every other turn is unchanged.
        if _FINALE_RULE_CARD_RE.search(early_stripped):
            early_block += FINALE_RULE_LINE

    early_block += _honest_unknown_line(turn_flags)
    headline_block = "" if _headline_steps_aside(turn_flags) else build_headline_first_block(user_notes_block)

    placement = knowledge_block_placement if knowledge_block_placement == "late" else "early"

    notes_stripped = (user_notes_block or "").strip()
    notes_block = f"\n\n{notes_stripped}" if notes_stripped else ""

    def _assemble(head: str, rest: str, tail_block: str) -> str:
        """Splice ``early_block`` (the Proton excerpt / knowledge-base cards) either right after
        identity (today's order) or immediately before the tail, per ``placement``. The person's
        notes always go right after identity, ahead of both."""
        if placement == "late":
            return head + notes_block + rest + early_block + tail_block
        return head + notes_block + early_block + rest + tail_block

    hardware_tdp_appendix = (
        "Hardware appendix (apply only when relevant): The Steam Deck APU supports a TDP range of 3-15 watts and "
        "GPU clock of 200-1600 MHz. Never suggest power values outside these hardware limits.\n\n"
        "IMPORTANT: When you recommend or apply a TDP or GPU clock change, you MUST include this exact JSON block in your response:\n"
        '```json\n{"tdp_watts": <int 3-15>, "gpu_clock_mhz": <int 200-1600 or null>}\n```\n'
        "Without this JSON block, the change will NOT be applied. Only include it when actively recommending a change. "
        "If the user did not ask about performance, FPS, TDP, battery tuning, or thermal/power limits, skip Deck power talk "
        "and omit this JSON block."
    )

    # The Quick answer asks for two or three sentences and nothing else, so every order that wants more
    # (the menu, the headline line, the fuller Expert answer, the three screen sizes) is left out below.
    glance = glance_reply_applies(reply_verbosity)
    headline_block = "" if glance else headline_block

    if ask_mode != "strategy":
        ollama_q = user_asks_ollama_bonsai_host_or_latency(question)
        model_policy_q = _user_asks_model_policy_tiers_explainer(question)
        sweet = _user_asks_sweet_spot_tuning(question, app_name)
        gfx = ""
        if not glance and _user_asks_resolution_relevant_performance(question):
            gfx = GRAPHICS_RESOLUTION_EXPERT if ask_mode == "expert" else GRAPHICS_RESOLUTION_SPEED
        troubleshoot = (
            app_name.strip()
            and _user_asks_deck_troubleshooting_or_compat_line(question)
            and not ollama_q
        )
        troubleshoot_compat = _user_asks_deck_troubleshooting_or_compat_line(question) and not ollama_q
        power_topic = user_wants_power_or_performance_topic(question)
        read_tdp = is_current_tdp_read_intent(question)
        middle = (
            (OLLAMA_BONSAI_SETUP_LINE if ollama_q else "")
            + (MODEL_POLICY_TIERS_LINE if model_policy_q else "")
            + (SWEET_SPOT_QAM_LINE if sweet else "")
            + gfx
            + (DECK_TROUBLESHOOT_GAME_SETTINGS_LINE if troubleshoot else "")
        )
        if ollama_q:
            tail = HARDWARE_APPENDIX_SKIPPED_FOR_OLLAMA_TOPIC
        elif troubleshoot_compat and not power_topic and not sweet and not read_tdp:
            tail = HARDWARE_APPENDIX_SKIPPED_FOR_TROUBLESHOOT
        elif power_topic or sweet or read_tdp:
            tail = hardware_tdp_appendix
        else:
            tail = hardware_tdp_appendix
        if glance:
            verbosity_block = build_glance_reply_block(
                question, character_roleplay_on=character_roleplay_on, ask_mode=ask_mode
            )
        elif terse:
            verbosity_block = build_terse_reply_block(
                question, character_roleplay_on=character_roleplay_on, ask_mode=ask_mode
            )
        else:
            verbosity_block = build_reply_verbosity_block(
                reply_verbosity,
                question=question,
                ask_mode=ask_mode,
                character_roleplay_on=character_roleplay_on,
            )
        language_block = build_reply_language_block(reply_language)
        if strategy_domain and ask_mode != "strategy":
            middle += _strategy_spoiler_constitution_compact_block(
                strategy_spoiler_consent,
                asked_entity=strategy_spoiler_asked_entity,
                kb_entity_match=strategy_spoiler_kb_entity_match,
                app_id=app_id,
                app_name=app_name,
                title_profile=strategy_title_profile,
                terse_branch_menu=terse,
                quick_answer=glance,
            )
        middle += build_answer_depth_blocks(question, ask_mode=ask_mode, reply_verbosity=reply_verbosity)
        return _assemble(
            dynamic_block + general_block + glossary_block,
            middle + language_block + headline_block + verbosity_block,
            tail,
        )

    ollama_q = user_asks_ollama_bonsai_host_or_latency(question)
    model_policy_q = _user_asks_model_policy_tiers_explainer(question)
    sweet = _user_asks_sweet_spot_tuning(question, app_name)
    # A question asked for numbers is a power question too, so it is never also told "power was not asked".
    power_topic = user_wants_power_or_performance_topic(question) or sweet
    followup = is_strategy_followup_question(question)
    spoiler_policy = _strategy_spoiler_policy_block(
        strategy_spoiler_consent,
        followup,
        asked_entity=strategy_spoiler_asked_entity,
        kb_entity_match=strategy_spoiler_kb_entity_match,
        app_id=app_id,
        app_name=app_name,
        title_profile=strategy_title_profile,
        include_strategy_ui_fences=not glance,
        quick_answer=glance,
    )
    if followup and (terse or glance):
        # The Terse or Quick rule at the end of the prompt sets the length (Terse also asks for a fresh menu),
        # so the orders below that fight it (a checklist, a cheat section) are not sent.
        length_rule = "QUICK ANSWER" if glance else "TERSE REPLY MODE"
        ends_it = "how long the reply is" if glance else "how long the reply is and what ends it"
        strategy_block = (
            "\n\nSTRATEGY GUIDE MODE (active — follow-up turn):\n"
            f"{spoiler_policy}"
            "The user's message begins with the plugin's branch selection prefix. They already chose where they are stuck.\n"
            "Give direct, controller-first coaching for that exact beat on a Steam Deck (gamepad; short steps; pause-friendly; no PC keyboard assumptions).\n"
            f"The {length_rule} section at the end of this message sets {ends_it}.\n"
        )
    elif followup:
        strategy_block = (
            "\n\nSTRATEGY GUIDE MODE (active — follow-up turn):\n"
            f"{spoiler_policy}"
            "The user's message begins with the plugin's branch selection prefix. They already chose where they are stuck.\n"
            "Give direct, controller-first coaching for that exact beat on a Steam Deck (gamepad; short steps; pause-friendly; no PC keyboard assumptions).\n"
            "Do NOT output a ```bonsai-strategy-branches block on this turn.\n"
            "After coaching prose, emit exactly one ```bonsai-strategy-checklist fenced block with valid JSON "
            "(2–8 short actionable steps; each item needs \"id\" and \"label\") placed **before** the cheat section below. "
            "Use this exact opening fence line (no language tag on the fence name):\n"
            "```bonsai-strategy-checklist\n"
            '{"title":"…","items":[{"id":"1","label":"…"},{"id":"2","label":"…"}]}\n'
            "```\n"
            "The visible coaching text above the checklist should already explain the steps; the JSON title must match that beat.\n"
            f"{format_strategy_checklist_state_block(strategy_checklist_state)}"
            "End your reply with a clearly marked section using this exact markdown heading on its own line:\n"
            "**If you want to cheat…**\n"
            "Under it, give 2–5 CONCRETE solo-player examples (name the glitch, skip, or trick; say roughly how to do it in "
            "short steps). Assume the game may be running through **Steam on Steam Deck** and/or **emulation** (save "
            "states, rewind, fast-forward, practice tools) where that fits—mention Steam Input remaps or emulator menus "
            "when relevant. Do not hand-wave with 'look up cheats online'; each bullet must be actionable. "
            "Do not encourage cheating in multiplayer, competitive, or anti-cheat contexts; no piracy or illegal ROM talk.\n"
            "The **If you want to cheat…** heading and its bullets must be the last characters of your reply — nothing after them.\n"
        )
    elif glance:
        strategy_block = (
            "\n\nSTRATEGY GUIDE MODE (active — first turn):\n"
            f"{spoiler_policy}"
            "You are a patient coach for someone playing on a Steam Deck (assume gamepad). Use plain spoken language; avoid jargon unless you explain it.\n"
            "Infer game title and rough progress from the user's text and any screenshots; state uncertainty honestly.\n"
            "Lead with the note's tactics in plain text — skip the orientation. No menu of choices and no checklist on this reply.\n"
        )
    else:
        strategy_block = (
            "\n\nSTRATEGY GUIDE MODE (active — first turn):\n"
            f"{spoiler_policy}"
            "You are a patient coach for someone playing on a Steam Deck (assume gamepad). Use plain spoken language; short steps; avoid jargon unless you explain it.\n"
            "Infer game title and rough progress from the user's text and any screenshots; state uncertainty honestly.\n"
            # Tactics first, not orientation first. Measured on the 61-question answer
            # set, three runs each, both shapes on the same build with the same checks: facts kept
            # 76.6% -> 79.5%, spoilers hidden when due 77.8% -> 88.9%, a whole question clean on
            # all three runs 60.7% -> 67.2%, and the reply twelve words shorter (103 -> 91) at the
            # same speed. The one thing that got worse was contradictions, 94.4% -> 90.7%, and
            # that is one extra question rather than a spread: both failures are the Pikmin 2 day
            # limit, the topic the model already gets wrong on this build. Maintainer's call, made
            # on those numbers.
            "Lead with the note's tactics in plain text first — skip the orientation — then you MUST end the reply with exactly one fenced block so the UI can show choices. "
            "Do not trail off into unrelated topics before the fence; the branch picker is mandatory on this turn.\n"
            "Use this exact opening fence line (no language tag on the fence name) and valid JSON only inside it (2–8 options, each with \"id\" and short \"label\" the player understands):\n"
            "```bonsai-strategy-branches\n"
            '{"question":"Where are you at in <THIS GAME>?","options":['
            '{"id":"a","label":"<a place early in THIS game>"},'
            '{"id":"b","label":"<a place later in THIS game>"}]}\n'
            "```\n"
            "The example above shows the shape only, with placeholders standing in for real "
            "words — it is not itself a real game, place, or question. Replace every placeholder "
            "with the actual game title, question, and option labels that fit the current game "
            "and conversation; never copy any placeholder text into your reply.\n"
            "Do not use a literal [bonsai-strategy-branches] line or parenthesized / URL-encoded JSON instead of this fence; "
            "the Deck UI reads the fenced block.\n"
            "The visible part above the fence should already ask the same branching question in natural language; the JSON question string must match that intent.\n"
            "The closing ``` of that fence must be the last characters of your reply — no prose, headings, or extra fences after it.\n"
            "Do NOT repeat this branching fence when the user later sends a message starting with [Strategy follow-up].\n"
        )

    if followup:
        if power_topic:
            strategy_tdp_prose = ""
        else:
            strategy_tdp_prose = (
                "\n\nDECK POWER / TDP (strategy follow-up): The branch message is gameplay-focused. "
                "Unless the user explicitly asks about FPS, TDP, watts, GPU MHz, battery drain, or thermal tuning in this message, "
                "do not discuss Deck power limits at length and do not output the ```json TDP recommendation block.\n"
            )
    else:
        if power_topic:
            strategy_tdp_prose = ""
        else:
            strategy_tdp_prose = (
                "\n\nDECK POWER / TDP (strategy first turn): The user did not ask about performance, FPS, TDP, watts, "
                "GPU clock, battery tuning, or thermal limits. Do not open with hardware or power talk. "
                "Do not output the ```json TDP/GPU recommendation block on this reply. Focus on gameplay coaching"
                + (".\n" if glance else " and the branch fence.\n")
            )

    middle = strategy_block + strategy_tdp_prose
    if ask_mode == "strategy" and (not followup or reply_verbosity in ("terse", "glance")):
        progress_block = format_strategy_checklist_state_block(strategy_checklist_state, short=followup)
        if progress_block:
            middle += progress_block

    if ask_mode == "strategy" and not glance and _user_asks_resolution_relevant_performance(question):
        middle += GRAPHICS_RESOLUTION_STRATEGY
    if sweet:
        middle += SWEET_SPOT_QAM_LINE
    if app_name.strip() and _user_asks_deck_troubleshooting_or_compat_line(question) and not ollama_q:
        middle += DECK_TROUBLESHOOT_GAME_SETTINGS_LINE
    if ollama_q:
        middle += OLLAMA_BONSAI_SETUP_LINE
    if model_policy_q:
        middle += MODEL_POLICY_TIERS_LINE
    if (
        not followup
        and not glance
        and not app_name.strip()
        and not app_id
        # "performance overlay" holds the word "performance" but is a question about the overlay,
        # not a tuning ask, so it must not count as a power topic here.
        and not user_wants_power_or_performance_topic(question.lower().replace("performance overlay", ""))
        and not model_policy_q
        and _user_asks_about_deck_itself(question)
    ):
        middle += DECK_ITSELF_NO_GAME_MENU_LINE
    middle += build_answer_depth_blocks(question, ask_mode=ask_mode, reply_verbosity=reply_verbosity)

    tail = ""
    if followup and power_topic:
        tail = "\n\n" + hardware_tdp_appendix
    elif not followup and power_topic:
        tail = "\n\n" if glance else (
            "\n\nTDP JSON ON THIS FIRST STRATEGY TURN: The user asked about performance or power. "
            "If you recommend TDP/GPU changes, output the required ```json ... ``` block on its own lines immediately above "
            "the opening ```bonsai-strategy-branches line. The branch fence remains last; no characters after its closing ```.\n\n"
        )
        tail += hardware_tdp_appendix

    if glance:
        verbosity_block = build_glance_reply_block(
            question, character_roleplay_on=character_roleplay_on, ask_mode=ask_mode
        )
    elif terse:
        verbosity_block = build_terse_reply_block(
            question, character_roleplay_on=character_roleplay_on, ask_mode=ask_mode
        )
    else:
        verbosity_block = build_reply_verbosity_block(
            reply_verbosity,
            question=question,
            ask_mode=ask_mode,
            character_roleplay_on=character_roleplay_on,
        )
    language_block = build_reply_language_block(reply_language)
    return _assemble(
        dynamic_block + general_block + glossary_block,
        middle + language_block + headline_block + verbosity_block,
        tail,
    )


def format_ai_response(
    text: str,
    normalized_attachments: list,
    prepared_images: list,
    attachment_errors: list,
) -> str:
    """Add what went wrong with a picture under the answer, as plain sentences, so a real problem is shown.

    A debug line of attachment counts is never added to the reply -- a caller that wants the
    counts logs them itself (verbose app log only), rather than showing them to the person
    asking. A genuine attachment error is reported in the reply, since that one is not
    decoration.
    """
    response_text = text or "No response text."
    if attachment_errors:
        response_text += "\n\n" + " ".join(attachment_errors)
    return response_text

