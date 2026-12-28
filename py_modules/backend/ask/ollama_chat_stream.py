"""Title: The one raw streamed call to Ollama

Purpose: This is the single HTTP call that actually talks to Ollama's ``/api/chat`` endpoint
and reads the answer back as it is typed, one small piece at a time. It periodically publishes
what has arrived so far to whoever is showing the live-typing effect, and checks constantly
whether the person has pressed Stop so a long answer can be interrupted promptly.

Used for: `_stream_ollama_chat_once()` is called once per attempt by the entry point in
ollama_service.py, which drives the retry loop (soft continue on a cut-off answer, silent
retry when a model cannot "think") around this one call.

Solves: The mechanics of reading a streamed NDJSON response -- buffering partial lines,
throttling how often a partial parse runs, freezing the "thinking to first answer" clock,
and shaping every kind of failure (HTTP error, timeout, cancelled, malformed stream) into the
same small dict shape -- are involved enough to deserve their own file, separate from the
retry and formatting logic built on top of them.

Does not: Decide whether to retry, stitch a soft continue back together, or format the final
reply -- that is the entry point in ollama_service.py. This file makes exactly one request
and returns.

How it works: `_stream_ollama_chat_once()` runs in this order.
  1. It works out how much room the model has (the window), shortens the visible half of the
     reply budget if the prompt would not fit, and builds the request body.
  2. It opens the connection (handing the socket to the caller the moment it connects, so a Stop
     before the first word can end it) and reads the reply in small chunks, cutting each chunk into
     complete lines. Each line is one small JSON piece of the answer or of the model's thinking.
  3. Every piece is added to a running buffer. The answer so far is handed to the live-typing
     hook at most every tenth of a second, again when the AI falls silent, and at Stop
     (live_answer_feed.py). The seconds spent thinking are frozen at the first answer piece.
  4. Between chunks it checks whether the person pressed Stop, and whether the reply has grown
     past the safety limits (`ollama_reply_limits.py`); either one closes the connection early.
     It also checks whether the answer so far has fallen into a loop (one line written again and
     again, `answer_loop_stop.py`); if so it closes the connection and ends as a normal finish
     (done_reason "loop"), and the caller trims the repeats.
  5. When the stream ends it returns the text and the numbers Ollama reported, or one small
     failure dict for a cut-off, an HTTP error, a timeout or a stop. The wording of the
     stopped, HTTP, unreachable, timed-out and unexpected-error replies lives in
     ollama_stream_failures.py.
"""

import json
import math
import socket
import time
import urllib.error
import urllib.request
from typing import Any, Callable, Optional, Sequence

from backend.core.early_socket_connection import open_reporting_socket
from backend.ollama.ollama_reply_limits import (
    MAX_STREAM_ANSWER_CHARS,
    MAX_STREAM_LINE_BYTES,
    close_quietly,
    note_reply_too_large,
    read_error_body,
)

from backend.answer.answer_loop_stop import trim_looping_tail
from backend.answer.answer_pieces_join import pieces_for_live_view
from backend.answer.bonsai_stream_tags import extract_bonsai_status
from backend.answer.copied_status_example import CopiedStatusExample
from backend.ask.live_answer_feed import LiveAnswerFeed
from backend.ask.ollama_loading_line import start_model_stream
from backend.ask.ollama_stream_failures import (
    REST_ERROR,
    _is_thinking_unsupported_error,
    REST_LOST,
    REST_TOO_SLOW,
    broke_off,
    cancelled_reply,
    ended_early_reply,
    failed_call_reply,
    http_error_reply,
    streamed_error_reply,
    why_it_broke,
)
from backend.answer.soft_continue_repeat_trim import join_continued_piece
from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence
from backend.ollama.ollama_keep_alive_rule import ai_is_on_this_deck
from backend.ollama.token_accounting_service import known_window_tokens, resolve_window_tokens
from backend.ask.ollama_window_fit import (
    MIN_VISIBLE_NUM_PREDICT,
    clamp_num_predict_to_window,
    estimate_prompt_tokens,
    ollama_base_from_chat_url,
    prompt_window_warning,
)

# The most one read takes from the stream. The loop reads with ``read1``, which hands back whatever
# the model has already sent, up to this cap, instead of ``read``, which waits for the whole cap to
# fill. One streamed piece is about 135 bytes, so ``read(4096)`` held about 30 pieces back before
# passing any on: measured on the Deck, text reached the panel in lumps of about
# 115 letters every 1.5 to 2 seconds with a game running, although the model wrote a piece every
# 50 ms. Stop is re-checked after every read, so short reads also make Stop answer sooner.
OLLAMA_CHAT_READ_CHUNK = 4096

# Minimum gap between partial-text parses while a stream is running.
#
# Parsing on every content delta would re-join the whole answer and re-run two regex passes over
# it, so the per-token cost would grow with the answer — and it would be paid whether or not token
# streaming was enabled, because the same hook also carries model-emitted ``<bonsai-status>``
# thinking blurbs.
#
# 0.1s composes with the two cadences downstream: the snapshot store throttles at
# ``Plugin.PARTIAL_RESPONSE_FLUSH_INTERVAL_S`` (0.12s) and the frontend polls at 150ms, so parsing
# faster than this produces text nobody reads. The terminal parse is a separate call site and is
# never throttled — the final answer must not depend on timing.
OLLAMA_DELTA_PARSE_INTERVAL_S = 0.1

# The back end keeps what a thinking model thinks instead of throwing it away.
# REASONING_LIVE_CHARS is how much of the thinking the live status line carries while the answer
# is still pending (newest text only, so a long think does not balloon every poll).
REASONING_LIVE_CHARS = 600


def _stream_ollama_chat_once(
    url: str,
    model_name: str,
    messages: list,
    request_timeout_seconds: int,
    logger: Any,
    budgets: dict,
    ask_mode: str,
    keep_alive: str,
    cancel_requested: Optional[Callable[[], bool]],
    on_http_response_opened: Optional[Callable[[Any], None]],
    on_http_response_done: Optional[Callable[[], None]],
    on_delta: Optional[Callable[..., None]],
    *,
    raw_prefix: str = "",
    earlier_pieces: Sequence[str] = (),
    emit_done_delta: bool = True,
    requested_window_tokens: int = 0,
    reasoning_prefix: str = "",
    reasoning_first_ts: Optional[float] = None,
    reasoning_frozen_seconds: Optional[float] = None,
    on_connection_opened: Optional[Callable[[Any], None]] = None,
    end_on_loop: bool = False,
) -> dict:
    """One streamed ``/api/chat`` POST. Returns raw/visible text; does not format the final reply.

    ``earlier_pieces`` are the pieces ``raw_prefix`` was joined from; ``pieces_for_live_view`` joins them for the screen.
    ``raw_prefix`` is prior soft-continue assistant raw. Partial parses extract status/fence
    over ``raw_prefix + this segment`` so leading spaces on a continue chunk are not stripped
    away from the stitch boundary.

    ``reasoning_prefix`` / ``reasoning_first_ts`` / ``reasoning_frozen_seconds`` are the same idea
    for the model's *thinking* text: a soft continue keeps one thinking buffer and one
    "first thinking chunk" clock across both requests, so the caller hands back in what it got out
    last time. ``reasoning_first_ts`` is ``None`` until the first thinking chunk of the whole
    exchange arrives. ``reasoning_frozen_seconds`` is ``None`` until the first answer chunk of the
    whole exchange arrives, at which point it is set once and never changed again — a thinking
    chunk that shows up after that does not move it.

    ``on_connection_opened(sock)`` is called with the connection's socket as soon as it is connected,
    before the question is sent: Ollama sends its reply headers only when the first word is ready, so
    until then there is no response to close, and a Stop needs the socket to end a model that is still
    loading. It is called again with ``None`` when this request is over, however it ends, so the caller
    never keeps a dead socket. Without it the call opens exactly as before.

    ``end_on_loop``: close the connection and end as a normal finish (done_reason "loop") once the answer
    so far is one line written again and again. Only a caller that trims the repeats afterwards (the
    main answer, ollama_service.post_ollama_chat) turns it on; the chat summary and the picture guess
    read to the end as before.
    """

    def _should_cancel() -> bool:
        return bool(cancel_requested and cancel_requested())

    def _for_live_view(piece: str) -> str:
        return pieces_for_live_view([*(earlier_pieces or (raw_prefix,)), piece])

    num_predict = int(budgets.get("num_predict") or 800)
    think_wire = budgets.get("think", False)
    # The window is not assumed. Ollama's default of 4,096 is not a property of the model or of
    # the machine -- the Deck's own model advertises 131,072 -- so assuming it would treat a
    # server that has been given a bigger window as if it had not, and replies would be trimmed
    # to fit room that was never the real limit.
    #
    # Asking costs a round trip, so it is not done on the ordinary path. What is known already
    # is used first; the server is only asked when that would mean shortening someone's reply.
    # That is the one moment the answer can change what a person gets, and on a prompt that
    # fits, nothing extra happens at all.
    ollama_base = ollama_base_from_chat_url(url)
    visible_num_predict = int(budgets.get("visible_num_predict") or num_predict)
    thinking_budget = int(budgets.get("thinking_budget") or 0)
    if requested_window_tokens > 0:
        # The plugin chose this size for the session, so it is also what the budget works to.
        window_tokens = requested_window_tokens
    else:
        window_tokens = known_window_tokens(ollama_base, model_name)
        if estimate_prompt_tokens(messages, model_name) + num_predict > window_tokens:
            window_tokens = resolve_window_tokens(ollama_base, model_name, logger=logger)
    # Shrink the visible half of num_predict, never the thinking half, so a
    # prompt that would otherwise overflow the window sends a shorter reply instead of losing
    # its own start on the wire. A prompt that already fits gets num_predict back unchanged.
    clamped_num_predict = clamp_num_predict_to_window(
        messages,
        visible_num_predict,
        thinking_budget,
        window_tokens=window_tokens,
        model_name=model_name,
    )
    if clamped_num_predict != num_predict:
        logger.warning(
            "ask_ollama: clamping num_predict %d -> %d (visible floor %d, thinking budget %d kept "
            "whole) so a ~%d-token prompt fits the %d-token window model=%s",
            num_predict,
            clamped_num_predict,
            MIN_VISIBLE_NUM_PREDICT,
            thinking_budget,
            estimate_prompt_tokens(messages, model_name),
            window_tokens,
            model_name,
        )
    num_predict = clamped_num_predict
    body_dict = {
        "model": model_name,
        "messages": messages,
        # stream:true returns HTTP headers + HTTPResponse promptly; stream:false buffers the full completion first.
        "stream": True,
        "keep_alive": keep_alive,
        # A boolean from the budgets: false (thinking off) keeps the whole num_predict budget for
        # visible output; when the person turned thinking on, a separate thinking budget is added
        # to num_predict (see ollama_ask_budgets.py).
        "think": think_wire,
        "options": {
            "num_predict": num_predict,
            "temperature": 0.42 if ask_mode == "strategy" else 0.4,
        },
    }
    if requested_window_tokens > 0:
        # Say how much room this needs rather than accepting the server's default, which on the
        # Deck is 4,096 against a model that can hold 131,072. The same number is sent on every
        # request of the session on purpose: a DIFFERENT number makes the server reload the model,
        # measured at 5.7 to 8.1 seconds idle and 10 to 16 with a game running, while repeating the
        # same one costs nothing (measured 0.0 seconds, three times over).
        body_dict["options"]["num_ctx"] = requested_window_tokens
    payload = json.dumps(body_dict).encode("utf-8")
    window_warning = prompt_window_warning(
        messages, num_predict, window_tokens=window_tokens, model_name=model_name
    )
    if window_warning:
        logger.warning(window_warning)
    logger.info(
        "ask_ollama: POST %s model=%s payload_bytes=%d num_predict=%d think=%s",
        url,
        model_name,
        len(payload),
        num_predict,
        think_wire,
    )
    # What the model has written in this piece so far: read at a Stop too, so a later piece's words are not lost.
    deltas: list[str] = []
    wrote = bool(raw_prefix.strip())  # whether the AI wrote any of the answer, also what is held back or never shown
    opening = CopiedStatusExample(messages, first_piece=not raw_prefix)
    waiting = start_model_stream(ask_mode, think_wire)  # told the first word, and Ollama's own times at the end
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        if on_connection_opened is None:
            opened = urllib.request.urlopen(req, timeout=request_timeout_seconds)
        else:
            opened = open_reporting_socket(req, request_timeout_seconds, on_connection_opened)
        with opened as resp:
            if on_http_response_opened:
                try:
                    on_http_response_opened(resp)
                except Exception:
                    logger.exception("ask_ollama: on_http_response_opened hook failed model=%s", model_name)
            try:
                pending = b""
                # The model's own thinking text, kept in a buffer separate from the answer
                # (``deltas``) so the two never get mixed up on the way to the screen.
                thinking_deltas: list[str] = []
                local_first_thinking_ts = reasoning_first_ts
                local_frozen_seconds = reasoning_frozen_seconds
                stream_err_txt: Optional[str] = None
                done_flag = False
                done_meta: dict = {}
                # Security review 0.6.0, finding 6: a fake Ollama must not be able to fill the
                # Deck's memory. These count what has been streamed (answer text and thinking
                # text together) and remember which limit, if any, was hit. See
                # ollama_reply_limits.py for the numbers.
                streamed_chars = 0
                cut_off: Optional[tuple[str, int, str]] = None
                loop_seen, loop_check_at = False, 0  # a looping answer ends the stream; when to look next

                def _publish_partial(joined: str) -> None:
                    if not on_delta:
                        return
                    joined = join_continued_piece(raw_prefix, joined, final=False)
                    _thinking, _visible = extract_bonsai_status(_for_live_view(joined))
                    _visible = hide_incomplete_strategy_branch_fence(_visible)
                    _reasoning_buf = reasoning_prefix + "".join(thinking_deltas)
                    _reasoning_partial = _reasoning_buf[-REASONING_LIVE_CHARS:] if _reasoning_buf else None
                    note_thinking = getattr(on_delta, "note_thinking", None)  # all of it, for its newest lines
                    if note_thinking:
                        note_thinking(_reasoning_buf)
                    _reasoning_seconds: Optional[int] = None
                    if local_frozen_seconds is not None:
                        _reasoning_seconds = local_frozen_seconds
                    elif local_first_thinking_ts is not None:
                        _reasoning_seconds = int(time.monotonic() - local_first_thinking_ts)
                    on_delta(
                        _visible,
                        False,
                        _thinking,
                        reasoning_partial=_reasoning_partial,
                        reasoning_seconds=_reasoning_seconds,
                        raw_text=raw_prefix + joined,
                    )

                # When the screen is handed the answer: as pieces arrive, in a silence, and at Stop.
                feed = LiveAnswerFeed(
                    lambda: _publish_partial("".join(deltas)), OLLAMA_DELTA_PARSE_INTERVAL_S, on_delta,
                    bool(raw_prefix), logger, model_name,
                )

                def _apply_stream_obj(jo: dict) -> None:
                    nonlocal stream_err_txt, done_flag, local_first_thinking_ts, local_frozen_seconds
                    nonlocal streamed_chars, cut_off, loop_seen, loop_check_at, wrote
                    err_any = jo.get("error")
                    if err_any is not None:
                        if isinstance(err_any, dict):
                            stream_err_txt = str(
                                err_any.get("message") or err_any.get("detail") or "ollama error"
                            )
                        else:
                            stream_err_txt = str(err_any)
                    msg_blk = jo.get("message") if isinstance(jo.get("message"), dict) else {}
                    mc = msg_blk.get("content")
                    mt = msg_blk.get("thinking")
                    got_content = isinstance(mc, str) and bool(mc)
                    got_thinking = isinstance(mt, str) and bool(mt)
                    if got_content:
                        streamed_chars += len(mc)
                        wrote = wrote or not mc.isspace()
                    if got_thinking:
                        streamed_chars += len(mt)
                    if streamed_chars > MAX_STREAM_ANSWER_CHARS and cut_off is None:
                        cut_off = ("the streamed answer", MAX_STREAM_ANSWER_CHARS, "characters")
                    if got_thinking:
                        thinking_deltas.append(mt)
                        if local_first_thinking_ts is None:
                            local_first_thinking_ts = time.monotonic()
                    if got_content:
                        deltas.append(opening.feed(mc))
                        # First answer chunk of the whole exchange: freeze the "first thinking to
                        # first answer" clock right here. A thinking chunk that arrives later is
                        # still appended to the buffer, but this number does not move again — the
                        # folded line's seconds must read the same the whole time the answer streams.
                        if local_frozen_seconds is None and local_first_thinking_ts is not None:
                            local_frozen_seconds = max(
                                1, math.ceil(time.monotonic() - local_first_thinking_ts)
                            )
                    if end_on_loop and got_content and "\n" in mc and not loop_seen and streamed_chars >= loop_check_at:
                        # Looked at again after a tenth more text, so the cost stays in step with the answer.
                        loop_check_at = streamed_chars + streamed_chars // 10 + 200
                        loop_seen = trim_looping_tail("".join([raw_prefix, *deltas])) is not None
                    if got_content or got_thinking:
                        waiting.heard(got_thinking, deltas)
                        feed.piece()
                    if jo.get("done"):
                        deltas.append(opening.rest())
                        done_flag = True
                        for _k in ("done_reason", "eval_count", "prompt_eval_count", "load_duration", "prompt_eval_duration"):
                            if jo.get(_k) is not None:
                                done_meta[_k] = jo.get(_k)

                while True:
                    if _should_cancel():
                        try:
                            resp.close()
                        except Exception:
                            pass
                        logger.info("ask_ollama: cancelled mid-request model=%s", model_name)
                        return cancelled_reply("".join(deltas))
                    while True:
                        nl = pending.find(b"\n")
                        if nl < 0:
                            break
                        line = pending[:nl].strip()
                        pending = pending[nl + 1 :]
                        if not line:
                            continue
                        try:
                            jo = json.loads(line.decode("utf-8", "replace"))
                        except json.JSONDecodeError:
                            if _should_cancel():
                                return cancelled_reply("".join(deltas))
                            logger.warning(
                                "ask_ollama: NDJSON decode skip model=%s line=%s",
                                model_name,
                                line[:200],
                            )
                            continue
                        if isinstance(jo, dict):
                            _apply_stream_obj(jo)
                        if done_flag or cut_off is not None or loop_seen:
                            break
                    if not done_flag and cut_off is None and len(pending) > MAX_STREAM_LINE_BYTES:
                        # Everything complete has been taken off ``pending`` above, so what is left is
                        # one line that has not ended yet, and it is already past any real line.
                        cut_off = ("one streamed line", MAX_STREAM_LINE_BYTES, "bytes")
                    if done_flag or cut_off is not None or loop_seen:
                        break
                    try:
                        chunk = resp.read1(OLLAMA_CHAT_READ_CHUNK)
                    except Exception as exc:
                        if _should_cancel():
                            logger.info("ask_ollama: read interrupted by cancel model=%s (%s)", model_name, exc)
                            return cancelled_reply("".join(deltas))
                        raise
                    if not chunk:
                        break
                    pending += chunk
                if loop_seen and not done_flag:
                    # A normal end, not a failure or a Stop: closing the connection makes Ollama stop
                    # writing, and the caller trims the repeats and asks for no more.
                    close_quietly(resp)
                    done_flag, pending = True, b""
                    done_meta["done_reason"] = "loop"
                    logger.info("ask_ollama: answer is looping — stream ended early model=%s", model_name)
                if cut_off is not None:
                    close_quietly(resp)
                    # The flood itself is not kept with the answer, only named as the AI's error.
                    return broke_off(
                        {"success": False, "response": note_reply_too_large(*cut_off, logger=logger)}, REST_ERROR, []
                    )
                if pending.strip():
                    try:
                        jo_tail = json.loads(pending.strip().decode("utf-8", "replace"))
                    except json.JSONDecodeError:
                        jo_tail = None
                    if isinstance(jo_tail, dict):
                        _apply_stream_obj(jo_tail)
                if stream_err_txt:
                    return broke_off(streamed_error_reply(url, model_name, stream_err_txt), REST_ERROR, deltas, wrote)
                if not done_flag:
                    if not wrote and any(isinstance(m, dict) and m.get("images") for m in messages):
                        # A picture in the request and nothing back: the AI's picture reader
                        # gave up (the Deck's graphics chip ran out of memory). Say what to try.
                        # Closing the game only frees memory for an AI on this Deck, not one on a PC.
                        advice = "Close your game, or set" if ai_is_on_this_deck(url) else "Set"
                        ended = {"success": False, "response": (
                            f"The picture was too big for the AI to read. {advice} Picture quality to "
                            "Save memory in Settings. Then ask again."
                        )}
                    else:
                        ended = ended_early_reply(url, model_name)
                    logger.warning("ask_ollama: stream ended early wrote=%s: %s", wrote, ended["response"])
                    return broke_off(ended, REST_LOST, deltas, wrote)
                assistant_raw = "".join(deltas)
                # A soft continue: the model re-opens the hidden block it was cut inside (keep one
                # opener) and often writes again text it already wrote (keep it once).
                assistant_raw = join_continued_piece(raw_prefix, assistant_raw)
                # The model spent its whole budget thinking and the stream ended
                # with no answer at all. There is no first-answer-chunk to freeze the clock at, so
                # it freezes here instead, at the end of the stream. A soft continue never reaches
                # this branch with reasoning already frozen from an earlier segment and no content
                # this segment — ``should_continue`` only fires when this segment's own text was
                # non-empty, so "no answer yet" can only happen on the very first segment.
                if (
                    local_first_thinking_ts is not None
                    and local_frozen_seconds is None
                    and not assistant_raw.strip()
                ):
                    local_frozen_seconds = max(1, math.ceil(time.monotonic() - local_first_thinking_ts))
                reasoning_buffer_out = reasoning_prefix + "".join(thinking_deltas)
                thinking_summary, visible_full = extract_bonsai_status(_for_live_view(assistant_raw))
                visible_full = hide_incomplete_strategy_branch_fence(visible_full or "")
                # Completion telemetry, always on: done_reason=length with raw_len=0 means the
                # model spent the whole num_predict budget on hidden thinking (the cause of
                # "no response" on gemma4) — this line keeps that failure mode visible.
                logger.info(
                    "ask_ollama: stream done model=%s done_reason=%s eval_count=%s prompt_eval=%s "
                    "raw_len=%d visible_len=%d num_predict=%d think=%s",
                    model_name,
                    done_meta.get("done_reason"),
                    done_meta.get("eval_count"),
                    done_meta.get("prompt_eval_count"),
                    len(assistant_raw),
                    len(visible_full or ""),
                    num_predict,
                    think_wire,
                )
                if on_delta and emit_done_delta:
                    try:
                        on_delta(visible_full, True, thinking_summary)
                    except Exception:
                        logger.exception("ask_ollama: on_delta terminal hook failed model=%s", model_name)
                if _should_cancel():
                    return cancelled_reply("".join(deltas))
                waiting.stream_ended(done_meta)
                return {
                    "success": True,
                    "assistant_raw": assistant_raw,
                    "thinking_summary": thinking_summary,
                    "visible_raw": visible_full,
                    "done_reason": done_meta.get("done_reason"),
                    "eval_count": done_meta.get("eval_count"),
                    "prompt_eval_count": done_meta.get("prompt_eval_count"),
                    # This segment's thinking, handed back so a soft continue can carry it
                    # (and the "first thinking chunk" clock) into the next request.
                    "reasoning_buffer": reasoning_buffer_out,
                    "reasoning_first_ts": local_first_thinking_ts,
                    "reasoning_frozen_seconds": local_frozen_seconds,
                }
            finally:
                # The rest goes to the screen first where a Stop may still need it: a Stop, or a part cut at the
                # length limit (the next one says nothing for a while).
                feed.close(publish_last=_should_cancel() or done_meta.get("done_reason") == "length")
                if on_http_response_done:
                    try:
                        on_http_response_done()
                    except Exception:
                        logger.exception("ask_ollama: on_http_response_done hook failed model=%s", model_name)
    except urllib.error.HTTPError as e:
        body = read_error_body(e)
        logger.warning(
            "ask_ollama: HTTPError code=%s model=%s body_len=%d body=%s",
            e.code,
            model_name,
            len(body),
            body[:4000],
        )
        unsupported = _is_thinking_unsupported_error(e.code, body)
        return broke_off(http_error_reply(url, e.code, body, model_name, unsupported), REST_ERROR, deltas, wrote)
    except urllib.error.URLError as e:
        if _should_cancel():
            # A Stop before the first word shuts the socket under the blocked call, which urllib
            # reports as a dropped connection. That is the Stop working, not a failure.
            logger.info("ask_ollama: connection ended by cancel model=%s (%s)", model_name, e)
            return cancelled_reply("".join(deltas))
        logger.warning("ask_ollama: could not connect model=%s: %s", model_name, e)
        return broke_off(failed_call_reply(url, e, model_name, request_timeout_seconds), why_it_broke(e), deltas, wrote)
    except (TimeoutError, socket.timeout) as e:
        if _should_cancel():
            return cancelled_reply("".join(deltas))
        return broke_off(failed_call_reply(url, e, model_name, request_timeout_seconds), REST_TOO_SLOW, deltas, wrote)
    except Exception as e:
        if cancel_requested and cancel_requested():
            logger.info("ask_ollama: treating error as cancel model=%s err=%s", model_name, e)
            return cancelled_reply("".join(deltas))
        logger.exception("ask_ollama: unexpected error model=%s", model_name)
        return broke_off(failed_call_reply(url, e, model_name, request_timeout_seconds), why_it_broke(e), deltas, wrote)
    finally:
        if on_connection_opened is not None:
            try:
                on_connection_opened(None)
            except Exception:
                logger.exception("ask_ollama: on_connection_opened clear failed model=%s", model_name)
