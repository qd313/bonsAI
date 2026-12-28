"""Title: Sends made-up answers through one copy of the back end

Purpose: For every case, write down each text the screen would be handed: at many moments while the answer is
    written, and once when it is finished. The model's thinking line is written down the same way.
Used for: scripts/hidden_words/hw_count.py, which runs this once for the old copy and once for the new one, each
    in a process of its own: `python hw_drive.py <copy> <cases.json> <out.json> [--plant]`.
Solves: The scratch comparisons repeated the back end's steps by hand, so a step added to the product was not run.
    This calls the product's own live publisher and its own finishing steps.
Does not: Start the AI, reach the network, or read the knowledge base. It does not add the footers and notices the
    plugin puts under an answer, and does not build the choice buttons or the step list.

How it works: the live texts come from backend.ask.ollama_stream_delta's publisher, fed the answer cut short at
every place near a mark, every 13th letter, and letter by letter around a name and through the fixed shapes. The finished text goes through the
same cleanup and name cover as a real Ask. `--plant` leaks on purpose at the two places a text is handed on, so
compare.py can prove it would see a leak.
"""

from __future__ import annotations

import asyncio
import importlib.util
import json
import inspect
import logging
import sys
import threading
import types
from pathlib import Path

_MARKS = set("`~<>/{")
_APP_ID, _APP_NAME = "367520", "Hollow Knight"


def cuts(raw: str, near: list) -> list[int]:
    """How much of the answer has arrived at each moment looked at."""
    at = set(range(13, len(raw), 13)) | {len(raw)}
    for i, ch in enumerate(raw):
        if ch in _MARKS:
            at.update((i + 1, i + 3))
    for first, last in near:
        at.update(range(first, last))
    return sorted(e for e in at if 0 < e <= len(raw))


def plant_answer(text: str) -> str:
    """The leak put in on purpose: every cover becomes an ordinary code box, which a person can read."""
    return text.replace("bonsai-spoiler", "text")


class _Table:
    """Each different text once; the rows hold its number."""

    def __init__(self) -> None:
        self.texts: list[str] = []
        self._at: dict[str, int] = {}

    def add(self, text: str) -> int:
        if text not in self._at:
            self._at[text] = len(self.texts)
            self.texts.append(text)
        return self._at[text]


class _Screen:
    """Stands where the plugin stands for the publisher: keeps what was last handed to the screen."""

    text = ""
    thinking = ""
    chat_for_request = None

    def _update_partial_response(self, _rid, text, _done, _status=None, reasoning_partial=None, **_more):
        self.text, self.thinking = text or "", reasoning_partial or ""

    def __getattr__(self, _name):
        return lambda *a, **k: None


def _refuse_real_network() -> None:
    """The repo's own guard: nothing run here may reach the PC's AI or any other real address."""
    guard = sys.modules.get("no_real_network")  # already there when a test started this program
    if guard is None:
        path = Path(__file__).resolve().parents[2] / "tests" / "no_real_network.py"
        spec = importlib.util.spec_from_file_location("no_real_network", path)
        guard = importlib.util.module_from_spec(spec)
        sys.modules["no_real_network"] = guard
        spec.loader.exec_module(guard)
    guard.install()


def _load(tree: Path):
    """The product's steps, from ``tree`` only."""
    sys.dont_write_bytecode = True
    _refuse_real_network()
    sys.path[:0] = [str(tree / "py_modules"), str(tree / "tests"), str(tree)]
    from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

    install_pwd_stub()
    install_fcntl_and_decky_stubs()
    logging.disable(logging.CRITICAL)
    from backend.answer.answer_pieces_join import pieces_for_live_view
    from backend.answer.bonsai_stream_tags import extract_bonsai_status
    from backend.answer.response_verify import build_live_spoiler_cover, cover_named_spoilers, cover_thinking_text
    from backend.ask.ask_answer_cleanup import take_out_power_suggestion_and_cover_ending
    from backend.ask.ollama_stream_delta import make_delta_publisher
    from backend.spoilers import ending_question_cover
    from backend.spoilers.ending_question_cover import ending_cover_applies
    from backend.spoilers.strategy_entity_extraction import extract_strategy_asked_entity
    from backend.spoilers.strategy_spoiler_policy import protected_spoiler_names
    from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence
    from fake_ollama_stream import ask_with_fake_pieces

    try:
        from backend.answer.copied_status_example import CopiedStatusExample
        from backend.prompts.ollama_prompts import build_bonsai_status_stream_instruction

        sheet = build_bonsai_status_stream_instruction(_APP_NAME, "expert", question_snippet="Why did it crash?")
    except ImportError:  # code from before the status example was taken out of the stream
        CopiedStatusExample, sheet = None, ""
    try:
        from backend.spoilers.unfound_boss_names import UnfoundBossName as unfound_mark
    except ImportError:  # a copy from before bosses without a note were covered
        unfound_mark = None
    # One event loop for the whole run: Windows opens a local connection for each new one, and after a few
    # thousand of them one can hang for good.
    loop = asyncio.new_event_loop()
    return types.SimpleNamespace(**{k: v for k, v in locals().items() if k != "tree"})


def as_many_as_it_takes(function, *values):
    """``function`` with as many of ``values`` as its code knows: a released version may take one fewer at the end."""
    return function(*values[: len(inspect.signature(function).parameters)])


def turn_names(be, case: dict) -> list[str]:
    """The turn's protected names as this copy takes them: the found notes', then, marked, the bosses no note
    brought. A copy from before the mark gets no such name."""
    names = be.protected_spoiler_names(case["question"], case["titles"]) if case["titles"] else []
    if be.unfound_mark and case.get("unfound"):
        extra = be.protected_spoiler_names(case["question"], case["unfound"])
        names += [be.unfound_mark(name) for name in extra if name not in names]
    return names


def drive(be, case: dict, table: _Table, plant: bool) -> dict:
    """One case through the live publisher and the finishing steps."""
    raw, question, mode = case["raw"], case["question"], case["mode"]
    names = turn_names(be, case)
    screen = _Screen()
    cover = be.build_live_spoiler_cover(
        consent=False, strategy_domain=mode == "strategy", app_id=_APP_ID, app_name=_APP_NAME, title_profile="",
        question=question, system_content="", names_to_cover=tuple(names),
    )
    ending = be.ending_cover_applies(question, consent=False, title_profile="")
    if ending and hasattr(cover, "for_an_ending"):  # older code covered an ending in the publisher alone
        cover = cover.for_an_ending()
    publish = be.make_delta_publisher(screen, 1, threading.Event(), {"question": question, "app_name": _APP_NAME},
                                      cover, ending, False)
    # The stream's feed would skip most moments (it hands on by the clock), so the publisher is called here.
    opening = be.CopiedStatusExample([{"role": "system", "content": be.sheet}], first_piece=True) if be.CopiedStatusExample else None
    live, thinking, fed, done_to = [], [], "", 0
    for end in cuts(raw, case["near"]):
        bit, done_to = raw[done_to:end], end
        fed += opening.feed(bit) if opening else bit
        visible = be.extract_bonsai_status(be.pieces_for_live_view([fed]))[1]
        visible = be.hide_incomplete_strategy_branch_fence(visible or "")
        publish(visible, False, reasoning_partial=raw[:end] if case["think"] else None)
        live.append(table.add(plant_answer(screen.text) if plant else screen.text))
        if case["think"]:
            thinking.append(table.add(raw[:end] if plant and names else screen.thinking))

    result = be.ask_with_fake_pieces(raw, mode=mode)
    text = str(result.get("response") or "")
    if result.get("success"):
        text = be.loop.run_until_complete(as_many_as_it_takes(
            be.take_out_power_suggestion_and_cover_ending,
            text, raw, False, False, question, False, "", logging.getLogger("hidden_words"), []))[0]
        if names:
            text = be.cover_named_spoilers(text, names)
    # What the screen is told was asked about, as the plugin publishes it with the turn.
    ending_word = getattr(be.ending_question_cover, "ASKED_FOR_THE_ENDING", "") if ending else ""
    asked = ending_word or be.extract_strategy_asked_entity(question)
    row = {"names": names, "asked": asked, "knows_unfound": bool(be.unfound_mark), "fin": table.add(plant_answer(text) if plant else text), "live": live,
           "cuts": cuts(raw, case["near"])}
    if case["think"]:
        covered = raw if plant and names else be.cover_thinking_text(raw, names)
        row.update(think_fin=table.add(covered), think_live=thinking)
    return row


def main(argv: list[str]) -> int:
    tree, cases_file, out_file = Path(argv[0]).resolve(), argv[1], argv[2]
    plant = "--plant" in argv[3:]
    be = _load(tree)
    cases = json.loads(Path(cases_file).read_text(encoding="utf-8"))
    table = _Table()
    rows = [drive(be, case, table, plant) for case in cases]
    Path(out_file).write_text(json.dumps({"texts": table.texts, "rows": rows}), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
