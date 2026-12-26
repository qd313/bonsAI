"""Title: Shaping how long and in what language a reply comes back

Purpose: Two of the player's own settings change how a reply reads rather than what it says
-- reply verbosity (Caveman terse, Detailed, or the balanced default) and reply language.
This file writes the instruction blocks for both, plus the one phrase-heuristic that lets a
player override Caveman's terseness for a single question by asking for real depth. It also
writes the block for the Quick answer (length ``glance``): two or three sentences and nothing else.

Used for: Called from ollama_prompts.build_system_prompt on every turn to add these blocks
near the end of the instructions, after the topic call-outs and spoiler policy are decided.

Solves: Keeps the reply-shape rules in one place, separate from what the reply is about, so a
wording change to "how terse is caveman" never has to touch the topic-detection code next to it.

Does not: Decide the reasoning budget or word-count ceiling used for the actual model call --
that lives in ollama_ask_budgets. This file only writes prose instructions the model reads.
"""

import re

_REPLY_VERBOSITY_SHARED = (
    "REPLY VERBOSITY: This block shapes visible coaching prose only (the answer body after the required "
    "<bonsai-status> line — not the status tag itself). Structural topic/mode injects and mandatory fences "
    "(```bonsai-strategy-branches```, ```bonsai-strategy-checklist```, ```json``` TDP blocks, "
    "checklists) take priority. Word caps apply to visible prose only, not fence JSON.\n"
)


# The ten phrases that mean "I want depth". Caveman relaxes on them and so does Terse mode.
DEPTH_PHRASES = (
    "step by step",
    "step-by-step",
    "walkthrough",
    "explain why",
    "in detail",
    "full guide",
    "detailed guide",
    "break it down",
    "tutorial",
    "comprehensive",
)


def user_asks_for_detail_depth(question: str) -> bool:
    """Phrase heuristics: user wants more depth despite Caveman verbosity."""
    q = (question or "").lower()
    return any(n in q for n in DEPTH_PHRASES)


def terse_reply_applies(reply_verbosity: object) -> bool:
    """True when the Reply style slider is on its Terse stop.

    Terse is a stop on the slider, not an Ask mode, so it applies in Speed, Strategy and Expert
    alike. Only the exact saved id counts, so a stray value cannot shorten anyone's answers.
    """
    return reply_verbosity == "terse"


from backend.prompts.reply_language_service import language_display_name
from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX


def build_reply_language_block(reply_language: str) -> str:
    """Hard instruction to reply in the user's configured language."""
    code = (reply_language or "english").strip().lower()
    if not code or code == "english":
        return ""
    label = language_display_name(code)
    return (
        f"\n\nREPLY LANGUAGE ({label}):\n"
        f"You MUST write all user-visible prose in {label}. This overrides the language of the user's question.\n"
        "For fenced JSON blocks (strategy branches, checklists, TDP recommendations): keep fence names, JSON keys, "
        "and option \"id\" values exactly as specified in English; translate only player-facing string values "
        "(\"label\", \"question\", \"title\", and similar).\n"
        "Keep technical tokens in English: Proton, TDP, AppID, file paths, error codes, model names, and hardware units.\n"
    )


# "Headline first". One sentence in the prompt asks the AI to open the answer
# with one short sentence that carries the point, so the reply-ready popup over a game (it shows only the first
# words), a spoken answer and the first thing in the panel are useful by themselves. Nothing is drawn differently;
# only the words change. It sits here, with the other reply-shape rules, rather than in ollama_prompts.py: it shapes
# how the reply reads, not what it is about, and the one switch below turns it off completely. It is the house
# style, not a setting: on, the maintainer's call after the answer test (more first
# sentences stand alone; a little of an ending can slip out on story questions).
HEADLINE_FIRST_ON = True
HEADLINE_FIRST_LINE = (
    "HEADLINE FIRST: After the status line, open the answer with one short sentence that tells the player the main "
    "thing to do or know, plain enough to make sense if it is all they read and giving away no spoiler, late boss "
    "or ending; then go on with the answer exactly as you would have, keeping every detail from the notes."
)


# Words and phrases that mean "a note about how my answers open or are shaped". When one of the
# notes picked for a turn holds one, that turn leaves the Headline sentence out, so the note decides and the house
# style steps aside. Asking the AI to choose between the note and the sentence did not work on the answer test (the
# note won about one answer in five); with no sentence no answer opened with a one-line summary. The list is plain
# on purpose and matched on whole words, with no model call. A false match only costs that one person the house
# opening, on turns where one of their own notes mentions one of these words.
OPENING_NOTE_PHRASES = (
    "summary",
    "summarise",
    "summarize",
    "headline",
    "tl;dr",
    "tldr",
    "first line",
    "first sentence",
    "opening line",
    "full answer",
    "short answer",
    "get to the point",
    "no intro",
)
_OPENING_NOTE_RE = re.compile(
    r"(?<!\w)(?:" + "|".join(r"\s+".join(re.escape(w) for w in ph.split()) for ph in OPENING_NOTE_PHRASES) + r")(?!\w)",
    re.IGNORECASE,
)


def notes_ask_about_the_opening(user_notes_block: str) -> bool:
    """Does any note line in the turn's notes block (the lines that start with "- ") hold a phrase from the list?

    The block's own heading line is never looked at, only the person's notes.
    """
    for line in (user_notes_block or "").splitlines():
        if line.startswith("- ") and _OPENING_NOTE_RE.search(line[2:]):
            return True
    return False


def build_headline_first_block(user_notes_block: str = "") -> str:
    """The Headline-first sentence as its own paragraph, or nothing while the switch is off.

    Also nothing on a turn whose picked notes ask about how an answer opens (``user_notes_block`` is the same block
    ``pick_notes_for_turn`` made for the turn): the person's note decides.
    """
    if not HEADLINE_FIRST_ON or notes_ask_about_the_opening(user_notes_block):
        return ""
    return f"\n\n{HEADLINE_FIRST_LINE}\n"


def build_terse_reply_block(
    question: str, *, character_roleplay_on: bool = False, ask_mode: str = "speed"
) -> str:
    """The Terse stop: about 40 words, then a menu of ways to go deeper, in any Ask mode.

    Wording only. Nothing counts words, trims a reply or asks again; the cost of that choice (a
    cap that is a tendency, not a guarantee) is written up in docs/roadmap-details.md. This takes
    the place of the Reply style block entirely (the Terse stop is the slider's stop, so no other
    stop's length block is sent with it), and a
    character keeps picking the words but within the same cap (the reverse of how Caveman steps
    aside for a character). The menu is the existing ``bonsai-strategy-branches`` fence, asked for
    on every reply, first turn or follow-up. A Strategy first turn already has its own branch menu
    (the Strategy section says so), so there this block points at that one instead of asking for a
    second; a Strategy follow-up gets the fresh-topics menu asked for here.
    """
    mode = ask_mode if ask_mode in ("strategy", "expert") else "speed"
    is_followup = (question or "").lstrip().startswith(STRATEGY_FOLLOWUP_PREFIX)
    if user_asks_for_detail_depth(question):
        cap = (
            "The player asked for depth, so the 40-word cap is loosened for this one reply: use as "
            "many sentences or bullets as the answer needs, up to about ten, still answer-first, "
            "still no filler. No sentence over 15 words.\n"
        )
    else:
        cap = (
            "Write at most 40 words in total before the menu: two or three short sentences, and stop as soon as the question is answered. "
            "Lead with the answer; no greeting, no recap, no offer to help further. "
            "No sentence over 15 words.\n"
        )
    voice = ""
    if character_roleplay_on:
        voice = (
            "A character voice is active: keep the character's words and manner, but the cap above "
            "still applies. The character does not get extra lines.\n"
        )
    followup = ""
    if is_followup:
        followup = (
            "This message is a menu choice: the player picked a topic from the menu and wants to go "
            "deeper on exactly that. Give the lines for that topic, then a fresh menu with new options "
            "(do not repeat the old ones). Ignore anything in the message that asks for a cheat section, "
            "a longer coaching answer or a checklist.\n"
        )
    if mode == "strategy" and not is_followup:
        menu = (
            "MENU: End the reply with the one branch menu the STRATEGY GUIDE MODE section above asks for, "
            "in the fence format it gives (2-4 options). That is the only menu; do not add a second. "
            "If you also need a ```json TDP block, put it immediately above the menu. The closing ``` of "
            "the menu must be the last characters of your reply.\n"
        )
    else:
        menu = (
            "MENU: End EVERY reply, including a follow-up to an earlier menu choice, with exactly one "
            "fenced menu so the player can go deeper by pressing a choice. Use this exact opening fence "
            "line (no language tag on the fence name) and valid JSON only inside it (2-4 options, each with "
            "\"id\" and a short \"label\" that names a topic about THIS answer the player may want next):\n"
            "```bonsai-strategy-branches\n"
            '{"question":"<a short question about what to dig into next>","options":['
            '{"id":"a","label":"<a topic to go deeper on>"},'
            '{"id":"b","label":"<another topic to go deeper on>"}]}\n'
            "```\n"
            "The example shows the shape only, with placeholders standing in for real words; replace every "
            "placeholder with real text for this answer and never copy placeholder text into your reply. "
            "If you also need a ```json TDP block, put it immediately above the menu. The closing ``` of "
            "the menu must be the last characters of your reply.\n"
        )
    return (
        f"\n\nTERSE REPLY MODE ({mode.capitalize()}):\n"
        f"{cap}"
        "This limits what you WRITE, not how hard you think: reason, and read any screenshot, as "
        "carefully as you need, then compress. A screenshot question gets the same cap.\n"
        "It overrides the REPLY STYLE setting and any other wording about length or thoroughness.\n"
        f"{voice}"
        "Not counted toward the words: fenced panels (the menu below, a ```json TDP block, "
        "```bonsai-cite```, ```bonsai-spoiler```), code blocks and file paths.\n"
        "Auto-clarity: for irreversible or destructive warnings (delete, wipe, format, remove "
        "prefix/compatdata), write that warning in clear normal prose outside the cap, then go back "
        "to the cap.\n"
        "Do NOT write a ```bonsai-strategy-checklist block.\n"
        f"{followup}"
        f"{menu}"
    )


def glance_reply_applies(reply_verbosity: object) -> bool:
    """True when this turn's length is ``glance``, the Quick answer.

    It is not a stop on the Reply style slider and it is not ``short`` (the settings read that word as
    Caveman). Only the exact id counts, so a stray value cannot shorten anyone's answers.
    """
    return reply_verbosity == "glance"


def build_glance_reply_block(
    question: str, *, character_roleplay_on: bool = False, ask_mode: str = "speed"
) -> str:
    """The Quick answer: two or three short sentences, the thing to do first, and nothing else.

    Wording only, like the Terse block: nothing counts sentences or trims a reply. Unlike Terse it
    asks for no menu of choices and no list, and words like "step by step" do not loosen it: Quick is
    what was chosen, and the longer answer is a different length. A warning about losing files is
    kept even when it makes one sentence more.
    """
    mode = ask_mode if ask_mode in ("strategy", "expert") else "speed"
    voice = ""
    if character_roleplay_on:
        voice = (
            "A character voice is active: keep the character's words and manner, but the limit above "
            "still applies. The character does not get extra sentences.\n"
        )
    followup = ""
    if (question or "").lstrip().startswith(STRATEGY_FOLLOWUP_PREFIX):
        followup = (
            "This message is a menu choice: answer about exactly the topic the player picked. Ignore anything "
            "in the message that asks for a cheat section, a longer coaching answer or a checklist.\n"
        )
    return (
        f"\n\nQUICK ANSWER ({mode.capitalize()}):\n"
        "After the status line, write two or three short sentences, then stop. The status line is not one of them "
        "and is not the answer, so the answer comes after it. The first sentence is the one thing the player "
        "should do first, or the direct answer to what they asked. No greeting, no recap, and no sentence about "
        "what you are doing or about to do. Keep each sentence under 20 words.\n"
        "Plain sentences only: no list, no numbered or bulleted steps, no checklist, no title or heading, "
        "no menu of choices, no offer to help further.\n"
        "This limits what you WRITE, not how hard you think: read any screenshot as carefully as you need.\n"
        "It overrides the REPLY STYLE setting and any other wording about length, thoroughness, sections "
        "or labelled card lines.\n"
        f"{voice}"
        f"{followup}"
        "Not counted as sentences: a ```json TDP block, ```bonsai-cite```, ```bonsai-spoiler```, code blocks "
        "and file paths. Still add the ```json TDP block when you recommend a power or clock value, because "
        "it is what applies it.\n"
        "Auto-clarity: if the player asks about, or you suggest, anything that would delete or overwrite saves "
        "or other files (delete, wipe, format, factory reset, remove a prefix or compatdata folder), say in its "
        "own plain sentence what is lost and to back it up first. Never leave that warning out to stay short.\n"
    )


def build_reply_verbosity_block(
    reply_verbosity: str,
    *,
    question: str,
    ask_mode: str,
    character_roleplay_on: bool = False,
) -> str:
    """Inject Caveman/Detailed prose coaching; balanced returns empty (shipped behavior).

    Caveman replaces legacy Short. When AI character roleplay is on, Caveman inject is skipped
    so character voice wins. Legacy settings value ``short`` is treated as caveman.
    """
    v = (reply_verbosity or "balanced").strip().lower()
    if v == "short":
        v = "caveman"
    if v == "balanced" or v not in ("caveman", "detailed"):
        return ""

    shared = _REPLY_VERBOSITY_SHARED
    _ = ask_mode  # reserved for per-mode overrides later

    if v == "caveman":
        # Character voice wins: skip caveman grammar coaching entirely.
        if character_roleplay_on:
            return ""
        relax = ""
        if user_asks_for_detail_depth(question):
            relax = (
                "The user asked for depth: you may add one short extra section after the direct answer, "
                "still bullet-first and still caveman-terse.\n"
            )
        return (
            f"\n\n{shared}"
            "CAVEMAN REPLY STYLE: Speak terse like smart caveman. Keep full technical accuracy. Only fluff dies.\n"
            "Drop articles (a/an/the), filler (just/really/basically/actually/simply), pleasantries, and hedging. "
            "Fragments OK. Prefer short synonyms (big not extensive, fix not implement a solution). "
            "No decorative emoji. Never invent abbreviations. Technical terms stay exact "
            "(Proton, TDP, AppID, file paths, error codes, model names). "
            "Never drop not/never/no/only/except — meaning flips worse than any brevity. "
            "Numbers and units exact. Code blocks and mandatory fence JSON unchanged.\n"
            "Pattern: [thing] [action] [reason]. [next step].\n"
            "Never name or announce this style. No self-reference like caveman mode.\n"
            "Auto-clarity: for irreversible or destructive warnings (delete, wipe, format, remove prefix/compatdata), "
            "use clear normal prose for that warning, then resume caveman after.\n"
            "Stop when the direct answer is complete. Reinforce answering concisely (identity clause above).\n"
            f"{relax}"
        )

    roleplay_note = ""
    if character_roleplay_on:
        roleplay_note = (
            "When character brevity conflicts with this verbosity setting, prioritize paragraph depth "
            "for the main answer body.\n"
        )
    return (
        f"\n\n{shared}"
        "DETAILED REPLY STYLE: Use paragraphs with rationale and context; soft cap ~500 words on visible prose "
        "unless the user explicitly asks for more. If the identity clause says 'concisely', this block overrides "
        "for main answer prose. If running out of generation budget, finish the direct answer first, then trim rationale.\n"
        f"{roleplay_note}"
    )
