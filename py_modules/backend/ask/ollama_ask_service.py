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
1. Load settings and take the roleplay character voice the request already picked (``roleplay_meta``).
   Only a caller with none has one picked here, with `build_roleplay_system_suffix_meta()`. The pick
   happens once per question on purpose: the "surprise me" random character rolls a dice, and calling
   it twice would give two different characters -- one that wrote the answer, one the rest goes by.
2. Prepare any attached screenshots and build the system prompt (the instructions sent to the
   model along with the question), then, if a character voice was chosen, append it with
   `apply_roleplay_to_system_content()`.
3. Work out the list of models to try, in order, with `resolve_ask_model_routing()`: the
   person's saved order, a policy/tier filter on top, then a cross-check against what Ollama
   actually has installed right now. This runs BEFORE the chat's memory is planned (step 4) --
   the memory step needs to know which model will answer and how much room it was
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
   trying five more models a person did not ask for. An answer that broke off after words keeps
   them, unless a time-out (or that picture error) passes it on in its first piece; the next
   model's words then count, and the earlier ones stay only if no later model gives any.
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
from backend.ask.answer_plan import GLANCE, AnswerPlan, length_and_thinking
from backend.ask.ask_payload import screen_ask_attachments
from backend.knowledge.knowledge_base_glossary import glossary_for_prompt
from backend.chats.chat_memory_step import add_chat_memory_to_prompt
from backend.ask.no_models_reply import no_models_message, own_error_message
from backend.ask.ollama_ask_extras import (
    build_ollama_request_extras,
    resolve_ask_model_routing,
    with_pyro_carousel_tip,
)
from backend.ask.ollama_service import post_ollama_chat
from backend.ask.ollama_stop_service import record_chat_socket
from backend.prompts.ollama_prompts import picture_user_message
from backend.ask.ollama_attempt_outcome import (
    another_model_takes_over,
    body_looks_out_of_memory,
    strip_ollama_http_body,
)
from backend.ask.ollama_loading_line import thinking_phase_args, wait_of, watch_model_load
from backend.ask.ollama_stream_delta import make_delta_publisher
from backend.ask.stop_keeps_prose import drop_reason_if_nothing_is_kept
from backend.ask.stopped_answer_details import note_model_at_stop
from backend.answer.response_verify import build_live_spoiler_cover
from backend.spoilers.ending_question_cover import ending_cover_applies
from backend.ollama.ollama_keep_alive_rule import effective_keep_alive
from backend.ollama.ollama_memory_guard import ask_memory_warning, log_memory_after_answer
from backend.prompts.reply_language_service import resolve_effective_reply_language
from backend.ollama.ollama_routing import (
    is_ollama_model_missing_error,
    no_installed_routing_models_message,
)
from backend.ollama.ollama_urls import normalize_ollama_base
from backend.settings.settings_wish_look import look_before_the_answer

logger = decky.logger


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
    answer_plan: Optional[AnswerPlan] = None,
    names_to_cover: Collection[str] = (),
    roleplay_meta: Any = None,
) -> dict[str, Any]:
    """Orchestrate attachment prep, prompt assembly, and model fallback request execution.

    ``chat`` is the whole chat this question belongs to -- its turns, its own summary
    and its id -- read once by the caller (``game_ai_request.py``) via ``Plugin.chat_for_request``.
    ``chat_turns`` alone still works for a caller with no chat id to give (``scripts/kb/eval_kb_answers.py``);
    when both are given, ``chat`` wins.

    ``courtesy_turn``: the caller judged the question a thank-you, a greeting or
    an off-topic one. The prompt then asks for one short friendly sentence (see
    ``build_system_prompt``). The caller also sends no ``chat``, so no earlier turn reaches the AI.

    ``turn_flags``: named facts the caller worked out about this turn before asking
    (see ``kb_notes_turn_flags.prompt_turn_flags``); passed straight to the prompt builder.

    ``answer_plan``: the length, the thinking and the steps of this answer (answer_plan.py). None: the
    saved style and thinking settings count.

    ``names_to_cover``: the names the live answer and thinking are covered by beside those in the text sent
    (``build_live_spoiler_cover``). They never go to the AI.

    ``roleplay_meta``: the character the request picked for this question. None (a script or a test
    calling on its own): picked here.

    ``question_for_display``: the person's own words, exactly as the sanitizer passed them along,
    before the caller may have added a reply_followup chip header or a bare follow-up's own
    reminder text onto ``question`` for the model's benefit. Falls back to ``question`` itself
    when a caller does not pass it, so a test or script that does not know about it still works.
    Every progress line and live safety check in this function that quotes "the question" for a
    person to read uses this, never ``question``: otherwise the reminder's own opening words are
    read back on the "Model's warming up for…" line.
    """
    display_question = question_for_display.strip() or question
    plugin_inst = plugin
    active_request_id = plugin_inst._active_request_id()

    url = plugin_inst._build_ollama_chat_url(pc_ip)
    settings = await plugin_inst.load_settings()
    # The character the request already picked (roleplay_meta), else picked here, once. A random
    # character rolls afresh each call, and the request goes by its pick: the Spy's lies above all.
    rp_meta = roleplay_meta or build_roleplay_system_suffix_meta(settings, ask_mode)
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
    reply_verbosity, think_effort = length_and_thinking(answer_plan, settings)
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
        glossary_game_title=glossary_game_title, glossary_terms=glossary_terms, courtesy_turn=courtesy_turn,
        turn_flags=turn_flags, answer_plan=answer_plan,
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

    # The spoiler safety net -- the live half (belt and braces alongside the finished-reply
    # cover in game_ai_request.py). The whole policy lookup lives behind this call.
    # question=display_question, not question: a reply_followup chip header or a bare follow-up's
    # own reminder text must never count as the person having named a protected thing themselves
    # -- the same reasoning the finished-reply cover already applies.
    cover_live_spoilers = build_live_spoiler_cover(
        consent=strategy_spoiler_consent, app_id=app_id, app_name=app_name,
        strategy_domain=strategy_domain_guidance or ask_mode == "strategy",
        title_profile=strategy_title_profile, question=display_question, system_content=system_content,
        names_to_cover=names_to_cover,  # as handed in: it may carry what a list of bosses may show
    )

    # An ending question ("How does Hollow Knight end?") gets its WHOLE answer inside one
    # cover, every mode; game_ai_request.py does the same to the finished answer, from the same inputs.
    cover_ending = ending_cover_applies(
        display_question, consent=strategy_spoiler_consent, title_profile=strategy_title_profile
    )
    if cover_ending:
        cover_live_spoilers = cover_live_spoilers.for_an_ending()

    # The model choice comes before the memory step: it only reads settings, installed models,
    # a pin and whether images are attached, and the memory step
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
        policy_tier,
        non_foss_unlocked,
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
    # itself is already final. Its "system_prompt" field is refreshed once ``add_chat_memory_to_prompt``
    # has run; the dead-end returns for "no Ollama", "no model to try" and "low memory" and the Stop
    # during the summary never reach that point, so they report the prompt as it stood before
    # memory was even planned.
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
    ollama_extras["whole_answer_covered"] = cover_ending  # whatever becomes of the answer
    if not installed_tags:
        # Whatever the try order or the policy tier says, there is no model to try: a tier message
        # would describe a case that cannot occur here. Say that the AI is not set up, or, when it is
        # and the read of its list failed (a busy AI), that no answer arrived and why.
        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return {
            "success": False,
            "response": no_models_message(ollama_host, ollama_base),
            "model_policy_disclosure": None,
            **ollama_extras,
        }
    if not models_to_try:
        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return {
            "success": False,
            "response": no_installed_routing_models_message(
                installed_tags, policy_tier, non_foss_unlocked, not is_loopback_ollama_host(ollama_host)
            ),
            "model_policy_disclosure": None,
            **ollama_extras,
        }
    # On this Deck, read free memory before the model loads; short means warn and load nothing.
    short = await ask_memory_warning(ollama_base, models_to_try[0], ask_diagnostics, ollama_extras)
    if short is not None:
        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return short
    ask_diagnostics["models_after_installed_filter"] = list(models_to_try)
    # A wish about one of bonsAI's own settings gets the offer to change it in place of an answer.
    offer, first_limit = await look_before_the_answer(plugin_inst, token_stream_request_id, url=url,
            model=models_to_try[0], keep_alive=keep_alive, settings=settings, app_id=app_id, app_name=app_name,
            limit=request_timeout_seconds)
    if offer:
        return {**offer, **ollama_extras}
    # The chat's own summary, when it has outgrown its room, then what the chat has already
    # covered, appended at the END of what the AI is told -- one call, so this file
    # only acts on what comes back. See add_chat_memory_to_prompt() for the order of events.
    system_content, chat_summary_mark, summary_stopped = await add_chat_memory_to_prompt(
        plugin_inst, chat=chat, chat_turns=chat_turns, system_content=system_content,
        question=question, ask_mode=ask_mode, think_effort=think_effort,
        ollama_base=ollama_base, model_name=models_to_try[0], url=url, keep_alive=keep_alive,
        reply_language=reply_language, active_request_id=active_request_id, app_name=app_name,
        character_enabled=bool(settings.get("ai_character_enabled")),
        character_preset_id=rp_meta.resolved_preset_id, attached_chars=len(proton_log_attachment or ""),
        full_answer=answer_plan is not None and answer_plan.length != GLANCE,
    )
    if summary_stopped:
        # Same shape a Stop mid-answer returns (see result.get("cancelled") in this function): no answer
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
        # The screen learns the turn's consent only from the finished result
        # unless it is published here, and covers every hidden block that streams in before then.
        plugin_inst._publish_spoiler_consent(token_stream_request_id, ollama_extras["strategy_spoiler_consent_effective"])
        on_delta_cb = make_delta_publisher(
            plugin_inst, token_stream_request_id, first_signal,
            thinking_phase_args(settings, app_name, ask_mode, display_question, rp_meta.resolved_preset_id),
            cover_live_spoilers, cover_ending, terse and ask_mode != "strategy",
        )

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
        words_read = None  # an answer that broke off and was passed on: kept if no later model gives words

        for model_idx, model_name in enumerate(models_to_try):
            loading_timer = None
            if isinstance(active_request_id, int):
                phase_args = thinking_phase_args(settings, app_name, ask_mode, display_question, rp_meta.resolved_preset_id)
                plugin_inst._publish_thinking_phase_key(
                    active_request_id, "model_retry" if model_idx > 0 else "connecting_model", **phase_args)
                # The longest silent stretch of an Ask is here: a cold model can load for tens of seconds.
                # The watch says whether it is waking or reading, and files how long this wait took.
                loading_timer = watch_model_load(
                    wait_of(plugin_inst, active_request_id), base=ollama_base, model=model_name)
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
                        first_limit if model_idx == 0 else request_timeout_seconds,  # what the look waited for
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
                        think_effort=think_effort,
                        # The Terse stop asks for a branch menu on a Speed or Expert reply, so the reply reader must
                        # read it out (it only did for Strategy). False for everything else.
                        terse_branch_menu=terse,
                        # Let the plugin decide how much room the model gets, instead of taking
                        # the server's default -- 4,096 on the Deck, against a model that can hold
                        # 131,072. Decided once per model per session inside post_ollama_chat.
                        choose_window=True,
                    ),
                )
                if result.get("rest_missing"):
                    note_model_at_stop(plugin_inst)  # while it is still named: Show details says which wrote the words
            finally:
                loading_timer and loading_timer.cancel()
                plugin_inst._active_ollama_chat_pc_ip = None
                plugin_inst._active_ollama_chat_model = None
            result = drop_reason_if_nothing_is_kept(plugin_inst, token_stream_request_id, result)  # its words all covered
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
                ended = {**strip_ollama_http_body(merged), "model_policy_disclosure": None, "cancelled": True}
                if model_name == models_to_try[-1] or not another_model_takes_over(result, requires_vision):
                    return ended
                words_read = ended
                continue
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
                    # The attachment counts go to the verbose app log only (same gating as the
                    # "ollama model attempt failed" line in this loop) -- never into the reply
                    # itself, so nothing shows on screen unless verbose logging is on.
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

            return words_read or strip_ollama_http_body(merged)

        ask_diagnostics["elapsed_seconds"] = round(time.time() - ask_started, 2)
        return words_read or last_failure
    except Exception as exc:
        logger.exception("Ollama request failed")
        return {
            "success": False,
            "response": own_error_message(exc),
            **ollama_extras,
        }
    finally:
        # Answer, failure and Stop alike: what the Deck's memory reads now, before anything lets the AI go.
        await log_memory_after_answer(ollama_base, ask_diagnostics["models_attempted"])
