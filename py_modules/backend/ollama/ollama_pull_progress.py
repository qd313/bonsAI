"""Title: How far a whole model download is, from what `ollama pull` prints

Purpose: A model comes from Ollama in several parts, and `ollama pull` redraws one line for each part, each with
that part's own size. This adds the parts up and gives one line about the whole model, such as
"Downloading 43% 2.6 GB/6.1 GB 25 MB/s 2m10s", then "Checking the download" once the last byte is in. It also
picks what goes into the plugin's log: each step once, one line about every tenth of the model, and every other
line the program printed (an error always, with its own text).

Used for: run_ollama_pull in local_ollama_setup_service.py, one PullProgress for each model; the line becomes the
setup status's "progress_text", which the screen's download bar, job card and first-time setup card read.

Solves: The newest line on its own is one part's. A small part that was as good as done stood on the bar as
"991 MB of 991 MB, about 0s left" while the rest of the model was still downloading. And the program redraws its
lines several times a second, which put thousands of lines into the log for one download.

Does not: Download anything, or claim what it cannot know. Without the model's part sizes from the registry it
says only how much has arrived: no total, no percentage and no time. No time either while no part still running
gives a speed.
"""

from __future__ import annotations

import re
import threading
from typing import Callable

# The same words the screen looks for (firstRunSetupProgress.ts) and the program install already uses.
CHECKING = "Checking the download"

_ESCAPES = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]")
_BAR_AND_SPINNER = re.compile("[\u2580-\u259f\u2800-\u28ff\u2500-\u257f]+")
_SIZE = r"\d+(?:\.\d+)? ?(?:TB|GB|MB|KB|B)"
# One part's line: "pulling 6e4c38e1172f: 43% 1.3 GB/3.2 GB 25 MB/s 1m10s"; a finished part shows one size only.
_PART = re.compile(
    rf"pulling ([0-9a-f]{{12}}): *(\d{{1,3}})% *({_SIZE})?(?: */ *({_SIZE}))?(?: *({_SIZE})/s)?(?: *(\d[\dhms]*))?"
)
_AFTER_LAST_BYTE = ("verifying sha256 digest", "writing manifest", "success")
# Said once in the log, however often the screen is redrawn.
_STEPS = ("pulling manifest", "removing any unused layers", *_AFTER_LAST_BYTE)
_UNITS = (("TB", 1e12), ("GB", 1e9), ("MB", 1e6), ("KB", 1e3), ("B", 1.0))


def _bytes(size: str) -> int:
    number = re.match(r"[\d.]+", size).group(0)
    return round(float(number) * dict(_UNITS)[size[len(number):].strip()])


def _words(count: float, up: bool = False) -> str:
    """A size the way Ollama writes one. Rounded down, so a count never reads as the total before it is; `up` rounds to nearest."""
    unit, scale = next((u for u in _UNITS if count >= u[1]), _UNITS[-1])
    value = count / scale
    if value >= 10 or unit == "B":
        return f"{round(value) if up else int(value)} {unit}"
    return f"{(round(value * 10) if up else int(value * 10 + 1e-6)) / 10:.1f} {unit}"


def _time_words(seconds: int) -> str:
    hours, rest = divmod(seconds, 3600)
    minutes, secs = divmod(rest, 60)
    if hours:
        return f"{hours}h{minutes}m"
    return f"{minutes}m{secs}s" if minutes else f"{secs}s"


def _unless_cancelled(ask: Callable[[], dict[str, int]], cancelled: Callable[[], bool]) -> dict[str, int]:
    """What `ask` gives, or {} at once when Cancel is pressed: the registry may hang, and Cancel never waits for it."""
    answer: list[dict[str, int]] = []
    asking = threading.Thread(target=lambda: answer.append(ask()), name="ollama-part-sizes", daemon=True)
    asking.start()
    while asking.is_alive() and not cancelled():
        asking.join(0.1)
    return answer[0] if answer else {}


class PullProgress:
    """One model's download. `part_sizes` gives the model's parts as {12-letter name: bytes}, or {} when unknown."""

    def __init__(
        self, part_sizes: Callable[[], dict[str, int]], log: Callable[[str], None], cancelled: Callable[[], bool] = lambda: False
    ) -> None:
        self._ask_sizes = lambda: _unless_cancelled(part_sizes, cancelled)
        self._log = log
        self._sizes: dict[str, int] | None = None  # asked once, when the first part shows up
        self._done: dict[str, int] = {}
        self._totals: dict[str, int] = {}
        self._rates: dict[str, int] = {}
        self._checking = False
        self._said: set[str] = set()
        self._logged_marks = 0

    def feed(self, line: str) -> str:
        """In: one output line of `ollama pull`. Out: the progress line now, or "" if nothing new. Logs what is worth it."""
        text = " ".join(_BAR_AND_SPINNER.sub(" ", _ESCAPES.sub(" ", line or "")).split())
        # An error is kept whole and apart: its own words may name a step ("writing manifest: permission denied").
        text, found, error = text.partition("Error:")
        parts = list(_PART.finditer(text))
        for part in parts:
            self._take(*part.groups())
        other = _PART.sub(" ", text)
        for step in _STEPS:
            if step in other:
                other = other.replace(step, " ")
                if step not in self._said:
                    self._said.add(step)
                    self._log(step)
        if any(step in self._said for step in _AFTER_LAST_BYTE):
            self._checking = True
        if parts:
            self._log_mark()
        if " ".join(other.split()):
            self._log(" ".join(other.split()))
        if found:
            self._log(found + error)
        return CHECKING if self._checking else self._line() if parts else ""

    def _log_mark(self) -> None:
        """One log line at each new tenth of the model; each new gigabyte when its size is not known."""
        done = sum(self._done.values())
        total = sum(self._sizes.values()) if self._sizes else 0
        mark = 10 * done // total if total else int(done // 1e9)
        if mark <= self._logged_marks:
            return
        self._logged_marks = mark
        whole = f"Download {mark}/10: {_words(done, up=done >= total)} of {_words(total, up=True)}" if total else ""
        self._log(f"[bonsAI] {whole or f'Downloaded {_words(done)} so far'}")

    def _take(self, name: str, percent: str, first: str | None, second: str | None, rate: str | None, left: str | None) -> None:
        if self._sizes is None:
            self._sizes = self._ask_sizes()
        shown_total = _bytes(second or first) if (second or first) else 0
        total = self._sizes.get(name) or shown_total
        if name not in self._sizes:
            self._sizes = {}  # a part the registry's list does not have: that list is not this download
        finished = second is None and percent == "100"
        arrived = total if finished else min(_bytes(first) if first and second else 0, max(0, total - 1))
        self._totals[name] = total
        self._done[name] = max(arrived, self._done.get(name, 0))
        # A part that says "0s" and is not finished is stuck on its last bytes: its speed tells nothing.
        if rate and not finished and left != "0s":
            self._rates[name] = _bytes(rate)
        else:
            self._rates.pop(name, None)

    def _line(self) -> str:
        done = sum(self._done.values())
        if not self._sizes:
            return f"Downloaded {_words(done)} so far"
        total = sum(self._sizes.values())
        whole = all(self._done.get(name) == size for name, size in self._sizes.items())
        percent = 100 if whole else min(99, 100 * done // total)
        far = _words(total, up=True) if whole else _words(done)
        line = f"Downloading {percent}% {far}/{_words(total, up=True)}"
        speed = sum(self._rates.values())
        if speed and not whole:
            line += f" {_words(speed)}/s"
            seconds = (total - done) // speed
            if seconds >= 1:
                line += f" {_time_words(seconds)}"
        return line
