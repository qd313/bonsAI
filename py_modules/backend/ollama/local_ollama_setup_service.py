"""Title: Installing the local AI on the Deck

Purpose: This file is what actually runs when a person taps Install or Update on the Ollama
tab. It downloads and installs Ollama (the program that runs the local AI) if it is not there
yet, gets it running and ready to accept downloads, then pulls down the model files for whichever
starter pack or single model the person picked — streaming progress back the whole time so the
tab is never just sitting frozen. It also holds the smaller jobs around that: checking whether
Ollama is reachable at all, listing what is already downloaded, removing a model, and trying to
wake a stopped local Ollama back up before giving up on a connection test.

Used for: The Ollama tab's Install and Update buttons, and the background checks that keep the
tab's "is it ready" status accurate.

Solves: All of the shell commands and install steps needed to get a working local AI onto the
Deck live in one file, instead of scattered through the main plugin file.

Does not: Answer a question or build a chat prompt — this file only ever gets the AI installed
and running; asking it something is a different file's job (see ollama_service and
ollama_ask_service).

How it works:

    Install / Update, in stages:

    check -> install -> service -> pull -> complete
                |            |         |
                |            |         +- one model at a time, streaming
                |            |            progress; a failure here is turned
                |            |            into one plain-language sentence
                |            |            by `_format_ollama_pull_failure()`
                |            |
                |            +- make sure `ollama serve` is actually
                |               listening, and that its key files exist,
                |               starting it by hand if needed
                |
                +- is the normal install location writable?
                   no -> install into the person's own home folder instead

1. `run_local_setup()` is the function behind both Install and Update. It works out what to do
   from the chosen profile (a starter pack, a single model, or "update everything already
   installed"), and reports its stage as it goes so the tab can show real progress instead of a
   spinner with no detail.
2. It first makes sure the `ollama` program itself is present, installing it with
   `_install_or_update_ollama_binary()` if not — which normally runs Ollama's own official
   installer via `run_official_linux_install()`, but on the Deck's locked-down system folders
   falls back to `run_tarball_user_local_install()`, which puts Ollama into the person's own home
   folder instead (ollama_binary_install.py: fetched to a spare file, checked against Ollama's
   published check number, unpacked to a spare folder, swapped in only if all of that worked; a
   Stop is heard at any moment, and any problem leaves the old Ollama in place). `_prefer_user_prefix_ollama_install_linux()` is what checks, ahead of time,
   whether the normal location can even be written to, so this never wastes time trying the
   locked path first.
3. Next it makes sure the local Ollama server is actually listening
   (`ensure_ollama_server_listening_before_pull()`) and that its key files exist
   (`ensure_ollama_cli_home_ready()`). Both matter because the Deck's install does not register
   as an always-on system service the way a desktop Linux install would, so this starts `ollama
   serve` by hand and waits for it whenever it finds it not already running.
4. It then works out which model tags the chosen profile needs, and downloads each one in turn
   with `run_ollama_pull()`, which streams the AI download's own progress lines back to the tab
   as they arrive. If a pull fails, `_format_ollama_pull_failure()` (ollama_pull_failure_text.py) cleans up the raw output —
   Ollama's progress display redraws the same line over and over with a spinner, which is noise
   for a person reading it — and puts the one useful sentence first.
   After an Update replaced the program file, the Ollama that is already running is still the OLD
   one until it is restarted, so the "restart" stage (`restart_server_onto_new_binary()`, in
   ollama_server_restart.py) stops it and starts it again, and the run ends by writing the
   version now answering and one plain result sentence into the status for the tab to show.
   "Repair the AI" (profile "repair") is the program only: it is downloaded and put in place anew, the running
   server is stopped and started whatever version it says (`replace_every_server()`), and no model is touched.
   "Install" with the starter models unticked (profile "ollama_only") is the program only too: no model is touched.
5. Cancelling is checked constantly throughout every stage (including once more before the restart), and anything that goes wrong, or gets
   cancelled, is caught by one wrapping try/except and turned into a plain status a person can
   read on the tab, rather than an unhandled error. After a person's Cancel, once that status is
   set, what the cancelled model download had fetched is deleted (ollama_cancelled_pull_cleanup.py), so the
   disk space is free again and a later download of that model starts from zero.

Gotchas: The normal system install locations on the Deck cannot be written to, and the Deck's
Ollama does not run as an always-on background service the ordinary way — both of those are
worked around here rather than being edge cases, so a fair amount of this file exists purely to
compensate for the Deck being a locked-down, non-desktop Linux system underneath.
"""

from __future__ import annotations

import asyncio
import os
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from typing import Any, Callable, Optional

from backend.ollama.ollama_routing import (
    TIER2_MULTIMODAL_PULL_FALLBACK_TAG,
    TIER2_MULTIMODAL_PULL_TAGS,
    setup_recommended_pull_tags,
)
from backend.ollama.ollama_reply_limits import read_json_capped
from backend.ollama.ollama_tags_read_state import clears_failure_first, failed_read, tags_read_failed_on_this_thread
from backend.ollama.ollama_urls import normalize_ollama_base
from backend.ollama.local_setup_progress_text import progress_text_from_line
from backend.ollama.ollama_pull_progress import PullProgress
from backend.ollama.ollama_answering_check import answered_before_the_run, answers_twice
from backend.ollama.ollama_binary_install import (
    InstallProblem,
    InstallStopped,
    install_ollama_from_release,
    run_cancellable,
)
from backend.ollama import ollama_pull_resume_service
from backend.ollama.ollama_pull_cancel_watch import CancelWatch
from backend.ollama.ollama_cancelled_pull_cleanup import PullLeftovers
from backend.ollama.ollama_pull_failure_text import format_ollama_pull_failure as _format_ollama_pull_failure
from backend.ollama.ollama_pull_failure_words import (
    AI_DID_NOT_START, INSTALLED_NOT_FOUND, KEYS_NOT_MADE, NOT_INSTALLED, install_failed, note_plain_pull_end,
)
from backend.ollama.starter_set_extras import apply_starter_outcome, run_starter_downloads
from backend.ollama.starter_left_out import drop_left_out_tags, mark_piece, starter_pieces_at_start
from backend.ollama.ollama_catalog_service import keep_own_library_for_update, manifest_layer_sizes
from backend.ollama.ollama_server_restart import (
    ServeControl,
    record_result,
    replace_every_server, restart_server_onto_new_binary, stop_stuck_server,
    try_restart_ollama_user_service,
)

OLLAMA_OFFICIAL_INSTALL_SH = "https://ollama.com/install.sh"
DEFAULT_BASE = normalize_ollama_base("127.0.0.1:11434")[2]
MAX_LOG_TAIL_LINES = 120

_LD_STRIP_KEYS = frozenset(
    (
        # Decky/Python may inherit Steam runtime paths → wrong libreadline for /usr/bin/bash
        # (e.g. "undefined symbol: rl_trim_arg_from_keyseq").
        # For ``ollama`` we re-inject ~/.local/lib/ollama only (see `_env_for_ollama_cli`).
        "LD_LIBRARY_PATH",
        "LD_PRELOAD",
        "ORIG_LD_LIBRARY_PATH",
    ),
)

_OLLAMA_SERVE_PROC: Optional[subprocess.Popen] = None
_OLLAMA_SERVE_STARTED_BY_SETUP = False


def _env_for_host_system_tools() -> dict[str, str]:
    """Child env without loader overrides so distro bash, systemd, and Ollama use OS libs."""
    return {k: v for k, v in os.environ.items() if isinstance(v, str) and k not in _LD_STRIP_KEYS}


def _ollama_bundle_lib_dir(ollama_bin: str) -> Optional[Path]:
    """Tarball layout: ``~/.local/bin/ollama`` + ``~/.local/lib/ollama`` (bundled GGML/CUDA bits)."""
    try:
        p = Path(ollama_bin).resolve()
        cand = p.parent.parent / "lib" / "ollama"
        if cand.is_dir():
            return cand
    except Exception:
        pass
    return None


def _is_steam_deck_hardware() -> bool:
    """True on Valve handheld product IDs (LCD Jupiter, OLED Galileo, …)."""
    try:
        product = Path("/sys/devices/virtual/dmi/id/product_name").read_text().strip()
    except OSError:
        return False
    return product in ("Jupiter", "Galileo")


# How many models Ollama keeps loaded at once, for both ways bonsAI starts it: the
# start-with-the-Deck service (ollama_local_autostart_service.py) and the plugin starting
# it directly (below). Two lets the answering model and the note-searching model stay
# loaded together, which turns a ~700ms swap on every question into ~24ms (measured,
# workshop:test-evidence/plan48-R6-deck-model-eviction.json). Both paths must use this one number, or the same Deck
# behaves differently depending on how Ollama was started.
OLLAMA_MAX_LOADED_MODELS_DEFAULT = "2"


def _linux_ollama_gpu_env_defaults() -> dict[str, str]:
    """Best-effort GPU env for Steam Deck / AMD Linux when the user has not set overrides."""
    if not sys.platform.startswith("linux"):
        return {}
    out: dict[str, str] = {}
    if os.environ.get("OLLAMA_VULKAN") is None:
        out["OLLAMA_VULKAN"] = "1"
    # The Deck's APU is an *integrated* GPU; Ollama (>=0.12) discovers it via Vulkan
    # ("RADV VANGOGH") but DROPS it by default ("dropping integrated GPU; to enable, set
    # OLLAMA_IGPU_ENABLE=1") and falls back to CPU. Without this, inference runs on CPU
    # (~180s for a short reply on Deck). Required for any GPU offload on Deck-class iGPUs.
    if os.environ.get("OLLAMA_IGPU_ENABLE") is None and _is_steam_deck_hardware():
        out["OLLAMA_IGPU_ENABLE"] = "1"
    # Gemma4 + Vulkan flash-attn can garble on AMD iGPU; prefer stable output on Deck-class hardware.
    if os.environ.get("OLLAMA_FLASH_ATTENTION") is None and _is_steam_deck_hardware():
        out["OLLAMA_FLASH_ATTENTION"] = "0"
    if os.environ.get("HSA_OVERRIDE_GFX_VERSION") is None and _is_steam_deck_hardware():
        # Van Gogh / Galileo report gfx1033; bundled ROCm accepts gfx1030 override (ollama#3243).
        out["HSA_OVERRIDE_GFX_VERSION"] = "gfx1030"
    if os.environ.get("OLLAMA_NUM_PARALLEL") is None:
        out["OLLAMA_NUM_PARALLEL"] = "1"
    if os.environ.get("OLLAMA_MAX_LOADED_MODELS") is None:
        out["OLLAMA_MAX_LOADED_MODELS"] = OLLAMA_MAX_LOADED_MODELS_DEFAULT
    return out


def _env_for_ollama_cli(ollama_bin: str) -> dict[str, str]:
    """Host env stripped of Steam ``LD_*`` pollution, plus Ollama's lib dir prepended."""
    env = dict(_env_for_host_system_tools())
    env.update(_linux_ollama_gpu_env_defaults())
    lib = _ollama_bundle_lib_dir(ollama_bin)
    if lib is not None:
        prev = env.get("LD_LIBRARY_PATH", "")
        env["LD_LIBRARY_PATH"] = str(lib) if not prev else f"{lib}:{prev}"
    return env


def terminate_setup_started_ollama_serve() -> None:
    """Stop ``ollama serve`` subprocess we spawned for setup (Deck cancel / teardown)."""
    global _OLLAMA_SERVE_PROC, _OLLAMA_SERVE_STARTED_BY_SETUP
    proc = _OLLAMA_SERVE_PROC
    started = _OLLAMA_SERVE_STARTED_BY_SETUP
    _OLLAMA_SERVE_PROC = None
    _OLLAMA_SERVE_STARTED_BY_SETUP = False
    if not started or proc is None:
        return
    try:
        proc.terminate()
        proc.wait(timeout=10)
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass


def forget_setup_started_ollama_serve() -> None:
    """Stop treating the engine setup started as setup's own, without ending it.

    Once a run is over, an engine it started is the person's everyday AI (on a Deck with no systemd unit it
    is the only one). A later run that reuses it, or a Stop on that later run, must not end it; only the run
    that started an engine may end it, and only when that same run is stopped.
    """
    global _OLLAMA_SERVE_PROC, _OLLAMA_SERVE_STARTED_BY_SETUP
    _OLLAMA_SERVE_PROC = None
    _OLLAMA_SERVE_STARTED_BY_SETUP = False


def ensure_ollama_server_listening_before_pull(
    shell_log: Callable[[str], None],
    ollama_bin: str,
    cancelled: Callable[[], bool],
    *,
    max_listen_probe_iterations: int = 90,
    force_fresh_serve: bool = False,
    extra_env: Optional[dict[str, str]] = None,
) -> bool:
    """
    ``ollama pull`` requires the HTTP API. User-prefix tarball installs do not register systemd;
    start ``ollama serve`` in the background when port 11434 is down.

    When ``force_fresh_serve`` is True, stop any existing listener and spawn a new user ``serve``
    (needed after Clear all data when the API still answers but ``~/.ollama/id_ed25519`` is gone).
    """
    global _OLLAMA_SERVE_PROC, _OLLAMA_SERVE_STARTED_BY_SETUP
    if not force_fresh_serve and probe_ollama_http_ok(DEFAULT_BASE, timeout_seconds=2.5):
        return True

    if force_fresh_serve:
        shell_log(
            "[bonsAI] Forcing a fresh user ``ollama serve`` so ~/.ollama keys can be created …"
        )
        env = _env_for_host_system_tools()
        _stop_local_ollama_listener(env)
        terminate_setup_started_ollama_serve()
        time.sleep(0.5)

    shell_log("[bonsAI] No Ollama server on localhost:11434 — starting ``ollama serve`` (needed for pulls) …")
    env = {**_env_for_ollama_cli(ollama_bin), **(extra_env or {})}
    try:
        _OLLAMA_SERVE_PROC = subprocess.Popen(
            [ollama_bin, "serve"],
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            env=env,
            start_new_session=True,
        )
        _OLLAMA_SERVE_STARTED_BY_SETUP = True
    except Exception as exc:
        shell_log(f"[bonsAI] Could not start ollama serve: {exc}")
        return False

    for i in range(max_listen_probe_iterations):
        if cancelled():
            terminate_setup_started_ollama_serve()
            return False
        proc = _OLLAMA_SERVE_PROC
        if proc is not None and proc.poll() is not None:
            shell_log(f"[bonsAI] ollama serve exited early (code {proc.returncode}). Check disk and drivers.")
            terminate_setup_started_ollama_serve()
            return False
        if probe_ollama_http_ok(DEFAULT_BASE, timeout_seconds=1.5):
            shell_log("[bonsAI] Ollama API is reachable on localhost:11434.")
            return True
        time.sleep(0.5)

    shell_log("[bonsAI] Ollama server did not become ready in time. Try ``ollama serve`` from Konsole.")
    terminate_setup_started_ollama_serve()
    return False


def _serve_control(shell_log: Callable[[str], None], ollama_bin: str) -> ServeControl:
    """What ollama_server_restart.py needs from this file to replace a running server."""
    return ServeControl(
        start=lambda env: ensure_ollama_server_listening_before_pull(
            shell_log, ollama_bin, lambda: False, extra_env=env
        ),
        stop_own=terminate_setup_started_ollama_serve,
        own_pid=lambda: (
            _OLLAMA_SERVE_PROC.pid
            if _OLLAMA_SERVE_STARTED_BY_SETUP and _OLLAMA_SERVE_PROC is not None and _OLLAMA_SERVE_PROC.poll() is None
            else None
        ),
        cli_env=_env_for_ollama_cli(ollama_bin),
    )


def _ollama_state_home_dir() -> Path:
    return Path.home() / ".ollama"


def local_ollama_cli_home_ready() -> bool:
    """True when ``~/.ollama/id_ed25519`` exists (CLI pulls and local setup are viable)."""
    return (_ollama_state_home_dir() / "id_ed25519").is_file()


def _stop_local_ollama_listener(env: dict[str, str]) -> None:
    """Stop user systemd unit and any setup-spawned ``ollama serve`` (best-effort)."""
    terminate_setup_started_ollama_serve()
    try:
        subprocess.run(
            ["systemctl", "--user", "stop", "ollama"],
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
            env=env,
        )
    except Exception:
        pass
    try:
        subprocess.run(
            ["pkill", "-x", "ollama"],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
            env=env,
        )
    except Exception:
        pass


def ensure_ollama_cli_home_ready(
    shell_log: Callable[[str], None],
    ollama_bin: str,
    cancelled: Callable[[], bool],
) -> bool:
    """
    ``ollama pull`` needs ``~/.ollama/id_ed25519``. After a plugin data clear the API may still
    respond while the home dir was removed — restart serve so keys are recreated.
    """
    key = _ollama_state_home_dir() / "id_ed25519"
    if key.is_file():
        return True
    if cancelled():
        return False

    shell_log("[bonsAI] Ollama config home is missing keys — reinitializing ~/.ollama …")
    env = _env_for_host_system_tools()
    _stop_local_ollama_listener(env)
    terminate_setup_started_ollama_serve()
    _ollama_state_home_dir().mkdir(parents=True, exist_ok=True)
    ok = _make_ollama_keys(shell_log, ollama_bin, cancelled, key)
    if not ok and cancelled():
        _leave_ai_running(shell_log, ollama_bin)
    return ok


def _make_ollama_keys(
    shell_log: Callable[[str], None], ollama_bin: str, cancelled: Callable[[], bool], key: Path
) -> bool:
    """The part of ensure_ollama_cli_home_ready after the running Ollama was stopped: start a fresh one, wait for the keys."""
    if not ensure_ollama_server_listening_before_pull(
        shell_log,
        ollama_bin,
        cancelled,
        force_fresh_serve=True,
    ):
        return False

    for _ in range(40):
        if cancelled():
            return False
        if key.is_file():
            shell_log("[bonsAI] Ollama home reinitialized.")
            return True
        time.sleep(0.5)

    if not key.is_file():
        try:
            run_cancellable([ollama_bin, "list"], env=_env_for_ollama_cli(ollama_bin), timeout=60, cancelled=cancelled)
        except InstallStopped:
            return False  # ensure_ollama_cli_home_ready sees the Stop and leaves an AI running
        except Exception as exc:
            shell_log(f"[bonsAI] ollama list warm-up note: {exc}")

    if key.is_file():
        shell_log("[bonsAI] Ollama home reinitialized.")
        return True

    shell_log("[bonsAI] Could not create Ollama keys under ~/.ollama — try ``ollama serve`` in Konsole.")
    return False


def _a_persons_stop(task_cancelled: bool) -> bool:
    """False when the run ended because its task was cancelled or the plugin is unloading (not a person's Stop)."""
    if task_cancelled or ollama_pull_resume_service.is_unloading():
        return False
    task = asyncio.current_task()
    cancelling = getattr(task, "cancelling", None)  # Python 3.11+: a cancel that arrived in the clean-up code itself
    return not (callable(cancelling) and cancelling())


def _leave_ai_running(shell_log: Callable[[str], None], ollama_bin: str) -> None:
    """A Stop came after setup had stopped the person's running Ollama: make sure one is running when it ends.

    If nothing answers, start the user unit, then ``ollama serve`` if the unit did not. Whatever answers is then
    handed back (forget_setup_started_ollama_serve), so Stop's own clean-up does not end it.
    """
    try:
        if not answers_twice(probe_ollama_http_ok, DEFAULT_BASE):  # a busy AI is not a stopped one
            shell_log("[bonsAI] Stopped while Ollama was being set up again — starting Ollama again so it keeps running.")
            try_restart_ollama_user_service(shell_log)
            time.sleep(1.0)
            if ollama_bin and not probe_ollama_http_ok(DEFAULT_BASE, timeout_seconds=1.5):
                ensure_ollama_server_listening_before_pull(
                    shell_log, ollama_bin, lambda: False, max_listen_probe_iterations=40
                )
    except Exception as exc:
        shell_log(f"[bonsAI] Could not start Ollama again after Stop: {exc}")
    forget_setup_started_ollama_serve()


def recover_loopback_ollama_listening(
    shell_log: Callable[[str], None],
    *,
    max_listen_probe_iterations: int = 40,
) -> bool:
    """
    Best-effort start of localhost Ollama (systemd user unit, then ``ollama serve``) before a probe retry.

    Intended for Connection Test failures on **127.0.0.1** / localhost only — not LAN hosts.
  Skips auto-start when ``~/.ollama`` was removed (e.g. after Clear all data) so Test connection
  does not resurrect a half-installed daemon.
    """
    if not local_ollama_cli_home_ready():
        shell_log(
            "[bonsAI] Ollama home is not initialized (~/.ollama/id_ed25519 missing) — "
            "skipping auto-start. Tap Install Ollama first."
        )
        return False
    if probe_ollama_http_ok(DEFAULT_BASE, timeout_seconds=2.5):
        return True
    try_restart_ollama_user_service(shell_log)
    time.sleep(1.0)
    if probe_ollama_http_ok(DEFAULT_BASE, timeout_seconds=2.5):
        return True

    _prepend_home_local_bin_to_environ(shell_log)
    ollama_bin = resolve_ollama_executable()
    if not ollama_bin:
        shell_log("[bonsAI] ``ollama`` not found on PATH — press Install Ollama on the AI tab.")
        return False

    return ensure_ollama_server_listening_before_pull(
        shell_log,
        ollama_bin,
        lambda: False,
        max_listen_probe_iterations=max_listen_probe_iterations,
    )


def _bash_exe() -> str:
    """Prefer distro ``/usr/bin/bash`` so we do not pick a shim from a mutated ``PATH``."""
    if sys.platform.startswith("win"):
        return "bash"
    if os.access("/usr/bin/bash", os.X_OK):
        return "/usr/bin/bash"
    found = shutil.which("bash")
    return found if found else "bash"


def _append_log(lines: list[str], msg: str) -> None:
    for part in msg.splitlines() or ["(empty line)"]:
        lines.append(part)
        if len(lines) > MAX_LOG_TAIL_LINES:
            del lines[:-MAX_LOG_TAIL_LINES]


def probe_ollama_http_ok(base_http: str, timeout_seconds: float = 2.5) -> bool:
    """Return True when Ollama responds on ``/api/version``."""
    url = f"{base_http}/api/version"
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=timeout_seconds) as resp:
            return 200 <= (resp.status or 0) < 300
    except Exception:
        return False


@clears_failure_first
def list_installed_ollama_tags(base_http: str, timeout_seconds: float = 5.0) -> list[str]:
    """Return model tag names from ``GET {base}/api/tags`` (empty on error; a failed read is also noted
    in ``ollama_tags_read_state`` so a caller that remembers the answer can tell it from "none installed")."""
    url = f"{base_http}/api/tags"
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=timeout_seconds) as resp:
            data = read_json_capped(resp, what="/api/tags reply")
        models = data.get("models") if isinstance(data, dict) else None
        models = models if isinstance(models, list) else []
        return [n for m in models if isinstance(m, dict) and (n := str(m.get("name") or "").strip())]
    except Exception as exc:
        return failed_read(exc)


def list_installed_ollama_tag_sizes(base_http: str, timeout_seconds: float = 5.0) -> dict[str, int]:
    """Return {tag: size_bytes} from ``GET {base}/api/tags`` (empty on error).

    Ollama's own /api/tags already reports each installed model's real size on disk -- the size
    the AI models screen's header and its "remove this model" box both need. A model outside the
    curated catalog (nomic-embed-text, the meaning-search model that the knowledge base
    installs) has no entry in the bundled catalog to fall back on, and registry.ollama.ai does not
    answer for it either, so asking there left its size unknown ("?", and undercounted in the
    header total -- workshop:test-evidence/plan70-ROUTING-MERGE-SIZE-01.json). This is the same
    request list_installed_ollama_tags already makes; a sibling function rather than changing
    that one's return shape, since many callers already depend on it returning a plain list of
    names.
    """
    url = f"{base_http}/api/tags"
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=timeout_seconds) as resp:
            data = read_json_capped(resp, what="/api/tags reply")
        models = data.get("models") if isinstance(data, dict) else None
        if not isinstance(models, list):
            return {}
        sizes: dict[str, int] = {}
        for m in models:
            if not isinstance(m, dict):
                continue
            name = str(m.get("name") or "").strip()
            size = m.get("size")
            if name and isinstance(size, int) and size > 0:
                sizes[name] = size
        return sizes
    except Exception:
        return {}


from backend.ollama.ollama_connectivity import is_loopback_ollama_host as _is_loopback_ollama_host


def is_loopback_ollama_host(host: str) -> bool:
    """True when ``host`` identifies the local Ollama machine (loopback or ``localhost`` hostname)."""
    return _is_loopback_ollama_host(host)


def resolve_tier2_multimodal_pull_tags() -> list[str]:
    """Prefer ``gemma4:e2b-it-qat``; fall back to ``gemma4:e2b`` when registry has no QAT manifest."""
    from backend.ollama.ollama_catalog_service import partition_pull_tags_by_registry

    primary = list(TIER2_MULTIMODAL_PULL_TAGS)
    ok, _bad = partition_pull_tags_by_registry(primary)
    if ok:
        return ok
    fallback = [TIER2_MULTIMODAL_PULL_FALLBACK_TAG]
    ok_fb, _ = partition_pull_tags_by_registry(fallback)
    return ok_fb if ok_fb else fallback


def tier1_foss_recommended_pull_tags(profile: str) -> list[str]:
    """Deprecated alias — use ``setup_recommended_pull_tags``."""
    return setup_recommended_pull_tags(profile)


# The path to the ``ollama`` program: the PATH, then ~/.local/bin and the other usual folders, then the
# program a running server started from (ollama_locate.py). Decky's own PATH lacks ~/.local/bin.
from backend.ollama.ollama_locate import find_ollama_executable as resolve_ollama_executable  # noqa: E402


def _prefer_user_prefix_ollama_install_linux() -> bool:
    """SteamOS/immutable-root systems keep ``/usr`` and ``/usr/local`` read-only → official ``install.sh`` cannot work."""
    if sys.platform.startswith("win"):
        return False
    probe = Path("/usr/local/lib/.bonsai_write_probe_rm_ok")
    try:
        probe.write_text("")
        probe.unlink(missing_ok=True)
        return False
    except OSError:
        return True


def _ollama_linux_download_stem() -> str:
    u = shutil.which("uname")
    mach = ""
    try:
        r = subprocess.run([u or "uname", "-m"], capture_output=True, text=True, timeout=5)
        mach = (r.stdout or "").strip()
    except Exception:
        mach = ""
    if mach in ("x86_64", "amd64"):
        return "ollama-linux-amd64"
    if mach in ("aarch64", "arm64"):
        return "ollama-linux-arm64"
    raise RuntimeError(f"Unsupported Linux machine type for Ollama: {mach or 'unknown'}.")


def _prepend_home_local_bin_to_environ(shell_log: Callable[[str], None]) -> None:
    lb = Path.home() / ".local" / "bin"
    lbs = str(lb)
    paths = os.environ.get("PATH", "")
    paths_split = paths.split(":") if paths else []
    if lbs not in paths_split:
        os.environ["PATH"] = lbs + (":" + paths if paths else "")
        shell_log(f"[bonsAI] Prepended ~/.local/bin to PATH ({lbs}).")


def run_tarball_user_local_install(
    shell_log: Callable[[str], None], cancelled: Callable[[], bool] = lambda: False
) -> tuple[bool, str]:
    """Put Ollama into ``~/.local`` (writable) when ``/usr`` is immutable.

    The fetch, check, unpack and swap are in ollama_binary_install.py. Returns (False, "Cancelled.") after a
    Stop. A problem (no check number, bad download, failed unpack) is raised as ``InstallProblem`` with a plain
    message; the old Ollama is left untouched in every case.
    """
    stem = _ollama_linux_download_stem()
    shell_log(f"[bonsAI] Immutable /usr — installing Ollama user prefix under {Path.home() / '.local'} …")
    try:
        install_ollama_from_release(
            home=Path.home(),
            file_stem=stem,
            env=_env_for_host_system_tools(),
            bash=_bash_exe(),
            shell_log=shell_log,
            cancelled=cancelled,
        )
        return True, ""
    except InstallStopped:
        shell_log("[bonsAI] Ollama install stopped; nothing was changed.")
        return False, "Cancelled."
    except InstallProblem:
        raise
    except Exception as exc:
        return False, str(exc)


def run_official_linux_install(
    shell_log: Callable[[str], None], cancelled: Callable[[], bool] = lambda: False
) -> tuple[bool, str]:
    """Install Ollama via official ``install.sh``. Returns (ok, stderr_or_message); a Stop gives (False, "Cancelled.")."""
    if _prefer_user_prefix_ollama_install_linux():
        ok, err = run_tarball_user_local_install(shell_log, cancelled)
        if ok:
            _prepend_home_local_bin_to_environ(shell_log)
        return ok, err

    euid = getattr(os, "geteuid", lambda: -1)()
    sudo_nopass_rc: int | None = None
    if hasattr(os, "getuid") and os.name != "nt":
        try:
            r = subprocess.run(
                ["sudo", "-n", "/usr/bin/true"],
                capture_output=True,
                text=True,
                timeout=5,
                env=_env_for_host_system_tools(),
                check=False,
            )
            sudo_nopass_rc = r.returncode
        except Exception:
            sudo_nopass_rc = -1
    bash_w = _bash_exe()
    inner = f'set -o pipefail; curl -fsSL "{OLLAMA_OFFICIAL_INSTALL_SH}" | sh'
    child_env = _env_for_host_system_tools()
    use_sudo_nopass = (
        os.name != "nt"
        and euid != 0
        and sudo_nopass_rc == 0
        and shutil.which("sudo") is not None
    )
    if use_sudo_nopass:
        cmd = ["sudo", "-n", bash_w, "-lc", inner]
        shell_log(f"[bonsAI] Running install with sudo -n → {OLLAMA_OFFICIAL_INSTALL_SH}")
    else:
        cmd = [bash_w, "-lc", inner]
        shell_log(f"[bonsAI] Running: curl ... | sh  ({OLLAMA_OFFICIAL_INSTALL_SH})")
        if sudo_nopass_rc is not None and sudo_nopass_rc != 0:
            shell_log("[bonsAI] Hint: sudo -n unavailable; install needs root — may fail unless you use Desktop Konsole.")
    try:
        completed = run_cancellable(cmd, env=child_env, timeout=600, cancelled=cancelled)
        stdout = completed.stdout.strip() if completed.stdout else ""
        stderr = completed.stderr.strip() if completed.stderr else ""
        if stdout:
            shell_log(stdout)
        if stderr:
            shell_log(stderr)
        if completed.returncode != 0:
            return False, stderr or stdout or "install script exited non-zero"
        _prepend_home_local_bin_to_environ(shell_log)
        return True, ""
    except InstallStopped:
        return False, "Cancelled."
    except subprocess.TimeoutExpired:
        return False, "The installer did not finish in 10 minutes."
    except Exception as exc:
        return False, str(exc)


def run_ollama_pull(
    ollama_bin: str,
    tag: str,
    shell_log: Callable[[str], None],
    cancelled: Callable[[], bool],
) -> tuple[bool, str]:
    """Run ``ollama pull <tag>`` (blocking); fail-fast if return code non-zero."""
    shell_log(f"[bonsAI] ollama pull {tag}")
    if cancelled():
        return False, "Cancelled."
    if not ensure_ollama_cli_home_ready(shell_log, ollama_bin, cancelled):
        return False, KEYS_NOT_MADE
    tail_lines: list[str] = []
    report = getattr(shell_log, "on_progress", None)  # given by the setup run: where the whole model's progress goes
    meter = PullProgress(lambda: manifest_layer_sizes(tag) if report else {}, shell_log, cancelled)
    try:
        proc = subprocess.Popen(
            [ollama_bin, "pull", tag],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            env=_env_for_ollama_cli(ollama_bin),
        )
        assert proc.stdout is not None
        with CancelWatch(proc, cancelled):  # ends the program on Cancel even while it prints nothing
            for line in proc.stdout:
                line = line.rstrip("\n")
                if line:
                    tail_lines.append(line)
                    progress = meter.feed(line)  # it logs what is worth logging: the line itself is redrawn all the time
                    if report and progress:
                        report(progress)
            code = proc.wait()
        if cancelled():
            return False, "Cancelled."
        if code != 0:
            return False, _format_ollama_pull_failure(tag, code, tail_lines)
        return True, ""
    except Exception as exc:
        return False, str(exc)


async def _install_or_update_ollama_binary(
    *,
    state: dict[str, Any],
    log: Callable[[str], None],
    cancelled: Callable[[], bool],
    force_reinstall: bool,
) -> str:
    """Ensure ``ollama`` CLI exists; when ``force_reinstall``, always re-run the official installer."""
    if cancelled():
        raise RuntimeError("Cancelled.")

    ollama_bin = resolve_ollama_executable()
    if ollama_bin and not force_reinstall:
        return ollama_bin

    state["stage"] = "install"
    if force_reinstall and ollama_bin:
        log("[bonsAI] Re-running official Ollama installer to update the binary…")
    else:
        log("[bonsAI] ollama not found on PATH; running official installer…")

    ok, err = await asyncio.to_thread(lambda: run_official_linux_install(log, cancelled))
    if cancelled():
        raise RuntimeError("Cancelled.")
    if not ok:
        raise RuntimeError(install_failed(err))

    _prepend_home_local_bin_to_environ(log)
    ollama_bin = resolve_ollama_executable()
    if not ollama_bin:
        raise RuntimeError(INSTALLED_NOT_FOUND)
    return ollama_bin


async def run_local_setup(
    *,
    profile: str,
    state: dict[str, Any],
    logger: Any,
    cancel_event: asyncio.Event,
    on_stage: Optional[Callable[[str, dict[str, Any]], Any]] = None,
    on_verbose_line: Optional[Callable[[str], None]] = None,
    speech_download: Optional[Callable[[Callable[[str], None], Callable[[str], None], Any], dict[str, str]]] = None,
    microphone_enabled: bool = False,
    engine_build: Optional[Callable[[Callable[[str], None], Callable[[str], None], Any], str]] = None,
    leave_out: tuple[str, ...] = (),
) -> None:
    """Populate ``state`` while installing / pulling models. Plain dict for JSON-RPC compatibility.

    ``leave_out`` (the starter set only, starter_left_out.py) names the pieces the person unticked on the
    first-time setup: the note-search model leaves the pull list, and the run's status keeps a record of how
    far each piece got (``starter_pieces``) and its closing line says what was left out.

    For the "tier1_essentials" profile (the starter set) a model already installed is not downloaded again,
    a download that fails does not stop the others, and ``speech_download`` (the voice engine's own path,
    handed in by the RPC) fetches the speech models after the Ollama ones, and ``engine_build`` (the voice
    engine's own install) builds the voice engine last. The run then ends "failed" with a sentence naming each
    piece that did not download or build; see starter_set_extras.py.
    """

    prof = (profile or "").strip()
    last_stage_emitted = ""
    forget_setup_started_ollama_serve()  # an engine started before this run (the connection test's wake-up) is not this run's
    ai_was_running = await answered_before_the_run(probe_ollama_http_ok, DEFAULT_BASE, cancel_event)  # the person's AI, before this run touches it (asked twice before a "no" counts)
    ollama_bin: Optional[str] = None

    async def emit_stage(stage: str, extra: Optional[dict[str, Any]] = None) -> None:
        nonlocal last_stage_emitted
        st = (stage or "").strip()
        if not st or st == last_stage_emitted or on_stage is None:
            return
        last_stage_emitted = st
        fields = {"profile": prof, **(extra or {})}
        maybe = on_stage(st, fields)
        if asyncio.iscoroutine(maybe):
            await maybe

    def log(msg: str) -> None:
        _append_log(list(state.setdefault("log_tail", [])), msg)
        if progress := progress_text_from_line(msg):
            state["progress_text"] = progress
        if on_verbose_line is not None:
            try:
                on_verbose_line(msg)
            except Exception:
                pass
        try:
            logger.info("local_ollama_setup: %s", msg[:500])
        except Exception:
            pass

    log.on_progress = lambda text: state.update(progress_text=text)

    def cancelled() -> bool:
        return cancel_event.is_set()

    leftovers = PullLeftovers()  # a cancelled model download's part is deleted at the end of the run
    pull_one = leftovers.wrap(lambda t: run_ollama_pull(ollama_bin, t, log, cancelled), cancelled)

    task_cancelled = False  # the task itself was cancelled (plugin unload, Clear all data), not a person's Stop
    try:
        state.setdefault("phase", "running")
        state["stage"] = "check"
        state["done"] = False
        state["error"] = ""
        state["profile"] = profile
        await emit_stage("check")
        is_update_installed = prof == "update_installed"
        is_repair = prof == "repair"  # the program only: no model is downloaded, updated or removed
        is_ollama_only = prof == "ollama_only"  # Install without the starter models: models on the disk stay as they are
        program_only = is_repair or is_ollama_only
        is_custom = prof == "custom"
        if is_custom:
            tags = [str(t).strip() for t in (state.get("pull_tags") or []) if str(t).strip()]
            if not tags:
                raise RuntimeError("Custom pull profile requires pull_tags.")
        elif is_update_installed or program_only:
            tags = []
        else:
            tags = setup_recommended_pull_tags(prof)
            if prof == "tier2_multimodal":
                tags = resolve_tier2_multimodal_pull_tags()
            if not tags:
                raise RuntimeError(f"Unknown pull profile: {profile!r}.")
            if prof == "tier1_essentials":
                tags = drop_left_out_tags(tags, leave_out)
                state["starter_pieces"] = starter_pieces_at_start(leave_out)
        state["pull_tags"] = list(tags)
        state["total_pull_steps"] = len(tags)
        models_dir = os.environ.get("OLLAMA_MODELS") or str(Path.home() / ".ollama" / "models")
        log("[bonsAI] Local Ollama setup started.")
        log(f"[bonsAI] Model blobs store: {models_dir} (override with OLLAMA_MODELS).")
        if is_update_installed:
            log("[bonsAI] Profile 'update_installed': refresh Ollama binary, then re-pull each locally installed tag.")
        elif is_repair:
            log("[bonsAI] Profile 'repair': download the Ollama program again and start it. No model is touched.")
        elif is_ollama_only:
            log("[bonsAI] Profile 'ollama_only': download Ollama and start it. No model is touched.")
        elif is_custom:
            log(f"[bonsAI] Profile 'custom': {len(tags)} selected pull(s).")
        else:
            log(f"[bonsAI] Profile {profile!r}: {len(tags)} pull step(s); output streams below when the CLI prints lines.")

        if sys.platform.startswith("win"):
            raise RuntimeError("Local Ollama setup runs on SteamOS/Linux only.")

        if is_custom:
            _prepend_home_local_bin_to_environ(log)
            ollama_bin = resolve_ollama_executable()
            if not ollama_bin:
                raise RuntimeError(NOT_INSTALLED)
        else:
            ollama_bin = await _install_or_update_ollama_binary(
                state=state,
                log=log,
                cancelled=cancelled,
                force_reinstall=is_update_installed or program_only,
            )
            mark_piece(state, "ollama", "done")
        installed_now = state.get("stage") == "install"
        await emit_stage(state.get("stage", "install"))
        if cancelled():  # a Stop during the install must not go on to restart the Deck's running AI
            raise RuntimeError("Cancelled.")

        # The new program file does nothing until the server that is already running is replaced
        # (seen on the Deck: file 0.40.2, server still 0.34.1 after three days).
        restart_info: dict[str, Any] = {}
        if is_repair or (installed_now and probe_ollama_http_ok(DEFAULT_BASE)):
            state["stage"] = "restart"
            await emit_stage("restart")
            control = _serve_control(log, ollama_bin)
            restart_info = await asyncio.to_thread(lambda: replace_every_server(log, control) if is_repair else restart_server_onto_new_binary(log, ollama_bin, control))

        state["stage"] = "service"
        await emit_stage("service")
        if is_update_installed or is_ollama_only:
            await asyncio.to_thread(lambda: stop_stuck_server(log, _serve_control(log, ollama_bin)))
        if not probe_ollama_http_ok(DEFAULT_BASE):
            log("[bonsAI] Ollama not responding on localhost:11434; trying user systemd unit…")
            await asyncio.to_thread(lambda: try_restart_ollama_user_service(log, cancelled))
            if cancelled():
                raise RuntimeError("Cancelled.")
            await asyncio.sleep(1.0)

        ok_listen = await asyncio.to_thread(lambda: ensure_ollama_server_listening_before_pull(log, ollama_bin, cancelled))
        if not ok_listen and cancelled():  # a Stop is a Stop, not a failure to start
            raise RuntimeError("Cancelled.")
        if not ok_listen:
            raise RuntimeError(AI_DID_NOT_START)

        ok_home = await asyncio.to_thread(lambda: ensure_ollama_cli_home_ready(log, ollama_bin, cancelled))
        if not ok_home and cancelled():  # a Stop is a Stop, not a failure to start
            raise RuntimeError("Cancelled.")
        if not ok_home:
            raise RuntimeError(KEYS_NOT_MADE)

        skipped_copies = 0
        if is_update_installed:
            tags = await asyncio.to_thread(lambda: list_installed_ollama_tags(DEFAULT_BASE))
            tags, skipped_copies = keep_own_library_for_update(tags, log)  # a community copy is left as it is
            state["pull_tags"] = list(tags)
            state["total_pull_steps"] = len(tags)
            if not tags:
                log("[bonsAI] No models from Ollama's own library to update. Use AI models (on the AI tab), or the starter set there, to install one.")
            else:
                log(f"[bonsAI] Re-pulling {len(tags)} installed tag(s) for updates…")

        if program_only or (is_update_installed and not tags):  # the program was the whole job
            state["stage"] = "complete"
            state["phase"] = "done"
            state["done"] = True
            state["current_tag"] = ""
            record_result(state, prof, [], restart_info, ollama_bin, _env_for_ollama_cli(ollama_bin), skipped_copies=skipped_copies)
            log(f"[bonsAI] Local Ollama {'repair' if is_repair else 'install' if is_ollama_only else 'update'} finished (program only).")
            await emit_stage("complete")
            return

        state["stage"] = "pull"
        await emit_stage("pull", {"pull_steps": len(tags)})
        # The starter set pulls its own way (starter_set_extras.py); every other profile stops at the first failure.
        starter = (await run_starter_downloads(
            state, tags, lambda: list_installed_ollama_tags(DEFAULT_BASE),
            pull_one, log, cancelled, speech_download, cancel_event, engine_build)
            if prof == "tier1_essentials" else None)
        for i, tag in enumerate(tags if starter is None else []):
            if cancelled():
                raise RuntimeError("Cancelled.")
            state["pull_step"] = i + 1
            state["current_tag"] = tag
            state["progress_text"] = ""
            ok, err = await asyncio.to_thread(pull_one, tag)
            if cancelled():
                raise RuntimeError("Cancelled.")
            if not ok:
                raise RuntimeError(err or f"Failed to pull {tag}")

        state["stage"] = "complete"
        state["phase"] = "done"
        state["done"] = True
        state["current_tag"] = ""
        record_result(state, prof, starter["pulled"] if starter else tags, restart_info, ollama_bin, _env_for_ollama_cli(ollama_bin), skipped_copies=skipped_copies)
        if starter:
            apply_starter_outcome(state, {**starter, "left_out": leave_out}, microphone_enabled)
        log("[bonsAI] Local Ollama setup finished." if state["phase"] == "done" else f"[bonsAI] Setup finished with a problem: {state['error']}")
        await emit_stage(state["stage"], {"error": state["error"][:200]} if state["phase"] == "failed" else None)

    except asyncio.CancelledError:
        task_cancelled = True
        raise
    except Exception as exc:
        msg = str(exc)
        log(f"[bonsAI] Setup stopped: {msg}")
        is_cancelled = cancel_event.is_set()
        if prof == "custom":  # a plain pull's end in plain words: why it failed, or which asked names are installed after all
            await note_plain_pull_end(state, msg, is_cancelled, lambda: list_installed_ollama_tags(DEFAULT_BASE, 2.0), tags_read_failed_on_this_thread)
        state["phase"] = "cancelled" if is_cancelled else "failed"
        state["error"] = msg
        state["done"] = True
        await emit_stage("failed" if not is_cancelled else "cancelled", {"error": msg[:200]})
        if not is_cancelled:
            try:
                logger.exception("local_ollama_setup failed")
            except Exception:
                pass
    finally:
        if cancel_event.is_set():
            if ai_was_running:
                if _a_persons_stop(task_cancelled):
                    # The run may have replaced the person's AI (the restart step, the keys step): a Stop must leave one running.
                    await asyncio.to_thread(_leave_ai_running, log, ollama_bin or resolve_ollama_executable() or "")
                else:
                    # An unload or Clear all data: start nothing (a restart may still be running, and Clear all data
                    # deletes Ollama a moment later); leave whatever is up as it is.
                    forget_setup_started_ollama_serve()
            terminate_setup_started_ollama_serve()
            if _a_persons_stop(task_cancelled):  # not an unload: a reload carries the download on from its part
                await asyncio.to_thread(leftovers.clean_up)
        forget_setup_started_ollama_serve()


def run_ollama_rm(ollama_bin: str, tag: str) -> tuple[bool, str]:
    """Run ``ollama rm <tag>`` (argv form, no shell)."""
    try:
        proc = subprocess.run(
            [ollama_bin, "rm", tag],
            capture_output=True,
            text=True,
            timeout=120,
            env=_env_for_ollama_cli(ollama_bin),
            check=False,
        )
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "").strip()
            return False, err or f"ollama rm failed with exit code {proc.returncode}"
        return True, ""
    except Exception as exc:
        return False, str(exc)


async def run_ollama_rm_async(tag: str) -> tuple[bool, str]:
    """Resolve ollama binary and remove one tag."""
    _prepend_home_local_bin_to_environ(lambda _m: None)
    ollama_bin = resolve_ollama_executable()
    if not ollama_bin:
        return False, "ollama_not_found"
    return await asyncio.to_thread(run_ollama_rm, ollama_bin, tag)


def new_local_ollama_setup_state() -> dict[str, Any]:
    """Fresh status dict returned from ``get_local_ollama_setup_status`` when idle."""
    return {
        "phase": "idle",
        "stage": "",
        "profile": "",
        "pull_tags": [],
        "pull_step": 0,
        "total_pull_steps": 0,
        "current_tag": "",
        "log_tail": [],
        "error": "",
        "result_line": "",
        "progress_text": "",
        "ollama_version": "",
        "needs_device_restart": False,
        "done": True,
        "accepted": False,
        "cancel_requested": False,
    }
