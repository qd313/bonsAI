"""Title: Stop waiting for a download to connect the moment Cancel is pressed

Purpose: Opening a secure web address does not return until the site has answered, and a dead connect or a
stalled secure handshake can take up to two minutes to give up. A Cancel pressed in that time was only heard
afterwards, because the download registered its connection for Cancel only once the open had returned. This
runs the open in its own thread and waits for whichever comes first: the open's answer, or the Cancel flag
(a plain `threading.Event`, polled every twentieth of a second). On Cancel it stops waiting at once and raises
`CancelledWhileWaiting`; the thread is left to finish alone. If the abandoned open later gets an answer, that
thread closes the connection and drops it, and an error it later raises is dropped too. It writes nothing.
At most four such threads may be waiting at once: a fifth open is refused with a plain message and starts no
connection, so repeated Cancels on a dead connection cannot pile up threads.
Used for: the knowledge library file download and the speech model's own (second choice) download.
Solves: a Cancel on "Download" that sat on "Stopping the download" for up to two minutes while the site did
not answer.
Does not: stop the thread itself (a blocking connect cannot be stopped from outside; one thread is left per
Cancel, at most four at a time, and each ends on the open's own time limit), and is only safe for an open that
writes nothing.
"""

from __future__ import annotations

import threading
from typing import Any, Callable

from backend.core.call_unless_cancelled import CancelledWhileWaiting

_POLL_SECONDS = 0.05
MAX_WAITING_OPENS = 4
STILL_CLOSING_LINE = "Still closing earlier connections. Try again in a minute."

_waiting_lock = threading.Lock()
_waiting = 0  # open threads that have not yet finished, whether or not anyone is still waiting for them


def _close_quietly(resp: Any) -> None:
    try:
        resp.close()
    except Exception:  # noqa: BLE001 - an abandoned connection that will not close is simply left to time out
        pass


def open_unless_cancelled(opener: Callable[[], Any], cancel_event: threading.Event) -> Any:
    """Return what `opener()` returns, or raise `CancelledWhileWaiting` as soon as `cancel_event` is set.

    An error from `opener` is raised as it is, unless the Cancel is already up, in which case the Cancel wins.
    With `MAX_WAITING_OPENS` open threads still running, no new one is started: a `RuntimeError` with
    `STILL_CLOSING_LINE` is raised instead.
    """
    global _waiting
    with _waiting_lock:
        if _waiting >= MAX_WAITING_OPENS:
            raise RuntimeError(STILL_CLOSING_LINE)
        _waiting += 1

    lock = threading.Lock()
    answered = threading.Event()
    box: dict[str, Any] = {"state": "waiting", "resp": None, "exc": None}

    def work() -> None:
        global _waiting
        try:
            _work_inner()
        finally:  # every way out (answer, error, late answer, late error) counts this thread out
            with _waiting_lock:
                _waiting -= 1

    def _work_inner() -> None:
        try:
            resp = opener()
        except BaseException as exc:  # noqa: BLE001 - handed to the waiter, or dropped if it has gone
            with lock:
                if box["state"] == "waiting":
                    box.update(state="answered", exc=exc)
                    answered.set()
            return
        with lock:
            if box["state"] == "waiting":
                box.update(state="answered", resp=resp)
                answered.set()
                return
        _close_quietly(resp)  # the waiter has given up: nothing will ever read this connection

    # A daemon thread, so an abandoned open never holds up the plugin shutting down.
    try:
        threading.Thread(target=work, name="open-unless-cancelled", daemon=True).start()
    except BaseException:
        with _waiting_lock:  # no thread is running, so nothing will count it out
            _waiting -= 1
        raise

    while not answered.wait(_POLL_SECONDS):
        if cancel_event.is_set():
            break
    with lock:
        if box["state"] == "answered" and not cancel_event.is_set():
            resp, exc = box["resp"], box["exc"]
            if exc is not None:
                raise exc
            return resp
        late_resp = box["resp"]
        box.update(state="abandoned", resp=None, exc=None)
    if late_resp is not None:
        _close_quietly(late_resp)
    raise CancelledWhileWaiting()
