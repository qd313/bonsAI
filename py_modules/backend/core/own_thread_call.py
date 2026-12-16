"""Title: Run one download on a thread made for it alone

Purpose: A download that reads a secure site must not run on one of the shared pool's worker threads. This
runs a function on a new thread that ends when the function ends, and waits for its answer (or its error)
without blocking the plugin's event loop, like `asyncio.to_thread` but without the pool.
Used for: the knowledge library download, the speech-model download of the voice install and of the starter
set (their own downloader, used when curl is missing or fails).
Solves: after a Cancel, the next download dying at once with "Broken pipe". A Cancel shuts the connection
under a read that is waiting inside the secure-connection library. The library then answers on the dead
socket, and that failed write stays in its per-thread error list. A pool worker is handed to the next job
with the list still full, and the next download's first wait for data on it is told the old failure. A
thread made for one download takes its list with it when it ends.
Does not: stop the function (nothing here cancels it), or give a thread to a download that runs curl or
ollama as a separate program (those keep no secure-connection state in this process).
"""

from __future__ import annotations

import asyncio
import threading
from typing import Any, Callable


async def run_in_own_thread(fn: Callable[[], Any], name: str) -> Any:
    """Run `fn` on a thread named `name`, made for it alone, and wait for its answer."""
    loop = asyncio.get_running_loop()
    answer: asyncio.Future = loop.create_future()

    def deliver(setter: Callable[[Any], None], value: Any) -> None:
        if not answer.done():
            setter(value)

    def work() -> None:
        try:
            outcome: tuple = (answer.set_result, fn())
        except BaseException as exc:  # noqa: BLE001 - handed to the waiter
            outcome = (answer.set_exception, exc)
        try:
            loop.call_soon_threadsafe(deliver, *outcome)
        except RuntimeError:
            pass  # the loop is already closed; nobody is waiting

    threading.Thread(target=work, name=name, daemon=True).start()
    return await answer
