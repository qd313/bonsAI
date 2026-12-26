"""Title: A fake streamed answer from Ollama, for back-end tests

Purpose: One stand-in for the HTTP response `urllib.request.urlopen` returns while Ollama streams
an answer: it replays a list of NDJSON lines through `read1`, the same read call the real stream
uses, and works as a context manager the way the real response does.
Used for: tests/test_ollama_service.py (the answer's own stream), tests/test_chat_summary_service.py and
tests/test_chat_summary_title.py (plan 68's summary call, which reuses the answer's streamed call; they
also share the stand-in plugin and the one-line reply below).
Solves: The same 20-line fake class was written out in each of those files (a back-end-test
duplication scripts/ratchet.py's duplicate_lines_be_tests counts); plan 68's summary tests added a
third copy before it was lifted here.
Does not: Pause, fail, or time out -- a test that needs a slow or broken response still builds
its own, because what it is testing is exactly that difference.
"""
from __future__ import annotations

import json
import threading


def ndjson_response(lines: list[str]):
    """A fake urlopen response that replays ``lines`` as NDJSON, one line each, then ends."""
    body = ("\n".join(lines) + "\n").encode("utf-8")
    idx = {"i": 0}

    class _Rsp:
        def read1(self, n: int):
            chunk = body[idx["i"] : idx["i"] + n]
            idx["i"] += len(chunk)
            return chunk

        def close(self) -> None:
            pass

        def __enter__(self):
            return self

        def __exit__(self, *_):
            pass

    return _Rsp()


class FakePlugin:
    """The handful of attributes ``write_chat_summary`` reads and sets on ``plugin`` -- the same
    ones the real Plugin class carries for the answer's own streamed call."""

    def __init__(self):
        self._abort_current_ollama_chat = threading.Event()
        self._chat_resp_ready_evt = None
        self._active_ollama_chat_http_response = None
        self._active_ollama_chat_pc_ip = None
        self._active_ollama_chat_model = None

    def _abort_ollama_chat_check(self) -> bool:
        return self._abort_current_ollama_chat.is_set()


def one_line_reply(text: str):
    """A fake streamed reply holding ``text`` as the whole assistant message."""
    return ndjson_response([json.dumps({"message": {"role": "assistant", "content": text}, "done": True})])


def ask_with_fake_pieces(*pieces: str, logger=None, mode: str = "strategy", on_delta=None, chunk: int = 0, attachment_errors: list | None = None, terse_branch_menu: bool = False) -> dict:
    """What post_ollama_chat hands back when the model streams ``pieces``, one reply each.

    Every piece but the last ends on the length limit, so the soft continue asks for the next one;
    the last ends normally. ``chunk`` streams each piece in bits of that many letters, so a test can see
    what the screen is handed along the way (``on_delta``). The tests read the result's "response",
    the text a person is shown.
    """
    from unittest.mock import MagicMock, patch

    from backend.ask.ollama_service import post_ollama_chat

    responses = []
    for i, text in enumerate(pieces):
        reason = "length" if i < len(pieces) - 1 else "stop"
        bits = [text[at:at + chunk] for at in range(0, len(text), chunk)] if chunk > 0 else [text]
        responses.append(ndjson_response([
            *(json.dumps({"message": {"role": "assistant", "content": bit}}) for bit in bits),
            json.dumps({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": reason}),
        ]))
    with patch("backend.ask.ollama_service.urllib.request.urlopen") as urlopen:
        urlopen.side_effect = responses
        return post_ollama_chat(
            "http://127.0.0.1:11434/api/chat", "qwen2.5:1.5b", [{"role": "user", "content": "q"}],
            60, [], [], [], attachment_errors or [], logger or MagicMock(), mode, "5m",
            cancel_requested=lambda: False, think_effort="off", on_delta=on_delta, terse_branch_menu=terse_branch_menu,
        )
