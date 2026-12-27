"""Title: Pulling in a few lines of Steam and Proton's own logs

Purpose: When someone asks the Ask box for help with a game that runs through
Proton, Steam and Proton keep their own log files about what went wrong, and a
few relevant lines from those logs make a far better answer than guessing
blind. This file finds the right log files for the one game being asked
about, reads a limited amount from the end of each, keeps the lines that look
like errors, and hands back a small chunk of text -- short enough to fit
alongside everything else already going into that reply.
Used for: a troubleshooting question in the Ask box, and only when a person
has opted in to reading local files and the "read Steam's logs" permission is
turned on.
Solves: without limits on both what is read (under 96 KB scanned) and what is
attached (under 4 KB), a large Steam log file could push other, more
important text -- including the AI's own instructions -- out of what the AI
model actually reads, silently and without anyone being told.
Does not: read Proton or Steam logs from just anywhere on disk. Only the home
folder's own log and the game's Proton folder in each of Steam's library
folders (an SD card's too) are allowed, checked by following exactly where a
file actually points rather than trusting its name, so a symbolic link cannot
be used to sneak in some other file. What is listed on screen names no
person's home folder and no drive's long number.

How it works:
  1. `steam_libraries.py` lists the folders where Steam normally lives and
     the libraries Steam lists from there. `path_allowed_for_proton_log()`
     checks a candidate file's real, followed-through location against those
     exact folders before anything is read from it.
  2. `collect_proton_troubleshooting_logs()` gathers candidate log files for
     the one game being asked about, newest first, and scans up to 96 KB
     total across all of them -- generous, because scanning is cheap and this
     step is not what gets sent anywhere.
  3. `_newest_first_excerpt()` then squeezes that down to the much
     smaller amount actually attached to a reply (4 KB): if the scanned text
     is too big, only lines that look like errors are kept; if it is still
     too big after that, the older logs go before the newest one, and a log
     that has to be cut loses its start.

Gotchas: the amount attached is small on purpose. The AI model this plugin
runs on the Deck only reads roughly the first 4,096 tokens of a prompt, and
anything past that point -- including the model's own rules, written earlier
in the same prompt -- is silently dropped rather than trimmed politely from
the end. A prompt that runs too long does not fail with an error; it just
quietly loses its beginning, which is why the budget here is kept small
enough to never risk that.
"""

from __future__ import annotations

import glob
import os
import re
import sys
from typing import Any, Optional

from backend.ask.steam_libraries import shown_folder, steam_libraries

# How much log text is *read and scanned* across all candidate files. Unchanged from the
# original design: scanning is cheap, and the error-line filter below needs a wide net.
RAW_READ_BUDGET_BYTES = 96 * 1024
PER_FILE_TAIL_BYTES = 64 * 1024
# How much of it is *attached* to the prompt (between header/footer wrappers), newest lines
# kept. The Deck loads gemma4:e2b-it-qat with a 4,096-token window
# and nothing sets num_ctx, so a prompt that does not fit loses its *start* silently -- the
# identity, the rules and the cards. A Speed troubleshooting Ask already carries ~1,700 prompt
# tokens plus an 800-token reply budget and up to 2 KiB of tips, which leaves roughly 1,000
# tokens for logs; log lines run about three characters per token, so 4 KiB is the ceiling that
# keeps the whole prompt inside the window. (96 KiB would be ~25,000 tokens.)
TOTAL_LOG_BUDGET_BYTES = 4 * 1024

_LINE_FILTER_RE = re.compile(
    r"(?i)(err|warn|fail|vk_|dxvk|vkd3d|wine|proton|assert|fatal)"
)

_ATTACHMENT_HEADER = (
    "--- Attached local log excerpts (bonsAI; Steam/Proton paths only; may be truncated) ---\n"
)
_ATTACHMENT_FOOTER = "\n--- End attached log excerpts ---"


def _shown_log(path: str, app_id: str, home: str, library: str) -> str:
    """A log as the screen lists it: never a person's home folder or a drive's long number. A blank
    ``library`` is the log in the home folder itself."""
    name = os.path.basename(path)
    if not library:
        return f"~/{name}"
    folder, where = shown_folder(library, app_id, home)
    return f"{folder}/{name}{where}"


def _written_at(path: str) -> float:
    try:
        return os.path.getmtime(path)
    except OSError:
        return 0.0


def path_allowed_for_proton_log(candidate_path: str, app_id: str, home: str) -> bool:
    """True if realpath is an allowed log file for this AppID (anti symlink-escape)."""
    aid = str(app_id or "").strip()
    if not aid.isdigit():
        return False
    try:
        rp = os.path.realpath(candidate_path)
    except OSError:
        return False
    if not os.path.isfile(rp):
        return False

    home_rp = os.path.realpath(os.path.expanduser(home))
    bn = os.path.basename(rp)
    parent_rp = os.path.realpath(os.path.dirname(rp))

    # ~/steam-<appid>.log only (PROTON_LOG=1 style).
    expected_home_log = f"steam-{aid}.log"
    if bn == expected_home_log and parent_rp == home_rp:
        return True

    # compatdata/<appid>/*.log — direct children only (no pfx walk).
    for library in steam_libraries(home_rp):
        try:
            sr = os.path.realpath(library)
        except OSError:
            continue
        compat = os.path.realpath(os.path.join(sr, "steamapps", "compatdata", aid))
        if not compat.startswith(sr + os.sep):
            continue
        if parent_rp == compat and bn.endswith(".log"):
            return True

    return False


def read_file_tail_bytes(path: str, max_bytes: int) -> bytes:
    """Read up to ``max_bytes`` from the end of a file."""
    try:
        with open(path, "rb") as fp:
            fp.seek(0, os.SEEK_END)
            size = fp.tell()
            if size <= max_bytes:
                fp.seek(0)
                return fp.read()
            fp.seek(size - max_bytes)
            return fp.read()
    except OSError:
        return b""


def _last_lines(lines: list[str], room: int) -> str:
    """The last whole lines that fit in ``room`` bytes, empty when not even the last one does."""
    first = len(lines)
    used = -1  # no line break before the first line
    while first and used + 1 + len(lines[first - 1].encode("utf-8")) <= room:
        first -= 1
        used += 1 + len(lines[first].encode("utf-8"))
    return "\n".join(lines[first:])


def _newest_first_excerpt(logs: list[tuple[str, str]], budget_bytes: int) -> str:
    """What the AI is sent of ``logs``, each ``(header, text)``, newest first. Everything, when it fits.
    Else the lines that look like nothing go first, from every log (a log with no error-like line keeps
    them all). Then the newest log takes the room it needs, and each older one what is left, so the newest
    is the last to be cut. A log that has to be cut loses its start."""
    whole = "\n\n".join(header + text for header, text in logs).strip()
    if len(whole.encode("utf-8")) <= budget_bytes:
        return whole
    parts: list[str] = []
    room = budget_bytes
    for header, text in logs:
        lines = text.splitlines()
        lines = [ln for ln in lines if _LINE_FILTER_RE.search(ln)] or lines
        space = room - len(header.encode("utf-8")) - (2 if parts else 0)
        if not lines or space <= 0:
            continue
        body = _last_lines(lines, space)
        if not body and not parts:  # one line longer than all the room: its end
            body = lines[-1].encode("utf-8")[-space:].decode("utf-8", errors="ignore")
        if not body:
            break  # an older log must not slip in where a newer one's next line did not fit
        parts.append(header + body)
        room = space - len(body.encode("utf-8"))
    return "\n\n".join(parts)


def collect_proton_troubleshooting_logs(app_id: str, *, home: Optional[str] = None) -> dict[str, Any]:
    """Gather log tails for ``app_id`` when running on Linux under ``home``.

    Returns keys: ``text`` (system-prompt block or empty), ``sources``, ``warnings``.
    """
    warnings: list[str] = []
    sources: list[dict[str, Any]] = []

    if sys.platform != "linux":
        warnings.append("Proton log excerpts skipped: not Linux.")
        return {"text": "", "sources": sources, "warnings": warnings}

    expanded_home = os.path.expanduser(home or "~")
    aid = str(app_id or "").strip()
    if not aid.isdigit():
        warnings.append("Proton log excerpts skipped: no numeric Steam AppID.")
        return {"text": "", "sources": sources, "warnings": warnings}

    candidates: list[str] = []
    library_of: dict[str, str] = {}  # which library a Proton folder's log was found in
    home_log = os.path.join(expanded_home, f"steam-{aid}.log")
    if os.path.isfile(home_log):
        candidates.append(home_log)

    for library in steam_libraries(expanded_home):
        compat_dir = os.path.join(library, "steamapps", "compatdata", aid)
        pattern = os.path.join(glob.escape(compat_dir), "*.log")
        try:
            for path in glob.glob(pattern):
                if os.path.isfile(path) and path not in library_of:
                    library_of[path] = library
                    candidates.append(path)
        except OSError:
            continue

    candidates.sort(key=_written_at, reverse=True)  # newest first, the home folder's log among them

    logs: list[tuple[str, str]] = []
    # The collection loop scans up to RAW_READ_BUDGET_BYTES; the attach cap is applied once at
    # the end by _newest_first_excerpt, which keeps error-ish lines of the newest log first, so
    # a small cap still lands on the lines that matter.
    budget_left = RAW_READ_BUDGET_BYTES

    for cand in candidates:
        if budget_left <= 0:
            break
        if not path_allowed_for_proton_log(cand, aid, expanded_home):
            warnings.append(f"Skipped path outside allowlist: {os.path.basename(cand)}")
            continue
        chunk_budget = min(PER_FILE_TAIL_BYTES, budget_left)
        raw = read_file_tail_bytes(cand, chunk_budget)
        if not raw:
            continue
        text = raw.decode("utf-8", errors="replace")
        sources.append({"path": _shown_log(cand, aid, expanded_home, library_of.get(cand, "")), "bytes_read": len(raw)})
        header = f"=== {os.path.basename(cand)} ({len(raw)} byte tail) ===\n"
        overhead = len(header.encode("utf-8"))
        if overhead >= budget_left:
            break
        body_budget = budget_left - overhead
        body_bytes = text.encode("utf-8")
        if len(body_bytes) > body_budget:
            body_bytes = body_bytes[-body_budget:]
            text = body_bytes.decode("utf-8", errors="replace")
        logs.append((header, text))
        budget_left -= len((header + text).encode("utf-8"))

    if not logs:
        warnings.append(
            "No Proton/Steam log files found for this AppID. "
            "Enable PROTON_LOG=1 for steam-<appid>.log in your home directory."
        )
        return {"text": "", "sources": sources, "warnings": warnings}

    body = _newest_first_excerpt(logs, TOTAL_LOG_BUDGET_BYTES).strip()
    full_text = _ATTACHMENT_HEADER + body + _ATTACHMENT_FOOTER if body else ""
    return {"text": full_text, "sources": sources, "warnings": warnings}
