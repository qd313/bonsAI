"""Title: Sending one Ask question to Ollama

Purpose: This is the file that actually sends a person's question to the AI and streams
the reply back. By the time it runs, the question and any screenshots are already
gathered — this file's job is to add the roleplay character voice if one is on, work out
which model to try and in what order, sum the chat up first if it has outgrown its room,
and then walk down the model list, trying each one until one answers, retrying on errors
that are worth retrying and giving up cleanly on ones that are not.
Used for: Called for every Ask question, both from the game overlay's Ask flow and from the
direct ask_ollama command.
Solves: Keeps the HTTP call to Ollama, the model try-order logic, and the roleplay text all in
one place, out of the main plugin file.
Does not: Build the full game context that goes into the question, or search the local
knowledge base — the caller assembles the question and its background material first and
hands this file a finished prompt to send. Does not decide WHETHER a chat has outgrown its
room or write its summary -- that is chat_summary_service.py, which this file only calls.

How it works:
1. Load settings and work out the roleplay character voice, if any, with one call to
   `build_roleplay_system_suffix_meta()`. This only happens once per question on purpose: the
   "surprise me" random character rolls a dice, and calling it twice used to pick two different
   characters for the same reply — one for an early status message, one for the real answer.
2. Prepare any attached screenshots and build the system prompt (the instructions sent to the
   model along with the question), then, if a character voice was chosen, append it with
   `apply_roleplay_to_system_content()`.
3. Work out the list of models to try, in order, with `resolve_ask_model_routing()`: the
   person's saved order, a policy/tier filter on top, then a cross-check against what Ollama
   actually has installed right now. This runs BEFORE the chat's memory is planned (plan 68
   step 3) -- the memory step needs to know which model will answer and how much room it was
   loaded with before it can decide anything, and routing needs none of that in return.
4. With one call to `add_chat_memory_to_prompt()`: if the chat has outgrown the room its memory
   is given, sum it up first; then append what the chat has already covered -- the summary, if
   there is one, then the newest turns word for word -- to the system prompt. See
   chat_memory_step.py and chat_summary_service.py for how the decision is made.
5. (A Stop during that summary returns the cancelled shape at once, with no answer call.)
6. Walk the model list in order. For each model, call Ollama through `post_ollama_chat()` and
   wait for the reply (or the streamed words, if this question wants a live stream). Progress
   messages ("the AI is waking up", "trying the next model") are published as this goes, so the
   person is never staring at a silent screen.
7. Decide what a failure means: a timeout or a "not installed" error tries the next model in the
   list via `is_ollama_model_missing_error()`; for a question with a screenshot, an
   out-of-memory-shaped error also tries the next model, since a smaller model may still manage
   it. Any other kind of failure stops the list right there and reports it, rather than silently
   trying five more models a person did not ask for.
8. On success, hand back the reply plus which model actually answered, why (the model policy
   disclosure), and whether the chat was summed up first, so the rest of the app can show all of
   that in Show details.
"""

from __future__ import annotations

import asyncio
import functools
import threading
import time
from typing import Any, Collection, Optional

import decky

from backend.characters.ai_character_service import (
    apply_roleplay_to_system_content,
    build_roleplay_system_suffix_meta,
    pyro_asshole_mode_active,
)
from backend.ollama.local_ollama_setup_service import (
    is_loopback_ollama_host,
    list_installed_ollama_tags,
    probe_ollama_http_ok,
    recover_loopback_ollama_listening,
)
from backend.ollama.model_policy import disclosure_for_model
from backend.ask.ask_payload import screen_ask_attachments
from backend.knowledge.knowledge_base_glossary import glossary_for_prompt
from backend.chats.chat_memory_step import add_chat_memory_to_prompt
from backend.ask.ollama_ask_extras import (
    build_ollama_request_extras,
    resolve_ask_model_routing,
    with_pyro_carousel_tip,
)
from backend.ask.ollama_service import post_ollama_chat
from backend.ask.ollama_stop_service import record_chat_socket
from backend.prompts.ollama_prompts import picture_user_message
from backend.ask.ollama_attempt_outcome import body_looks_out_of_memory, strip_ollama_http_body
from backend.ask.ollama_loading_line import arm_loading_line, thinking_phase_args
from backend.ask.stop_keeps_prose import keep_text_for_stop
from backend.answer.response_verify import build_live_spoiler_cover
from backend.spoilers.ending_question_cover import cover_whole_answer, ending_cover_applies
from backend.ollama.ollama_keep_alive_rule import effective_keep_alive
from backend.ollama.ollama_memory_guard import ask_memory_warning, log_memory_after_answer
from backend.settings.settings_service import sanitize_reply_verbosity
from backend.prompts.reply_language_service import resolve_effective_reply_language
from backend.ollama.ollama_routing import (
    ai_not_set_up_message,
    is_ollama_model_missing_error,
    no_installed_routing_models_message,
)
from backend.ollama.ollama_urls import normalize_ollama_base

logger = decky.logger

# Plan 96 F2: how long a model call may stay silent before the line says the AI is loading. After
# a fresh install the model loads cold and the first word took 95 to 120 s (Deck, plan 94).
LOADING_LINE_AFTER_SECONDS = 10.0


async def run_ask_ollama(
    plugin: Any,
    question: str,
    pc_ip: str,
    app_id: str,
    app_name: str,
    request_timeout_seconds: int = 120,
    attachments: Optional[list] = None,
    ask_mode: str = "speed",
    *,
    read_tdp: bool = False,
    tdp_grounding_requested: bool = False,
    tdp_cap_w: Optional[int] = None,
    proton_log_attachment: Optional[str] = None,
    proton_log_transparency: Optional[dict] = None,
    followup_subject: str = "",
    strategy_spoiler_consent: bool = False,
    strategy_spoiler_asked_entity: str = "",
    strategy_spoiler_kb_entity_match: bool = False,
    strategy_domain_guidance: bool = False,
    strategy_title_profile: str = "",
    token_stream_request_id: Optional[int] = None,
    strategy_checklist_state: Optional[dict] = None,
    preferred_model: Optional[str] = None,
    chat_turns: Optional[list] = None,
    chat: Optional[dict] = None,
    question_for_display: str = "",
    user_notes_block: str = "",
    courtesy_turn: bool = False, turn_flags: Collection[str] = (),
) -> dict[str, Any]:
    """Orchestrate attachment prep, prompt assembly, and model fallback request execution.

    ``chat`` (plan 68) is the whole chat this question belongs to -- its turns, its own summary
    and its id -- read once by the caller (``game_ai_request.py``) via ``Plugin.chat_for_request``.
    ``chat_turns`` alone still works for a caller with no chat id to give (``scripts/kb/eval_kb_answers.py``);
    when both are given, ``chat`` wins.

    ``courtesy_turn`` (plan 100 lane M2): the caller judged the question a thank-you, a greeting or
    an off-topic one. The prompt then asks for one short friendly sentence (see
    ``build_system_prompt``). The caller also sends no ``chat``, so no earlier turn reaches the AI.

    ``turn_flags`` (plan 103 lane R2): named facts the caller worked out about this turn before asking
    (see ``kb_notes_turn_flags.prompt_turn_flags``); passed straight to the prompt builder.

    ``question_for_display`` (plan 70 helper K): the person's own words, exactly as the sanitizer
    passed them along, before the caller may have added a reply_followup chip header or a bare
    follow-up's own reminder text onto ``question`` for the model's benefit. Falls back to
    ``question`` itself when a caller does not pass it, so nothing breaks for a test or script
    that predates this. Every progress line and live safety check below that quotes "the
    question" for a person to read uses this, never ``question`` -- caught on the Deck
    (workshop:test-evidence/plan70-QA-FREE-PLAY-01.json) reading the reminder's own opening words back
    on the "Model's warming up for…" line from the third question in a chat onward.
    """
    display_question = question_for_display.strip() or question
    plugin_inst = plugin
    active_request_id = plugin_inst._active_request_id()

    url = plugin_inst._build_ollama_chat_url(pc_ip)
    settings = await plugin_inst.load_settings()
    # Resolved once, before anything reads it. ai_character_random defaults *on* and calls
    # random.choice, so a second call here would roll a different character -- and this function
    # used to make two, one for the screenshot_prep blurb and one for the reply's actual voice.
    rp_meta = build_roleplay_system_suffix_meta(settings, ask_mode)
    # Refuses pictures here too when the permission is off: see screen_ask_attachments().
    normalized_attachments, attachment_paths, refused = screen_ask_attachments(settings, attachments)
    if refused:
        return refused
    if normalized_attachments and isinstance(active_request_id, int):
        plugin_inst._publish_thinking_phase_key(
            active_request_id,
            "screenshot_prep",
            app_name=app_name,
            attachment_count=len(normalized_attachments),
            ask_mode=ask_mode,
            question=display_question,
            character_enabled=bool(settings.get("ai_character_enabled")),
            character_preset_id=rp_meta.resolved_preset_id,
        )
    keep_alive = effective_keep_alive(settings.get("ollama_keep_alive"), url, source="ask")  # 1m with a game on the Deck
    reply_verbosity = sanitize_reply_verbosity(settings.get("reply_verbosity"))
    reply_language = resolve_effective_reply_language(settings.get("reply_language"))
    # The Reply style slider's Terse stop (about 40 words and a menu): in every Ask mode. Decided once
    # (the rule reply_style_blocks.terse_reply_applies states; written inline here to keep this file
    # under the 400-line check) and handed to the character reminder and the reply reader; the prompt
    # reads the same stop from reply_verbosity itself.
    terse = reply_verbosity == "terse"
    apreset = str(settings.get("screenshot_attachment_preset") or "low")
    apreset = apreset if apreset in ("low", "mid", "max") else "low"
    from backend.media.screenshot_media import prepare_attachment_images

    prepared_images, attachment_warnings, attachment_errors = prepare_attachment_images(
        normalized_attachments,
        apreset,
    )
    glossary_game_title, glossary_terms = await asyncio.to_thread(
        glossary_for_prompt, settings, app_id, app_name
    )
    system_content = plugin_inst._build_system_prompt(
        question,
        app_id,
        app_name,
        normalized_attachments,
        prepared_images,
        ask_mode=ask_mode,
        read_tdp=read_tdp,
        tdp_grounding_requested=tdp_grounding_requested,
        tdp_cap_w=tdp_cap_w,
        proton_log_attachment=proton_log_attachment,
        followup_subject=followup_subject,
        strategy_spoiler_consent=strategy_spoiler_consent,
        strategy_spoiler_asked_entity=strategy_spoiler_asked_entity,
        strategy_spoiler_kb_entity_match=strategy_spoiler_kb_entity_match,
        strategy_domain_guidance=strategy_domain_guidance,
        strategy_title_profile=strategy_title_profile,
        character_roleplay_on=bool(settings.get("ai_character_enabled")),
        strategy_checklist_state=strategy_checklist_state,
        reply_verbosity=reply_verbosity,
        reply_language=reply_language,
        user_notes_block=user_notes_block,
        glossary_game_title=glossary_game_title, glossary_terms=glossary_terms, courtesy_turn=courtesy_turn, turn_flags=turn_flags,
    )
    if ask_mode == "strategy":
        # Closes the last gap in the branch-picker chain. With this plus the
        # extraction log in ollama_service, one Strategy turn now answers all
        # three questions in order: did we ASK the model for a branch fence, did
        # it EMIT one, did the parser ACCEPT it. Before this, "no branch buttons
        # anywhere in the transcript" was the only observable, and it is the same
        # symptom for all three causes -- which is why that report stayed open
        # with an unverified premise in its title.
        logger.info(
            "ask_strategy: branch fence requested in prompt=%s (mode=%s, app_id=%s)",
            "bonsai-strategy-branches" in (system_content or ""),
            ask_mode,
            app_id,
        )
    roleplay = rp_meta.suffix
    pyro_asshole = pyro_asshole_mode_active(settings, rp_meta.resolved_preset_id)
    roleplay, preset_carousel_inject = with_pyro_carousel_tip(
        roleplay, rp_meta.resolved_preset_id, pyro_asshole
    )
    if roleplay:
        system_content = apply_roleplay_to_system_content(system_content, roleplay, terse=terse)

    # D112 #7, the spoiler safety net -- the live half (belt and braces alongside the finished-
    # reply cover in game_ai_request.py). The whole policy lookup lives behind this call now.
    # question=display_question, not question: a reply_followup chip header or a bare follow-up's
    # own reminder text must never count as the person having named a protected thing themselves
    # (plan 70 helper K) -- the same reasoning the finished-reply cover already applies.
    cover_live_spoilers = build_live_spoiler_cover(
        consent=strategy_spoiler_consent, app_id=app_id, app_name=app_name,
        strategy_domain=strategy_domain_guidance or ask_mode == "strategy",
        title_profile=strategy_title_profile, question=display_question, system_content=system_content,
    )

    # Plan 106 H2: an ending question ("How does Hollow Knight end?") gets its WHOLE answer inside one
    # cover, every mode; game_ai_request.py does the same to the finished answer, from the same inputs.
    cover_ending = ending_cover_applies(
        display_question, consent=strategy_spoiler_consent, title_profile=strategy_title_profile
    )

    # The model choice moves above the memory step here (plan 68 step 3): it only reads
    # settings, installed models, a pin and whether images are attached, and the memory step
    # right after needs to know which model will answer and how much room it was loaded with
    # before it can plan anything against a real number instead of a guess.
    requires_vision = len(prepared_images) > 0
    ask_started = time.time()
    ollama_host, _, ollama_base = normalize_ollama_base(pc_ip)
    if is_loopback_ollama_host(ollama_host) and not probe_ollama_http_ok(ollama_base):
        recover_loopback_ollama_listening(logger.info)
    installed_tags = list_installed_ollama_tags(ollama_base)
    (
        models_to_try,
        models_after_policy,
        routing_strategy,
        _policy_tier,
        _non_foss_unlocked,
        ask_diagnostics,
    ) = resolve_ask_model_routing(
        requires_vision=requires_vision,
        settings=settings,
        installed_tags=installed_tags,
        preferred_model=preferred_model,
        attachment_warnings=attachment_warnings,
        attachment_errors=attachment_errors,
        prepared_image_count=len(prepared_images),
    )
    # Built once here, on the pre-memory prompt -- everything it carries except the prompt text
    # itself is already final. Its "system_prompt" field is refreshed once the memory step below
    # has run; the two dead-end returns right here and a Stop mid-summary further down never
    # reach that point, so they report the prompt as it stood before memory was even planned.
    ollama_extras = build_ollama_request_extras(
        system_content=system_content,
        question=question,
        prepared_image_count=len(prepared_images),
        attachment_paths=attachment_paths,
        proton_log_transparency=proton_log_transparency,
        strategy_spoiler_consent=strategy_spoiler_consent,
        strategy_domain_guidance=strategy_domain_guidance,
        resolved_character_preset_id=rp_meta.resolved_preset_id,
        pyro_asshole_mode=pyro_asshole,
        reply_verbosity=reply_verbosity,
        reply_language=reply_language,
    )
    ollama_extras["ask_diagnostics"] = ask_diagnostics
    if not installed_tags:
        # Ollama is not installed or cannot be reached: whatever the try order or the policy tier
        # says, there is no model to try. Say the AI is not set up (the screen offers a button to
        # the Ollama tab on this opening); the tier message belonged to a case that cannot occur
        # here, since models installed on the host are always tried (P96-F1).
        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return {
            "success": False,
            "response": ai_not_set_up_message(),
            "model_policy_disclosure": None,
            **ollama_extras,
        }
    if not models_to_try:
        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return {
            "success": False,
            "response": no_installed_routing_models_message(installed_tags, requires_vision),
            "model_policy_disclosure": None,
            **ollama_extras,
        }
    # Plan 104 G1: on this Deck, read free memory before the model loads; short means warn and load nothing.
    short = await ask_memory_warning(ollama_base, models_to_try[0], ask_diagnostics, ollama_extras)
    if short is not None:
        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return short
    ask_diagnostics["models_after_installed_filter"] = list(models_to_try)
    # The chat's own summary, when it has outgrown its room, then what the chat has already
    # covered, appended at the END of what the AI is told (plan 68 step 3) -- one call, so this file
    # only acts on what comes back. See add_chat_memory_to_prompt() for the order of events.
    system_content, chat_summary_mark, summary_stopped = await add_chat_memory_to_prompt(
        plugin_inst, chat=chat, chat_turns=chat_turns, system_content=system_content,
        question=question, ask_mode=ask_mode, think_effort=str(settings.get("ask_think_effort") or "off"),
        ollama_base=ollama_base, model_name=models_to_try[0], url=url, keep_alive=keep_alive,
        reply_language=reply_language, active_request_id=active_request_id, app_name=app_name,
        character_enabled=bool(settings.get("ai_character_enabled")),
        character_preset_id=rp_meta.resolved_preset_id, attached_chars=len(proton_log_attachment or ""),
    )
    if summary_stopped:
        # Same shape a Stop mid-answer returns (see result.get("cancelled") below): no answer
        # call is made, and nothing is saved -- the chat is left exactly as it was.
        return {"success": False, "response": "Request stopped (connection closed).",
                "model_policy_disclosure": None, "cancelled": True, **ollama_extras}

    user_message = picture_user_message(question, app_name, prepared_images)
    messages = [{"role": "system", "content": system_content}, user_message]

    # Every other field ollama_extras carries was already right -- only the prompt itself grew,
    # by the memory block just appended above.
    ollama_extras["system_prompt"] = system_content

    logger.info(
        "ask_ollama: url=%s game=%r appid=%s attachments=%d question_len=%d",
        url,
        app_name,
        app_id,
        len(prepared_images),
        len(question),
    )

    # Set by the first sign of life from the model (an answer word, a thinking word or its own
    # status line). The "loading the AI" line only goes up while this is still unset.
    first_signal = threading.Event()
    on_delta_cb = None
    if isinstance(token_stream_request_id, int):
        stream_rid = token_stream_request_id
        announced_generating = False
        # Plan 81 helper S: the screen learns the turn's consent only from the finished result
        # unless it is published here, and covers every hidden block that streams in before then.
        plugin_inst._publish_spoiler_consent(stream_rid, ollama_extras["strategy_spoiler_consent_effective"])

        def _on_delta(
            text: str,
            done: bool,
            thinking_summary: Optional[str] = None,
            *,
            reasoning_partial: Optional[str] = None,
            reasoning_seconds: Optional[int] = None,
            raw_text: Optional[str] = None, stopped: bool = False,
        ) -> None:
            nonlocal announced_generating
            if (text or "").strip() or (reasoning_partial or "").strip() or thinking_summary:
                first_signal.set()
            # First real token: the model is writing, not connecting. Publishing here is what
            # retires the "waking the model up" line, which otherwise stayed on screen for the
            # whole generation and stopped being true the moment tokens started.
            #
            # Skipped when the model emitted its own status tag, because that is strictly better
            # copy and _update_partial_response is about to write it.
            if not announced_generating and not done and not thinking_summary and (text or "").strip():
                announced_generating = True
                plugin_inst._publish_thinking_phase_key(
                    stream_rid,
                    "generating",
                    app_name=app_name,
                    ask_mode=ask_mode,
                    question=display_question,
                    character_enabled=bool(settings.get("ai_character_enabled")),
                    character_preset_id=rp_meta.resolved_preset_id,
                )
            # D112 #7, the spoiler safety net -- the live half, both the answer and the thinking.
            display_text = cover_live_spoilers.answer(cover_whole_answer(text, done=done) if cover_ending else text, done)
            covered_reasoning = cover_live_spoilers.thinking(reasoning_partial, done)
            # Plan 57: the model's own thinking, kept in the same poll snapshot the screen already
            # reads every second — so the live lines can move before any answer text exists.
            plugin_inst._update_partial_response(
                stream_rid,
                display_text,
                done,
                thinking_summary,
                reasoning_partial=covered_reasoning,
                reasoning_seconds=reasoning_seconds,
            )
            # Plan 111 bug G: what Stop keeps when a broken status mark hid the words after it (covered like the live answer).
            keep_text_for_stop(plugin_inst, stream_rid, raw_text, done, cover_live_spoilers, cover_ending, terse and ask_mode != "strategy", stopped)

        on_delta_cb = _on_delta

    def _on_http_response_opened(resp: Any) -> None:
        plugin_inst._active_ollama_chat_http_response = resp
        ev = getattr(plugin_inst, "_chat_resp_ready_evt", None)
        if isinstance(ev, threading.Event):
            ev.set()

    def _on_http_response_done() -> None:
        plugin_inst._active_ollama_chat_http_response = None

    _abort_ev = getattr(plugin_inst, "_abort_current_ollama_chat", None)
    if isinstance(_abort_ev, threading.Event):
        _abort_ev.clear()

    try:
        loop = asyncio.get_running_loop()
        last_failure = {"success": False, "response": "No model attempts executed.", **ollama_extras}

        for model_idx, model_name in enumerate(models_to_try):
            loading_timer = None
            if isinstance(active_request_id, int):
                phase_args = thinking_phase_args(settings, app_name, ask_mode, display_question, rp_meta.resolved_preset_id)
                # The first attempt is the longest silent stretch of an Ask: a cold model can sit
                # in load for tens of seconds before the first token. Publishing here is the
                # difference between "nothing is happening" and "the model is waking up".
                plugin_inst._publish_thinking_phase_key(
                    active_request_id, "model_retry" if model_idx > 0 else "connecting_model", **phase_args)
                # Still silent after LOADING_LINE_AFTER_SECONDS: the model is most likely loading
                # from disk. Say so, instead of rotating "still going" lines with no reason.
                loading_timer = arm_loading_line(loop, LOADING_LINE_AFTER_SECONDS, plugin_inst._publish_thinking_phase_key,
                                                 active_request_id, first_signal, phase_args)
            ask_diagnostics["models_attempted"].append(model_name)
            plugin_inst._chat_resp_ready_evt = threading.Event()
            plugin_inst._active_ollama_chat_pc_ip = str(pc_ip or "").strip()
            plugin_inst._active_ollama_chat_model = str(model_name)
            try:
                result = await loop.run_in_executor(
                    None,
                    functools.partial(
                        post_ollama_chat,
                        url,
                        model_name,
                        messages,
                        request_timeout_seconds,
                        normalized_attachments,
                        prepared_images,
                        attachment_warnings,
                        attachment_errors,
                        logger,
                        ask_mode,
                        keep_alive,
                        plugin_inst._abort_ollama_chat_check,
                        on_http_response_opened=_on_http_response_opened,
                        on_http_response_done=_on_http_response_done,
                        on_delta=on_delta_cb,
                        on_connection_opened=record_chat_socket(plugin_inst),
                        think_effort=str(settings.get("ask_think_effort") or "off"),
                        # The Terse stop asks for a branch menu on a Speed or Expert reply, so the reply reader must
                        # read it out (it only did for Strategy). False for everything else.
                        terse_branch_menu=terse,
                        # Let the plugin decide how much room the model gets, instead of taking
                        # the server's default -- 4,096 on the Deck, against a model that can hold
                        # 131,072. Decided once per model per session inside post_ollama_chat.
                        choose_window=True,
                    ),
                )
            finally:
                loading_timer and loading_timer.cancel()
                plugin_inst._active_ollama_chat_pc_ip = None
                plugin_inst._active_ollama_chat_model = None
            merged = {**ollama_extras, **result}
            if not result.get("success"):
                await plugin_inst._maybe_app_log(
                    "ask.model",
                    "ollama model attempt failed",
                    level="verbose",
                    fields={
                        "model": model_name,
                        "status": result.get("status"),
                        "cancelled": bool(result.get("cancelled")),
                    },
                )
            if result.get("cancelled"):
                return {**strip_ollama_http_body(merged), "model_policy_disclosure": None, "cancelled": True}
            if result.get("success"):
                ask_diagnostics["model_succeeded"] = str(result.get("model") or model_name)
                ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
                disc = disclosure_for_model(str(result.get("model") or model_name))
                out = {
                    **strip_ollama_http_body(merged),
                    "model_policy_disclosure": disc,
                    "chat_summary": chat_summary_mark,
                }
                if preset_carousel_inject is not None:
                    out["preset_carousel_inject"] = preset_carousel_inject
                if normalized_attachments:
                    # D104: the attachment counts used to be appended to the reply itself
                    # (`[AttachDebug: ...]`, removed in format_ai_response). They still reach
                    # the verbose app log, same gating as the "ollama model attempt failed"
                    # line above -- nothing shows on screen unless verbose logging is on.
                    await plugin_inst._maybe_app_log(
                        "ask.attach",
                        "attachment debug counts",
                        level="verbose",
                        fields={
                            "requested": len(normalized_attachments),
                            "prepared": len(prepared_images),
                            "errors": len(attachment_errors),
                        },
                    )
                return out

            last_failure = strip_ollama_http_body(merged)
            body = result.get("body") or ""
            if result.get("timed_out") and model_name != models_to_try[-1]:
                logger.warning(
                    "ask_ollama: timeout model=%s — trying next installed fallback",
                    model_name,
                )
                continue
            if is_ollama_model_missing_error(result.get("status"), body):
                continue

            status = result.get("status")
            oomish = body_looks_out_of_memory(body)
            if requires_vision and (
                (isinstance(status, int) and status in (413, 500, 502, 503, 504)) or oomish
            ):
                logger.warning(
                    "ask_ollama: vision attempt failed status=%s model=%s — trying next fallback",
                    status,
                    model_name,
                )
                continue

            return strip_ollama_http_body(merged)

        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return last_failure
    except Exception:
        logger.exception("Ollama request failed")
        return {
            "success": False,
            "response": "Ollama request failed. Check connection, model names, and the Deck plugin log.",
            **ollama_extras,
        }
    finally:
        # Answer, failure and Stop alike: what the Deck's memory reads now, before anything lets the AI go.
        await log_memory_after_answer(ollama_base, ask_diagnostics["models_attempted"])
