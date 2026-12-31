"""Title: Running one Ask question, start to finish

Purpose: This file is the whole journey of one Ask question, from the moment it arrives to the
moment a reply is ready to show. It decides whether the question can be answered instantly by a
local shortcut, or must be refused outright (no permission, blocked by the safety filter); if
neither, it gathers everything the AI might need — Proton/Steam log excerpts for a troubleshooting
question, a search of the local knowledge base, the Deck's current power setting — packs that into
a budget, sends the question and its gathered context to the AI, and then cleans up the reply
(pulls out any power-setting suggestion, runs a safety check, appends a short footer noting when
the knowledge base had nothing useful). Along the way it also builds the Show details record for
whichever path the question actually took.

Used for: Called for every game Ask, by the same-tab flow and by the background flow that keeps
answering while a person has moved to a different tab.

Solves: One place that owns the full question-to-answer journey — the local shortcuts, the
knowledge-base search, the safety checks, the power-setting reading — so main.py just calls this
and does not have to know the shape of any of it.

Does not: Decide what a question the screen can ask is named, or manage the background poll loop
that keeps an Ask alive after the person switches tabs — both live in main.py and the background-job
file.

The attached-notes parsing, log fields and live publish live in kb_attached_notes.py,
imported back in here so every name still reads as part of this module.

How it works:

    question in
       |
       +-- a fast local command? ------------> answered right away, no AI call
       |
       +-- a screenshot with no permission? -> refused, no AI call
       |
       +-- blocked by the safety filter? ----> refused, no AI call
       |
       v
    gather what the AI might need
    (Proton/Steam logs, a knowledge-base search, the Deck's current power setting)
       |
       v
    send the question, with that context attached, to the AI
       |
       v
    clean up the reply
    (pull out any power-setting suggestion, run the safety check,
     add a short footer if the knowledge base had nothing useful)
       |
       v
    answer back, with a Show details record attached

1. Three shortcuts are checked first, each one able to end the whole thing early: a fast local
   command the safety filter already recognised, a screenshot attached without the right
   permission turned on, or a question the safety filter blocks outright. Any of the three
   returns straight away without ever reaching the AI.
2. If none of those apply, the roleplay character voice is resolved (or reused, if the caller
   already resolved it, so the "surprise me" pick is never rolled twice for one question — see
   the note on `run_game_ai_request()` itself for why that matters).
3. Proton/Steam log excerpts are collected when the question reads as troubleshooting and the
   permission is on. The local knowledge base is searched when it looks worth searching,
   including carrying over the subject of a very recent Strategy or Expert question so a bare
   follow-up like "what about her second phase" still finds the right note.
4. Everything gathered is packed into one context block against a size budget — Proton logs get
   first claim on the budget, so a large log excerpt can crowd out a knowledge-base note. Whether
   the knowledge base counts as "attached" for Show details is only decided after this packing
   step, not before, so a note that got crowded out is never shown as having reached the AI.
5. Whether this question is about the Deck's current power setting is worked out, and if so the
   current setting is read before the question goes out, so the AI can answer using the real
   number instead of guessing.
6. The question, with everything gathered, is sent to the AI. Once a reply comes back: any
   power-setting suggestion in it is pulled out and the raw text describing it is removed from
   what the person reads (the suggestion is never applied automatically — Ask only ever
   suggests); the finished reply is run through the safety check for dangerous advice; and up to
   one of two short footers may be appended noting that the notes had nothing, or nothing close,
   for this question (the two are mutually exclusive by construction — see the comment where
   they are appended in this file for exactly why).
7. A Show details record is built for this turn and saved, and the final answer is handed back.

Where each step lives (each file's own header says what it needs and hands back): the three early
exits in ask_early_returns.py; the chat, the game and the follow-up wording in ask_turn_facts.py;
the game's logs in ask_game_logs.py; the power facts in ask_power_facts.py; what the question names
and the spoiler profile in ask_spoiler_rules.py; the power suggestion, the ending cover, the safety
notice and the quiet checker in ask_answer_cleanup.py; the failure reply in ask_turn_result.py. The
notes search, the follow-up memory, the question to the AI, the Show details record and the final
result stay in this file: the tests replace names here, and the last three each read too many of the
turn's values to hand over cleanly.

Gotchas:
- The whole thing is wrapped in one try/except. Anything unexpected inside still returns a
  normal-shaped reply — a plain "something went wrong" message plus its own Show details record
  — rather than an exception a caller has to guard against separately.
- The dict this returns has to keep the same field names (success, response, applied, the
  disclosure fields, and so on) that main.py and the screen already expect — a renamed or
  dropped field here breaks a reader on the other side of that boundary, not just this file.
"""

from __future__ import annotations

import asyncio
import time
from dataclasses import replace
from typing import Any, NamedTuple, Optional

import decky

from backend.characters.ai_character_service import spy_lying_mode_active
from backend.chats import chat_turn_recorder
from backend.chats.chat_own_game_title import chat_own_game_title, text_resolved_title_for_turn
from backend.notes.user_note_offer import note_offer_for_question
from backend.notes.user_notes_for_ask import notes_for_ask
from backend.knowledge import kb_followup_memory
from backend.ollama import ollama_game_unload, ollama_keep_alive_rule
from backend.knowledge.kb_achievement_notes import notes_about_the_achievement, with_left_out_names
from backend.knowledge.kb_notes_footers import append_kb_notes_footers
from backend.knowledge.kb_notes_turn_flags import notes_for_the_ai, prompt_turn_flags
from backend.prompts.ollama_prompts import (
    extract_strategy_asked_entity,
    kb_card_names,
    user_consents_strategy_spoilers,
)
from backend.ask.ask_early_returns import refuse_or_answer_early
from backend.ask.ask_turn_facts import (
    chat_and_game_of_this_turn,
    GameOfTurn,
    follow_up_and_character_of_this_turn,
    shortcut_name_from_pictures,
)
from backend.ask.ask_game_logs import collect_game_logs
from backend.ask.ask_boss_list import mark_listed_notes, names_for_a_boss_list
from backend.ask.ask_answer_cleanup import (
    check_the_finished_answer,
    take_out_power_suggestion_and_cover_ending,
)
from backend.ask.ask_power_facts import power_facts_of_this_turn
from backend.ask.asked_achievement import achievement_block, achievement_for_request, achievement_search_words
from backend.ask.ask_spoiler_rules import spoiler_rules_for_turn, what_the_question_names
from backend.ask.ask_earlier_subject_covers import names_with_the_chats_earlier_subject
from backend.ask.ask_turn_result import error_result
from backend.ask import picture_guess, stopped_answer_details
from backend.ask.kb_turn_transparency import record_kb_turn_facts
from backend.ask.live_lines_above import publish_lines_above
from backend.answer.proton_data_advice import proton_data_fact_block, question_is_about_proton_data
from backend.answer.response_verify import (
    HIDDEN_WORDS,
    cover_named_spoilers,
    cover_thinking_text,
    drop_branch_menu_copying_the_worked_example,
)
from backend.characters.spy_confession_service import parse_spy_lies_tag
from backend.strategy.strategy_guide_parse import is_strategy_followup_question
from backend.spoilers.ending_question_cover import ASKED_FOR_THE_ENDING
from backend.spoilers.step_list_names import step_list_without_protected_names
from backend.spoilers.button_names import neutralize_protected_names_in_branch_menu
from backend.knowledge.knowledge_base_service import (
    kb_coverage_to_transparency,
    resolve_title_from_question,
    retrieve_knowledge_context,
    should_retrieve_knowledge,
    stack_context_blocks,
    summarize_kb_coverage,
)
# Parsing the attached-notes text block back into per-card records, the app-activity log
# fields for a knowledge-base search, and the live-snapshot publish -- live in their own file.
# Imported here, not just called qualified, so every name below stays reachable at
# `game_ai_request.<name>` for the tests and callers that already reach it that way.
from backend.knowledge.kb_attached_notes import (
    _parse_kb_attached_notes,
    _publish_kb_attached_notes_live,
    kb_choice_log_line,
    mark_spoiler_protected_notes,
    names_only_notes,
)
from backend.spoilers.spoiler_risk_service import build_spoiler_risk_signals
from backend.spoilers.named_earlier import beside_the_typed, names_typed, telling_the_screen, typed_earlier
from backend.answer.auto_mode_chip import auto_pick_for_request
from backend.ask.answer_plan import AnswerPlan
from backend.answer.transparency_service import (
    build_knowledge_base_transparency,
    build_ollama_route_snapshot,
    transparency_snapshot_for_chat_slot,
)

logger = decky.logger


def _chat_own_game_title(settings: dict, chat: dict) -> str:
    """The chat's own game (body in chat_own_game_title.py); the resolver is read here at call time."""
    return chat_own_game_title(settings, chat, resolve_title_from_question)


class _SearchWords(NamedTuple):
    """``kb_memory_eligible``: this turn may store and recall a subject. ``question_for_kb_search``:
    the words the notes search uses. ``followup_subject_for_prompt``: the remembered subject a bare
    follow-up carries on from (blank otherwise). ``finish3_prev_turn_block``: the previous turn's
    question and trimmed answer as a reminder for the AI (blank otherwise)."""

    kb_memory_eligible: bool
    question_for_kb_search: str
    followup_subject_for_prompt: str
    finish3_prev_turn_block: str


async def _follow_up_memory_before_the_search(
    plugin: Any,
    settings: dict,
    ask_mode: str,
    kb_domain: str,
    question_is_courtesy_or_junk: bool,
    question_for_retrieval: str,
    game: GameOfTurn,
    chat_id: str,
) -> _SearchWords:
    """The words to search the notes with, and what a bare follow-up carries on from.

    Needs the search's domain (``strategy``, ``compat`` or empty) and whether the question is a
    thank-you or off-topic. Only Strategy and Expert turns recall a subject. When the library is off,
    or the question is a troubleshooting one, this chat's remembered subject is cleared instead.
    """
    app_id, app_name, text_resolved_title = game.app_id, game.app_name, game.text_resolved_title
    # Follow-up memory, step one. A bare follow-up ("what about her second phase") carries
    # none of the previous turn into the search on its own -- there is no argument that
    # could. Strategy and Expert only; a troubleshooting question neither stores a subject
    # nor picks one up, and turning the library off clears whatever was remembered. This
    # only ever changes the words handed to the search -- question_for_model, and so
    # what the person and the model see, is untouched.
    kb_ask_mode = (ask_mode or "speed").strip().lower()
    kb_memory_eligible = kb_ask_mode in ("strategy", "expert") and not question_is_courtesy_or_junk
    question_for_kb_search = question_for_retrieval
    # The model still answered about a different, better-matching note even once the
    # right one was ranked first, so the exact turn this augments the search words on is
    # also the only turn the built prompt gets told which thing the question is carrying on
    # from -- see ollama_prompts.build_system_prompt's `followup_subject`. Blank everywhere
    # else, including the question the person and the model see, which never changes here.
    async def _forget_this_chats_subject() -> None:
        """The library is off, or this question is troubleshooting -- either way this chat
        keeps no remembered subject going forward. Only saves to the chat's own file when
        there was actually something to clear."""
        had_one = bool(chat_id) and kb_followup_memory.snapshot(chat_id) is not None
        kb_followup_memory.forget(chat_id=chat_id)
        if had_one:
            await chat_turn_recorder.save_chat_subject(plugin, chat_id, None)

    followup_subject_for_prompt = ""
    # Set below when send_prev_qa_enabled() has something to send, but not spliced into
    # question_for_model until right before the ask_ollama call (the step in run_game_ai_request
    # that adds ``finish3_prev_turn_block``) -- after strategy_spoiler_asked_entity,
    # spoiler_risk_signals and the person's own spoiler consent are all read off
    # question_for_model. Splicing it in here would let the previous turn's own boss name (a
    # system reminder, not anything the person typed) be picked up by
    # extract_strategy_asked_entity as if the person had named it themselves on *this* turn --
    # unfencing spoilers nobody asked to unfence. Guarded by
    # FollowupMemoryPromptSubjectWiringTests.test_the_remembered_subject_never_reaches_the_spoiler_consent_kwargs.
    # build_previous_turn_context_block's own template already says "a system reminder, not
    # something the user typed"; the code has to actually keep it out of the person's-own-words
    # checks too, not just say so in the prompt.
    finish3_prev_turn_block = ""
    if settings.get("use_local_knowledge_base") is not True:
        await _forget_this_chats_subject()
    elif kb_domain == "compat":
        await _forget_this_chats_subject()
    elif kb_memory_eligible and kb_domain == "strategy":
        remembered_subject = kb_followup_memory.recall(
            app_id=app_id,
            app_name=app_name,
            text_resolved_title=text_resolved_title,
            chat_id=chat_id,
        )
        if remembered_subject and not extract_strategy_asked_entity(question_for_retrieval):
            question_for_kb_search = kb_followup_memory.augment_search_words(
                question_for_retrieval, remembered_subject=remembered_subject
            )
            followup_subject_for_prompt = remembered_subject
            # On unless send_prev_qa_enabled() is turned off: hand the model the previous turn's
            # own question and a trimmed copy of its answer, on the same bare-follow-up turn the
            # subject note above is carried on. Computed here, spliced into question_for_model
            # later -- see the comment on finish3_prev_turn_block above for why.
            if kb_followup_memory.send_prev_qa_enabled():
                prev_question, prev_answer = kb_followup_memory.recall_previous_turn(
                    app_id=app_id,
                    app_name=app_name,
                    text_resolved_title=text_resolved_title,
                    chat_id=chat_id,
                )
                finish3_prev_turn_block = kb_followup_memory.build_previous_turn_context_block(
                    prev_question, prev_answer
                )
    return _SearchWords(
        kb_memory_eligible, question_for_kb_search, followup_subject_for_prompt, finish3_prev_turn_block
    )


async def _remember_what_this_turn_was_about(
    plugin: Any,
    game: GameOfTurn,
    chat_id: str,
    kb_domain: str,
    question_is_courtesy_or_junk: bool,
    kb_memory_eligible: bool,
    strategy_spoiler_asked_entity: str,
    kb_text: str,
    held_or_carried: bool,
) -> None:
    """Store the subject of this turn for the chat's next follow-up, and save the chat when that changed.

    Needs the thing the question names (or the top note's name when it names none) and whether the
    notes were held back from the AI this turn or on a turn it carries on from. A thank-you or an
    off-topic question changes nothing; neither does a turn that is not a Strategy search.
    """
    app_id, app_name, text_resolved_title = game.app_id, game.app_name, game.text_resolved_title
    # Follow-up memory, step one: remember this question's named thing (or, failing that,
    # the top attached note's own name) for the *next* Strategy/Expert question about this
    # game -- never during a troubleshooting question or Speed, gated the same way the
    # search-words augmentation in ``_follow_up_memory_before_the_search`` is. A Speed game question stores no
    # subject but does clear the held-back mark, and a held-back or carried turn sets it;
    # record_turn says when the chat's saved record changed, so every clear is saved too.
    if kb_domain == "strategy" and not question_is_courtesy_or_junk:
        # A held-back note never reached the AI, so its name is not what the turn was about.
        followup_subject = (strategy_spoiler_asked_entity or (
            "" if held_or_carried else next(iter(kb_card_names(kb_text)), "")
        )) if kb_memory_eligible else ""
        if kb_followup_memory.record_turn(
            app_id=app_id,
            app_name=app_name,
            text_resolved_title=text_resolved_title,
            subject=followup_subject,
            chat_id=chat_id,
            held_back=kb_memory_eligible and held_or_carried,
        ) and chat_id:
            await chat_turn_recorder.save_chat_subject(
                plugin, chat_id, kb_followup_memory.snapshot(chat_id)
            )


async def run_game_ai_request(
    plugin: Any,
    question: str,
    pc_ip: str,
    app_id: str = "",
    app_name: str = "",
    attachments: Optional[list] = None,
    ask_mode: str = "speed",
    spoiler_consent: bool = False,
    token_stream_request_id: Optional[int] = None,
    strategy_checklist_state: Optional[dict] = None,
    reply_followup: Optional[dict] = None,
    roleplay_meta: Any = None,
    question_for_display: str = "",
    answer_plan: Optional[AnswerPlan] = None,
) -> dict:
    """Run one full ask lifecycle, including Ollama call timing and optional TDP application.

    ``question_for_display``: the friendly caption the caller already worked out for this turn,
    when it differs from ``question`` itself -- e.g. a branch pick sends
    ``"[Strategy follow-up] I'm at: …"`` but the caller (``start_background_game_ai`` in
    background_ask_rpc.py) already has ``"I'm at: …"`` on hand, the same text the saved turn header shows. Preferred over the
    plain sanitized text (``question_for_retrieval``) everywhere a person-facing quote is built --
    the live progress line and the saved "text_after_sanitizer" field -- so neither shows internal
    plumbing such as the "[Strategy follow-up]" marker. Blank when the caller has nothing better
    than the sanitized text, which is the same as not passing it at all.

    ``answer_plan``: how this answer is made (answer_plan.py), decided when the question arrived. ``ask_mode``
    already is its mode. None for a screen that sends no Auto or Quick: the old settings count.

    ``roleplay_meta`` is a pre-resolved ``build_roleplay_system_suffix_meta`` result. The
    background Ask path resolves it at accept time so the opening thinking blurb can be composed
    before this task starts, and passes it here so the character is picked exactly once per Ask --
    ``ai_character_random`` calls ``random.choice``, so resolving twice could put a deadpan blurb
    in front of a witty reply. The foreground path passes nothing and resolves below.
    """
    start = time.time()
    app_context = "active" if app_id else "none"
    ollama_keep_alive_rule.note_game_running(bool(app_id))  # a game runs iff the screen sent its id; before it may be set aside
    plugin_class = type(plugin)
    note_offer = None  # worked out before the AI answers, so a failed answer still carries it
    try:
        logger.info(
            "run_game_ai_request: host=%s game=%r appid=%s question_len=%d",
            pc_ip,
            app_name,
            app_id,
            len(question),
        )

        settings = await plugin.load_settings()
        if settings.get("latency_timeouts_custom_enabled") is True:
            request_timeout_seconds = int(
                settings.get("request_timeout_seconds", plugin_class.DEFAULT_REQUEST_TIMEOUT_SECONDS)
            )
        else:
            request_timeout_seconds = plugin_class.DEFAULT_REQUEST_TIMEOUT_SECONDS

        atts = attachments or []
        early_result, lane = await refuse_or_answer_early(
            plugin, settings, question, pc_ip, app_id, app_name, atts, start, logger
        )
        if early_result is not None:
            return early_result
        question_for_model = lane.text
        # Retrieval searches the user's actual words. question_for_model gets a follow-up
        # header (added by follow_up_and_character_of_this_turn in ask_turn_facts.py), and
        # _fts_match_query keeps only a bounded number of tokens, so searching it would search
        # "REPLY FOLLOW UP CONTEXT The user is refining their previous Ask ..." — boilerplate
        # identical on every follow-up, and nothing of what was asked. The model still receives
        # the header; the index does not.
        question_for_retrieval = lane.text
        # Prefer the caller's own friendly caption (a branch pick's "I'm at:
        # …", the same text the saved turn header shows) over the plain sanitized text for
        # anything a person reads back as "the question" -- see the ``question_for_display``
        # entry in this function's docstring for why.
        effective_display_question = question_for_display.strip() or question_for_retrieval

        active_rid, request_chat, app_id, app_name, named_story_game, title_text = chat_and_game_of_this_turn(
            plugin, question_for_retrieval, reply_followup, app_id, app_name, logger
        )
        app_context = "active" if app_id else "none"

        question_for_model, preferred_model, chat_id, rp_meta = follow_up_and_character_of_this_turn(
            question_for_model, reply_followup, request_chat, settings, ask_mode, roleplay_meta
        )

        proton_attachment_text, proton_log_transparency = await collect_game_logs(
            plugin, settings, question_for_model, app_id, app_name, ask_mode, active_rid, rp_meta
        )

        shortcut_name = shortcut_name_from_pictures(atts)

        # With nothing running, a title the question names is the only way into the
        # strategy corpus. Resolved only when Steam gives us neither an AppID nor a name, so a
        # running game always wins -- a question mentioning Portal 2 while Hades is open is
        # still an Ask about Hades. Resolved before the coverage summary that follows (not after
        # it): a question-named game has to reach that check too, or the honesty
        # lines can never fire for the one case where a person is most likely leaning on the
        # model's own memory instead of a real note -- see summarize_kb_coverage's own comment
        # on why "nothing running" and "a game only named in the question" are different facts.
        text_resolved_title = ""
        if not str(app_id or "").strip() and not str(app_name or "").strip():
            # The title the question names, else the chat's own game; the rule
            # and its log lines live in chat_own_game_title.py. Still loses to a running game.
            text_resolved_title = text_resolved_title_for_turn(
                settings, title_text, request_chat, resolve_title_from_question, logger
            )

        kb_coverage_transparency = kb_coverage_to_transparency(
            summarize_kb_coverage(
                settings,
                app_id=app_id,
                app_name=app_name,
                shortcut_name=shortcut_name,
                text_resolved_title=text_resolved_title,
            )
        )

        # The person's own notes for this game, picked before the knowledge-base search.
        user_notes = await notes_for_ask(plugin, app_id, app_name or text_resolved_title)
        if user_notes.attached or user_notes.off_count:
            publish_lines_above(plugin, active_rid, **user_notes.record())
        note_offer = note_offer_for_question(
            question_for_retrieval, app_id=app_id, app_name=app_name, resolved_title=text_resolved_title
        )

        kb_transparency = build_knowledge_base_transparency(
            attached=False,
            trust_tier="",
            sources=[],
            notes="",
            timing_ms={},
            kb_domain="",
        )
        kb_text = ""
        kb_result = None
        kb_survived = False
        notes_for_covers = ""  # every note found, when an achievement leaves some out

        should_kb, kb_domain = should_retrieve_knowledge(
            use_local_knowledge_base=settings.get("use_local_knowledge_base") is True,
            ask_mode=ask_mode,
            question=question_for_retrieval,
            app_id=app_id,
            app_name=app_name,
            text_resolved_title=text_resolved_title,
        )
        # A thank-you or an off-topic question ("thank you very much", "what
        # time is it") is not about the game. It searches no notes, carries no remembered subject
        # and no previous answer, and leaves the remembered subject exactly as it was, so the
        # next real follow-up still means the boss asked about before.
        question_is_courtesy_or_junk = kb_followup_memory.is_courtesy_or_junk_phrase(question_for_retrieval)
        should_kb = should_kb and not question_is_courtesy_or_junk

        kb_memory_eligible, question_for_kb_search, followup_subject_for_prompt, finish3_prev_turn_block = (
            await _follow_up_memory_before_the_search(
                plugin, settings, ask_mode, kb_domain, question_is_courtesy_or_junk, question_for_retrieval,
                GameOfTurn(app_id, app_name, text_resolved_title, named_story_game), chat_id,
            )
        )
        # A press on a missing achievement: a new subject of its own, searched by what Steam says it asks for.
        achievement = achievement_for_request(plugin, token_stream_request_id)
        if achievement:
            question_for_kb_search = achievement_search_words(achievement)
            followup_subject_for_prompt = finish3_prev_turn_block = ""

        # With the switch on, a Strategy picture turn asks the picture model what it sees first; its words join the search words only (picture_guess.py).
        question_for_kb_search, picture_guess_stopped = await picture_guess.add_picture_guess_words(plugin, settings, atts, pc_ip, preferred_model, ask_mode, question_for_kb_search, should_kb, kb_domain)
        if should_kb and not picture_guess_stopped:
            if isinstance(active_rid, int) and hasattr(plugin, "_publish_thinking_phase_key"):
                plugin._publish_thinking_phase_key(
                    active_rid,
                    "searching_kb",
                    app_name=app_name,
                    ask_mode=ask_mode,
                    question=question_for_model,
                    character_enabled=bool(settings.get("ai_character_enabled")),
                    character_preset_id=rp_meta.resolved_preset_id,
                )

            def _retrieve_kb():
                return retrieve_knowledge_context(
                    settings,
                    # The looser searches of Strategy and Expert attach the game's final fight to "Pit Boss".
                    ask_mode="speed" if achievement else ask_mode,
                    question=question_for_kb_search,
                    app_id=app_id,
                    app_name=app_name,
                    shortcut_name=shortcut_name,
                    text_resolved_title=text_resolved_title,
                    domain=kb_domain,
                    pc_ip=pc_ip,
                )

            _loop_kb = asyncio.get_running_loop()
            kb_result = await _loop_kb.run_in_executor(None, _retrieve_kb)
            if achievement:  # only a note whose title shares a word counts (kb_achievement_notes.py)
                counted = notes_about_the_achievement(kb_result, achievement, app_name or text_resolved_title)
                if counted is not kb_result:
                    logger.info("ask_ollama: achievement question: a found note shares no word with it, left out")
                    notes_for_covers, kb_result = kb_result.text_block, counted
            # The per-game tip check can send a turn locked to "strategy" to the tip
            # sheet; from here on it is a troubleshooting turn -- no follow-up subject, tips parsed
            # as tips, the "no close match" line judged as tips.
            if kb_result.notes == "compat_tips":
                kb_domain = "compat"
            if kb_result.attached:
                kb_text = kb_result.text_block
                # Off unless drop_runnerup_notes_enabled(): on the
                # same bare-follow-up turn the subject note is carried on, keep only the
                # subject's own card and drop any sibling notes so the model has nothing else to
                # write about instead. A no-op when the subject does not name any attached card.
                if followup_subject_for_prompt and kb_followup_memory.drop_runnerup_notes_enabled():
                    kb_text = kb_followup_memory.drop_runner_up_notes(
                        kb_text, subject=followup_subject_for_prompt
                    )

        # Everything from here to the ask_ollama call is context assembly: stacking the blocks
        # against the budget, genre lookup, spoiler-risk signals, TDP grounding. None of it
        # publishes anything of its own, so on an Ask with no Proton logs and no KB hit the line
        # would simply sit there through this stretch.
        if isinstance(active_rid, int) and hasattr(plugin, "_publish_thinking_phase_key"):
            plugin._publish_thinking_phase_key(
                active_rid,
                "building_context",
                app_name=app_name,
                attachment_count=len(atts),
                ask_mode=ask_mode,
                question=question_for_model,
                character_enabled=bool(settings.get("ai_character_enabled")),
                character_preset_id=rp_meta.resolved_preset_id,
            )

        stacked = stack_context_blocks(
            proton_text=proton_attachment_text,
            knowledge_text=kb_text,
        )
        early_context_combined = stacked.text

        # Recorded after stacking, deliberately (kb_turn_transparency.py says why: a note the budget
        # cut must not be reported as attached).
        kb_transparency, kb_survived = await record_kb_turn_facts(
            plugin, kb_result, stacked, kb_transparency=kb_transparency, kb_domain=kb_domain, app_name=app_name
        )
        # Always on, unlike the app-activity line recorded above: which notes or tips this question chose.
        kb_starved = bool(kb_result and kb_result.attached) and not stacked.knowledge_attached
        logger.info(
            "%s",
            kb_choice_log_line(
                kb_result, kb_domain=kb_domain, kb_survived=kb_survived, starved=kb_starved
            ),
        )

        # The "From the notes" block's own material -- the notes that actually
        # reached the model, in their own words, from what retrieval attached and nowhere else.
        # Empty whenever nothing survived the budget (`kb_survived` false), the same gate
        # `kb_transparency` above uses, so the block and the honesty lines never both fire off a
        # card that got dropped. Published to the live snapshot (``_publish_kb_attached_notes_live``,
        # called after the spoiler rules are worked out), once its spoiler
        # marks are in, still before ask_ollama is called, so a caller reading it can open the
        # block before the model's first word, as `strategy_spoiler_asked_entity` already does.
        kb_attached_notes: list[dict[str, Any]] = (
            _parse_kb_attached_notes(
                kb_text,
                kb_domain=kb_domain,
                sources=kb_result.sources,
                attached_ids=kb_result.attached_ids,
            )
            if kb_result is not None and kb_survived
            else []
        )
        # Whether the reply will end with a "Not in my notes" or "No close match" line is
        # known now, so the AI is told too (kb_notes_turn_flags.py); ``append_kb_notes_footers`` (called after the answer comes back) still writes the line.
        # Behind a switch the notes of such a turn are then kept from the AI, and the screen
        # and the log say so (notes_for_the_ai). It reads the stacked turn's facts, so it comes after the stacking.
        # Off unless HELD_BACK_CARRY_ON (kb_followup_memory.py) is turned on: a bare follow-up after a
        # held-back turn is treated like it. Judged after the search, so a follow-up that names a found
        # note's thing is not carried.
        carried_hold_back = kb_memory_eligible and kb_domain == "strategy" and not achievement and kb_followup_memory.held_back_carries_on(
            question_for_retrieval, app_id=app_id, app_name=app_name, text_resolved_title=text_resolved_title,
            chat_id=chat_id, names_a_thing=bool(extract_strategy_asked_entity(
                question_for_retrieval, known_entities=kb_card_names(kb_text), game_name=app_name or text_resolved_title)))
        # "Not in my notes" shows for an achievement in Speed too: its answer is a guess without a note.
        notes_line_mode = "strategy" if achievement else ask_mode
        notes_turn_flags = prompt_turn_flags(notes_line_mode, kb_transparency, kb_coverage_transparency, text_resolved_title,
                                             question_for_kb_search, kb_attached_notes, question_is_courtesy_or_junk,
                                             carried_hold_back)
        notes_for_ai = notes_for_the_ai(notes_turn_flags, proton_text=proton_attachment_text,
                                        context=early_context_combined, kb_transparency=kb_transparency,
                                        kb_attached_notes=kb_attached_notes)
        early_context_combined = notes_for_ai.context
        if achievement:  # Steam's words, marked off as words from outside
            early_context_combined = f"{early_context_combined}\n\n{achievement_block(achievement)}".strip()
        if question_is_about_proton_data(effective_display_question):
            proton_facts = proton_data_fact_block(effective_display_question)
            early_context_combined = f"{early_context_combined}\n\n{proton_facts}".strip()

        read_tdp, tdp_grounding_requested, pre_cap = await power_facts_of_this_turn(
            plugin, settings, question_for_model, app_name, ask_mode, active_rid, rp_meta, logger
        )

        strategy_spoiler_consent_effective = False
        cover_notes = notes_for_covers or kb_text  # a left-out note keeps its say in what is covered
        strategy_spoiler_asked_entity, strategy_spoiler_kb_entity_match, strategy_spoiler_game_genres = (
            what_the_question_names(
                plugin, settings, question_for_model, cover_notes, app_id, app_name, text_resolved_title, active_rid,
                asked_about=achievement["name"] if achievement else "",
            )
        )
        await _remember_what_this_turn_was_about(
            plugin, GameOfTurn(app_id, app_name, text_resolved_title, named_story_game), chat_id, kb_domain,
            question_is_courtesy_or_junk, kb_memory_eligible, strategy_spoiler_asked_entity, kb_text,
            notes_for_ai.held_back or carried_hold_back,
        )
        kb_survived = kb_result is not None and kb_result.attached and stacked.knowledge_attached
        strategy_domain_guidance = ask_mode == "strategy" or (
            kb_domain == "strategy" and (kb_survived or bool(notes_for_covers))
        )
        if strategy_domain_guidance:
            strategy_spoiler_consent_effective = bool(spoiler_consent) or user_consents_strategy_spoilers(
                question_for_model
            )

        # What Steam's words name is on the row the person pressed, so it is no surprise to them.
        named_by_the_person = f"{question}\n{achievement['description']}" if achievement else question
        # A boss typed earlier in this chat, about this game, is named too (spoilers/named_earlier.py).
        earlier = typed_earlier(
            request_chat.get("turns"), settings,
            GameOfTurn(app_id, app_name, text_resolved_title, named_story_game), shortcut_name,
        )
        typed = names_typed(
            earlier, named_by_the_person, cover_notes, settings,
            GameOfTurn(app_id, app_name, text_resolved_title, named_story_game), shortcut_name,
        )

        def _names_to_cover(named: str, unnoted: str) -> tuple[str, list[str]]:
            """The turn's title profile and names to cover, when ``named`` and ``unnoted`` are what was named."""
            profile, names = spoiler_rules_for_turn(
                settings, ask_mode, named, question_for_retrieval, cover_notes,
                GameOfTurn(app_id, app_name, text_resolved_title, named_story_game),
                strategy_spoiler_consent_effective, strategy_domain_guidance, shortcut_name,
            )
            # A follow-up that found no note still hides the boss the chat was about.
            names = names_with_the_chats_earlier_subject(
                names, named, settings=settings, turns=request_chat.get("turns"),
                game=GameOfTurn(app_id, app_name, text_resolved_title, named_story_game), shortcut_name=shortcut_name,
                ask_mode=ask_mode, game_question=kb_domain == "strategy" and not question_is_courtesy_or_junk,
                consent=bool(spoiler_consent) or user_consents_strategy_spoilers(question_for_retrieval),
                title_profile=profile,
            )
            # Asked which bosses there are, this one answer may name them.
            return profile, names_for_a_boss_list(
                names, effective_display_question, settings=settings,
                game=GameOfTurn(app_id, app_name, text_resolved_title, named_story_game), shortcut_name=shortcut_name,
                consent=bool(spoiler_consent) or user_consents_strategy_spoilers(question_for_retrieval),
                title_profile=profile, typed_before=unnoted,
            )

        strategy_title_profile, spoiler_protected_names_for_turn = _names_to_cover(
            f"{named_by_the_person}\n{typed.names}", typed.unnoted
        )
        if typed.names:  # what would be covered had nothing been typed, for a sentence that names a hidden boss too
            spoiler_protected_names_for_turn = beside_the_typed(
                typed, spoiler_protected_names_for_turn, _names_to_cover(named_by_the_person, "")[1]
            )
        mark_spoiler_protected_notes(kb_attached_notes, spoiler_protected_names_for_turn)
        if notes_for_ai.held_back:  # no note of such a turn is listed, and the screen still needs the names
            notes_for_ai.attached_notes.extend(names_only_notes(spoiler_protected_names_for_turn))
        else:  # a protected name with no listed note of its own: a note left out, or a second name in a title
            notes_for_ai = replace(notes_for_ai, attached_notes=with_left_out_names(
                notes_for_ai.attached_notes, spoiler_protected_names_for_turn))
        mark_listed_notes(notes_for_ai.attached_notes, spoiler_protected_names_for_turn)
        notes_for_ai = replace(notes_for_ai, attached_notes=telling_the_screen(
            notes_for_ai.attached_notes, typed, named_by_the_person, settings,
            GameOfTurn(app_id, app_name, text_resolved_title, named_story_game),
            consent=bool(spoiler_consent) or user_consents_strategy_spoilers(question_for_retrieval),
            title_profile=strategy_title_profile,
        ))
        _publish_kb_attached_notes_live(plugin, active_rid, notes_for_ai.attached_notes)

        spoiler_risk_signals = build_spoiler_risk_signals(
            ask_mode=ask_mode,
            app_id=app_id,
            question=question_for_model,
            game_genres=strategy_spoiler_game_genres,
            kb_text=cover_notes,
            asked_entity=strategy_spoiler_asked_entity,
            kb_entity_match=strategy_spoiler_kb_entity_match,
            title_profile=strategy_title_profile,
            kb_domain=kb_domain,
        )

        # The previous turn's text is spliced in only now, after every spoiler-safety read of
        # question_for_model above (asked-entity extraction, the person's own consent phrasing,
        # the risk signals), so none of those reads sees it -- see the comment on
        # finish3_prev_turn_block in ``_follow_up_memory_before_the_search`` for why.
        if finish3_prev_turn_block:
            if is_strategy_followup_question(question_for_model):
                # A choice button's question must still START with its "[Strategy follow-up]"
                # marker: the prompt builder tells a button press (coach + checklist, no menu)
                # from a first turn (write a menu) by that first word, and a reminder in front hid
                # it, so the model would be asked for a fresh menu again. Behind
                # the question it also keeps the person's words as the model's status-line topic.
                question_for_model = f"{question_for_model}\n{finish3_prev_turn_block}"
            else:
                question_for_model = f"{finish3_prev_turn_block}\n{question_for_model}"

        # `request_chat`, loaded once near the top, goes to the model call too: its turns, its own
        # summary and its id. The question being asked now IS its newest turn -- it is
        # written to the chat when the Ask is accepted, before this runs -- and the memory builder
        # drops that trailing turn itself. How much of the chat actually reaches the AI, and
        # whether it needs summing up first, is decided inside ask_ollama, not here.
        ending_cover_consent = strategy_spoiler_consent_effective or bool(spoiler_consent)
        # A Stop ends this task before the record below is built: keep what is already known for it.
        stopped_answer_details.keep_facts_for_a_stop(
            plugin, active_rid, settings=settings, answer_plan=answer_plan, attachments=atts, kb_attached_notes=notes_for_ai.attached_notes,
            facts={**(proton_log_transparency or {}), **notes_for_ai.transparency, **kb_coverage_transparency,
                   **user_notes.record(), "ask_mode": ask_mode, "spoiler_risk_signals": spoiler_risk_signals,
                   "tdp_cap_watts": pre_cap if tdp_grounding_requested else None},
            raw_question=question, sanitizer_action=str(lane.action), sanitizer_reason_codes=list(lane.reason_codes),
            text_after_sanitizer=effective_display_question, app_id=app_id, app_name=app_name, pc_ip=pc_ip,
            reply_followup=reply_followup,
        )
        ollama_result = picture_guess.STOPPED_RESULT if picture_guess_stopped else await plugin.ask_ollama(
            question_for_model,
            pc_ip,
            app_id,
            app_name,
            # A thank-you or off-topic turn is sent no earlier turns, so the AI has
            # no boss advice to repeat; the saved chat is untouched.
            chat={} if question_is_courtesy_or_junk else request_chat,
            request_timeout_seconds=request_timeout_seconds,
            attachments=atts,
            ask_mode=ask_mode,
            # The person's own words -- the caller's own friendly caption when
            # it gave one, else the plain sanitized text, but never a reply_followup chip header
            # or the previous turn's reminder text spliced in above. For every status line and safety
            # check downstream that quotes "the question" rather than sending it to the model.
            # See question_for_display's own doc in ollama_ask_service.py.
            question_for_display=effective_display_question,
            read_tdp=read_tdp,
            tdp_grounding_requested=tdp_grounding_requested,
            tdp_cap_w=pre_cap,
            proton_log_attachment=early_context_combined or None,
            proton_log_transparency=proton_log_transparency,
            followup_subject=followup_subject_for_prompt,
            # The Ask's own consent flag also reaches the ending-question cover on a turn that is not
            # Strategy; every other reader of this value is Strategy-only.
            strategy_spoiler_consent=ending_cover_consent,
            strategy_spoiler_asked_entity=strategy_spoiler_asked_entity,
            strategy_spoiler_kb_entity_match=strategy_spoiler_kb_entity_match,
            strategy_domain_guidance=strategy_domain_guidance,
            strategy_title_profile=strategy_title_profile,
            token_stream_request_id=token_stream_request_id,
            strategy_checklist_state=strategy_checklist_state,
            preferred_model=preferred_model,
            user_notes_block=user_notes.block,
            courtesy_turn=question_is_courtesy_or_junk, turn_flags=notes_turn_flags, answer_plan=answer_plan,
            names_to_cover=spoiler_protected_names_for_turn,
            roleplay_meta=rp_meta,  # one character a question: never picked a second time below
        )
        if ollama_result.get("setting_offer"):  # an offer in place of an answer: nothing to clean, cover or keep
            return ollama_result
        elapsed = round(time.time() - start, 1)
        base_response_text = str(ollama_result.get("response", "") or "No response text.")
        response_text = base_response_text
        applied = None
        pyro_asshole = ollama_result.get("pyro_asshole_mode") is True

        # The Spy's confession tag (spy_confession_service.py) is stripped from response_text --
        # the copy a person reads -- but base_response_text is left exactly as the model wrote
        # it, tag included, so the destructive advice guard below still sees the same text it
        # always has. rp_meta was resolved above (or handed in by the caller) before this Ask
        # ever reached Ollama, so it names the same preset the prompt was actually built for.
        spy_lying_active = bool(ollama_result.get("success")) and spy_lying_mode_active(
            settings, rp_meta.resolved_preset_id
        )
        spy_lies: list[str] = []
        if spy_lying_active:
            response_text, spy_lies = parse_spy_lies_tag(response_text)
            # The list is read under Show details, where no cover can be drawn: hidden as the thinking is.
            spy_lies = cover_thinking_text("\n".join(spy_lies), spoiler_protected_names_for_turn).split("\n")
            spy_lies = [lie for lie in spy_lies if lie]

        if ollama_result.get("success"):
            response_text, applied, ending_covered = await take_out_power_suggestion_and_cover_ending(
                response_text, base_response_text, read_tdp, pyro_asshole, effective_display_question,
                ending_cover_consent, strategy_title_profile, logger, request_chat.get("turns"),
            )
            if ending_covered and spy_lies:
                spy_lies = [HIDDEN_WORDS]  # they are about the ending the whole answer is covered for

        verify_result: Optional[dict[str, Any]] = None
        if ollama_result.get("success"):
            response_text, verify_result = check_the_finished_answer(
                response_text, base_response_text, app_id, app_name, tdp_grounding_requested, logger,
                question=effective_display_question,
            )

        # Attribution notes: footers saying the reply did not get help from the notes.
        # Appended after the safety notice (check_the_finished_answer, just above) so a reply that
        # trips more than one shows the safety warning first. Which footer fires, and why, is
        # decided in kb_notes_footers.py.
        if ollama_result.get("success"):
            response_text = append_kb_notes_footers(
                response_text, ask_mode=notes_line_mode, kb_transparency=kb_transparency,
                kb_coverage_transparency=kb_coverage_transparency, text_resolved_title=text_resolved_title,
                question_for_kb_search=question_for_kb_search, kb_attached_notes=kb_attached_notes,
                courtesy_turn=question_is_courtesy_or_junk, notes_held_back=notes_for_ai.held_back,
                carried_hold_back=carried_hold_back, whole_answer_covered=ending_covered,
                asks_from_steam=bool(achievement and achievement.get("description")),
            )

            # The spoiler safety net. Run last, after the honesty footers above, so a
            # footer line is covered the same way ordinary prose is on the rare turn one happens
            # to name a protected thing; run before `ollama_route_snapshot` below so the
            # saved/"Show details" copy and the copy the person reads never disagree about what
            # got covered. The names were decided before the model call (see there).
            if spoiler_protected_names_for_turn:
                response_text = cover_named_spoilers(
                    # An ending's whole answer is one cover, which no list opens.
                    response_text,
                    list(spoiler_protected_names_for_turn) if ending_covered else spoiler_protected_names_for_turn,
                )

            # Now that this turn's own answer is finished -- and covered, just above, so what is
            # remembered is what the person saw -- remember it (trimmed) alongside whatever
            # subject is already stored for this chat's game, so the *next* bare follow-up can
            # send it back. See remember_previous_turn_if_eligible's own doc for the three-way
            # eligibility guard.
            kb_followup_memory.remember_previous_turn_if_eligible(
                kb_memory_eligible=kb_memory_eligible,
                kb_domain=kb_domain,
                app_id=app_id,
                app_name=app_name,
                text_resolved_title=text_resolved_title,
                chat_id=chat_id,
                question=question_for_retrieval,
                answer=response_text,
            )

        err_tail = ""
        if not ollama_result.get("success"):
            err_tail = base_response_text[:8000]

        # The spoiler safety net in the model's own thinking, not just its answer: measured on
        # the Deck, a protected name showed in plain words in the live thinking line and in the
        # saved reasoning shown in the fold afterwards, in 4 of 6 tries
        # (workshop:test-evidence/plan70-THINKING-SPOILER-01.json). One covered copy, reused
        # below for the "Show details" transparency snapshot
        # and for the finished result's own `reasoning_text` -- both the saved chat turn
        # (chat_turn_recorder.reasoning_payload_for_chat_slot) and the live poll's merged status
        # read that same finished-result field, via main.py's `result`.
        covered_reasoning_text = cover_thinking_text(
            str(ollama_result.get("reasoning_text") or ""), spoiler_protected_names_for_turn
        )
        if covered_reasoning_text and ollama_result.get("whole_answer_covered"):
            covered_reasoning_text = HIDDEN_WORDS  # the thinking tells the ending the cover hides

        ollama_route_snapshot = build_ollama_route_snapshot(
            raw_question=question,
            sanitizer_action=str(lane.action),
            sanitizer_reason_codes=list(lane.reason_codes),
            # The friendly caption when the caller has one (a branch pick's "I'm at: …"), else the
            # sanitizer's own output -- never question_for_model: that field name is "the question
            # after the sanitizer", read back on Show details, the saved turn header and
            # desktop_note_service -- never the text a reply_followup chip header or the previous
            # turn's own reminder later added on top for the model's benefit.
            text_after_sanitizer=effective_display_question,
            ollama_result={
                **ollama_result,
                **notes_for_ai.transparency,
                **kb_coverage_transparency,
                **user_notes.record(),
                "tdp_cap_watts": pre_cap if tdp_grounding_requested else None,
                "ask_mode": ask_mode,
                "auto_pick": auto_pick_for_request(plugin, token_stream_request_id),
                "spoiler_risk_signals": spoiler_risk_signals,
                "spy_lying_active": spy_lying_active,
                "spy_lies": spy_lies,
                "reasoning_text": covered_reasoning_text,
            },
            base_response_text=base_response_text,
            response_text=response_text,
            applied=applied,
            app_id=app_id,
            app_name=app_name,
            pc_ip=pc_ip,
            err_tail=err_tail,
            elapsed_seconds=elapsed,
            verify_result=verify_result,
            reply_followup=reply_followup,
        )
        # `build_ollama_route_snapshot` and `_persist_input_transparency` need no change for
        # the key added here -- the snapshot is stored and served back to Show details
        # (`get_input_transparency`) exactly as given, with no field allowlist on that path, so
        # adding a key here is enough for the finished turn's own "Show details" reopen to carry
        # it without editing transparency_service.py.
        ollama_route_snapshot = {**ollama_route_snapshot, "kb_attached_notes": notes_for_ai.attached_notes}
        await plugin._persist_input_transparency(ollama_route_snapshot)

        # The spoiler safety net's third leak: the branch menu's own question and
        # option labels are buttons the screen draws, never spoiler-fenced (fencing would break
        # them), and cover_named_spoilers deliberately never looks inside this menu at all. A
        # protected name still reached one in plain view -- "Are you currently struggling with
        # the Soul Master's movement..." on a question that never named him, seen on the Deck
        # -- so it needs its own, non-fencing cover: a neutral phrase in
        # place of the name. This is the only place `strategy_guide_branches` is ever set (there
        # is no earlier, partial version of it -- extract_strategy_guide_branches runs once, on
        # the finished reply), so fixing it here covers the live poll and the saved turn alike.
        covered_strategy_guide_branches = neutralize_protected_names_in_branch_menu(
            drop_branch_menu_copying_the_worked_example(
                ollama_result.get("strategy_guide_branches"), app_name
            ),
            spoiler_protected_names_for_turn,
        )

        logger.info("run_game_ai_request: completed in %.1fs", elapsed)
        return {
            "success": bool(ollama_result.get("success", False)),
            "cancelled": bool(ollama_result.get("cancelled")),
            "response": response_text,
            "app_id": app_id,
            "app_name": app_name,
            "app_context": app_context,
            "applied": applied,
            "elapsed_seconds": elapsed,
            "strategy_guide_branches": covered_strategy_guide_branches,
            "strategy_checklist": step_list_without_protected_names(
                ollama_result.get("strategy_checklist"), spoiler_protected_names_for_turn
            ),
            "model_policy_disclosure": ollama_result.get("model_policy_disclosure"),
            "strategy_spoiler_consent_effective": bool(
                ollama_result.get("strategy_spoiler_consent_effective", False)
            ),
            "strategy_spoiler_asked_entity": (
                ASKED_FOR_THE_ENDING if ollama_result.get("whole_answer_covered") is True else strategy_spoiler_asked_entity
            ),
            "preset_carousel_inject": ollama_result.get("preset_carousel_inject"),
            "spy_lying_active": spy_lying_active,
            "spy_lies": spy_lies,
            # `transparency_snapshot_for_chat_slot` (transparency_service.py) trims to a fixed
            # field list that does not include the notes, so they are merged
            # onto its result rather than asked of that function -- chat_slot_service.py's own
            # turn sanitizer is the file that actually decides whether a saved turn keeps this key
            # (see `_normalize_turn_transparency` there), and it does.
            "transparency": {
                **transparency_snapshot_for_chat_slot(ollama_route_snapshot),
                "kb_attached_notes": notes_for_ai.attached_notes,
            },
            "model": ollama_result.get("model"),
            "thinking_unsupported": bool(ollama_result.get("thinking_unsupported", False)),
            "reasoning_text": covered_reasoning_text,
            "reasoning_seconds": ollama_result.get("reasoning_seconds"),
            "reasoning_tokens": int(ollama_result.get("reasoning_tokens") or 0),
            # Whether this answer summed the chat up first -- "written",
            # "failed", or "" when the chat had not outgrown its room. Carried through exactly
            # as ollama_ask_service.run_ask_ollama reports it.
            "chat_summary": str(ollama_result.get("chat_summary") or ""),
            # Mirrors "transparency.kb_attached_notes" at the top level too, alongside the other
            # per-turn facts this dict already carries flat (strategy_spoiler_asked_entity and so
            # on) -- see _publish_kb_attached_notes_live's docstring for the one thing reading
            # this back out of a *poll* still needs in main.py.
            "kb_attached_notes": notes_for_ai.attached_notes,
            "note_offer": note_offer,
            "low_memory": ollama_result.get("low_memory"),  # only a low-memory refusal carries it
            "rest_missing": ollama_result.get("rest_missing"),  # why a long answer's later part failed
        }
    except Exception as exc:
        elapsed = round(time.time() - start, 1)
        logger.exception("run_game_ai_request failed (%.1fs)", elapsed)
        return await error_result(
            plugin, question, pc_ip, app_id, app_name, app_context, note_offer, elapsed
        )
    finally:
        # Success, failure and Stop alike (a Stop cancels this task): an "Ask anyway" answer is followed by
        # the Deck's AI leaving memory once the answer is written. Never raises, never waits.
        await ollama_game_unload.let_go_after_ask_anyway(plugin)
