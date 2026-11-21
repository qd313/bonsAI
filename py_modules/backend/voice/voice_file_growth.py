"""Title: Telling how far a download has got by the size of its half file

Purpose: The speech model is fetched with curl (SteamOS's more reliable TLS), and curl runs as a separate
process that writes `ggml-....bin.part` and says nothing while it does. This looks at that file's size a few
times a second and turns it into a percent of the file's known size, so the card can show megabytes going up.

Used for: voice_model_download_service._download_model_file, around its curl run. Python's own fallback download
reports its progress itself and does not need this.

Solves: On the Deck the card read "0 of 148 MB" for the whole speech-model download (Reinstall voice engine,
20 November 2026), because curl was the download and nothing ever told the card how much had arrived.

Does not: Touch the file (it only reads its size), decide what a finished file must look like (size and sha256 are
checked afterwards), or report 100 (only the finished install does that).
"""

from __future__ import annotations

import os
import threading
from contextlib import contextmanager
from typing import Callable, Iterator, Optional

WATCH_SECONDS = 0.4


@contextmanager
def report_file_growth(
    path: str,
    expected_bytes: Optional[int],
    on_progress: Optional[Callable[[int], None]],
    interval: Optional[float] = None,
) -> Iterator[None]:
    """While the block runs, call `on_progress(percent)` as `path` grows toward `expected_bytes`.

    A percent is only reported when it went up, is at least 1 and is at most 99. With no known size or no
    receiver the block just runs. A problem in the watcher never reaches the download.
    """
    if not on_progress or not expected_bytes or expected_bytes <= 0:
        yield
        return
    wait = WATCH_SECONDS if interval is None else interval
    stop = threading.Event()

    def watch() -> None:
        last = 0
        while not stop.wait(wait):
            try:
                size = os.path.getsize(path)
                pct = min(99, int(size * 100 / expected_bytes))
                if pct > last:
                    last = pct
                    on_progress(pct)
            except Exception:
                continue

    watcher = threading.Thread(target=watch, name="voice-model-size-watch", daemon=True)
    watcher.start()
    try:
        yield
    finally:
        stop.set()
        watcher.join(timeout=2)
