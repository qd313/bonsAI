"""Title: Downloading the knowledge base and putting it on disk

Purpose: When someone chooses to install the offline knowledge base, this file
does the actual work: it looks up where to download from, fetches a small
manifest file listing what to download and the checksum each piece must
match, downloads the pieces with progress reported back and a way to cancel
partway through, decompresses them, checks every checksum along the way, and
only then writes the result into place as the real installed knowledge base.
Used for: the Knowledge base section's download button. The same install step
is also reused by rag_corpus_local_install.py, for installing from a folder
that is already on the Deck once a manifest is already sitting on disk.
Solves: without a checksum checked at every step, a download that is cut off
partway through, or damaged in transit, could still be installed, and would
only show up as broken later -- deep inside a search that quietly finds
nothing useful, with no clue why.
Does not: run an actual knowledge base search once installed -- see
knowledge_base_service for that. This file's whole job ends once the data is
correctly on disk.

How it works:
  1. `fetch_remote_manifest()` downloads a small file listing what to fetch and
     the checksum each piece must match, trying a second mirror if the first
     is unreachable.
  2. `install_corpus_from_manifest()` checks there is enough free disk space,
     downloads each listed piece (skipping one already on disk whose checksum
     still matches), decompresses the pieces into the real database file, and
     checks that file's own checksum too before calling it done.
  3. `run_rag_corpus_download()` is the version the download button actually
     calls. It runs the two steps above in a background thread, so the
     plugin's screen never freezes while a download is in progress, and keeps
     writing progress -- a running log, a percentage, and whether it has been
     asked to cancel -- into a shared dictionary that the screen checks
     periodically.
"""

from __future__ import annotations

import asyncio
import hashlib
import json
import os
import shutil
import sqlite3
import threading
import urllib.request
import zlib
from pathlib import Path
from typing import Any, Awaitable, Callable, Optional

from backend.knowledge.knowledge_base_schema import (
    CORPUS_ATTRIBUTIONS_FILENAME,
    CORPUS_DB_FILENAME,
    CORPUS_MANIFEST_FILENAME,
    CORPUS_SCHEMA_VERSION,
    DEFAULT_MANIFEST_GITHUB_URL,
    DEFAULT_MANIFEST_HF_URL,
    corpus_install_root,
    is_allowed_corpus_install_path,
    load_manifest_from_path,
    parse_manifest_json,
    sanitize_corpus_install_dir,
    write_manifest,
)
from backend.knowledge.knowledge_base_service import close_connection
from backend.core.abort_blocked_read import LiveResponse, read_some
from backend.core.call_unless_cancelled import call_unless_cancelled
from backend.core.open_unless_cancelled import open_unless_cancelled
from backend.core.tls_ca_fallback import urlopen_with_ca_fallback

MAX_LOG_TAIL_LINES = 80


def new_rag_corpus_download_state() -> dict[str, Any]:
    return {
        "phase": "idle",
        "stage": "",
        "done": True,
        "error": "",
        "accepted": False,
        "cancel_requested": False,
        "progress_pct": 0,
        "bytes_downloaded": 0,
        "bytes_total": 0,
        "log_tail": [],
        "manifest_version": "",
        "install_path": "",
    }


def _append_log(lines: list[str], msg: str) -> None:
    for part in (msg or "").splitlines() or ["(empty)"]:
        lines.append(part)
        if len(lines) > MAX_LOG_TAIL_LINES:
            del lines[:-MAX_LOG_TAIL_LINES]


def _sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fp:
        for chunk in iter(lambda: fp.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


# How long one mirror gets to answer the manifest fetch, and how many mirrors are tried in
# turn. Their product is the Update check's worst case; the screen's own deadline for
# update_rag_corpus (RAG_UPDATE_RPC_TIMEOUT_MS in KnowledgeBaseSection.tsx) must stay above
# it, which tests/test_rag_update_deadline.py checks.
MANIFEST_FETCH_TIMEOUT_S = 60.0
MANIFEST_MIRROR_COUNT = 2


def _fetch_json_url(
    url: str, timeout: float = MANIFEST_FETCH_TIMEOUT_S, *, give_up: Optional[Callable[[], bool]] = None
) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": "bonsAI/1.0"})
    with urlopen_with_ca_fallback(req, timeout=timeout, give_up=give_up) as resp:
        return parse_manifest_json(json.loads(resp.read().decode("utf-8")))


def fetch_remote_manifest(
    *,
    hf_url: str = DEFAULT_MANIFEST_HF_URL,
    github_url: str = DEFAULT_MANIFEST_GITHUB_URL,
    give_up: Optional[Callable[[], bool]] = None,
) -> dict[str, Any]:
    # `give_up` (optional) says True once a Cancel was pressed while this lookup was being waited on: the
    # lookup is then abandoned, so it makes no certificate retry and does not ask the second site.
    failures: list[str] = []
    for label, url in (("huggingface", hf_url), ("github", github_url)):
        if not url:
            continue
        if failures and give_up is not None and give_up():
            break
        try:
            manifest = _fetch_json_url(url, give_up=give_up)
            return manifest
        except Exception as exc:
            detail = f"{label}: {type(exc).__name__}: {exc}"
            failures.append(detail)
            continue
    summary = "; ".join(failures) if failures else "no mirrors configured"
    raise RuntimeError(
        "Could not fetch the knowledge base manifest (Hugging Face and GitHub mirror unreachable). "
        f"Details: {summary}. "
        "The offline corpus may not be published yet — see docs/troubleshooting.md § Knowledge base."
    )


def _download_file(
    url: str,
    dest: str,
    *,
    cancel_event: threading.Event,
    on_progress: Optional[Callable[[int, int], None]] = None,
    connection: Optional[LiveResponse] = None,
) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "bonsAI/1.0"})
    # The open waits for the site's first reply (up to 120 s) before there is a connection to register, so
    # it runs where a Cancel can walk away from it; a Cancel raises "Cancelled." before any file exists.
    with open_unless_cancelled(
        lambda: urlopen_with_ca_fallback(req, timeout=120, give_up=cancel_event.is_set), cancel_event
    ) as resp:
        if connection is not None:
            connection.register(resp)  # so a Cancel can wake a read that is waiting for data
        try:
            _copy_response(resp, dest, cancel_event, on_progress)
        finally:
            if connection is not None:
                connection.clear()


def _copy_response(
    resp: Any,
    dest: str,
    cancel_event: threading.Event,
    on_progress: Optional[Callable[[int, int], None]],
) -> None:
    total = int(resp.headers.get("Content-Length") or 0)
    done = 0
    os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
    tmp = f"{dest}.part"
    with open(tmp, "wb") as out:
        while True:
            if cancel_event.is_set():
                raise RuntimeError("Cancelled.")
            try:
                chunk = read_some(resp, 1024 * 256)
            except Exception:
                # A Cancel shuts the socket under a blocked read, which then ends in an error.
                if cancel_event.is_set():
                    raise RuntimeError("Cancelled.")
                raise
            # A read cut short by the Cancel comes back empty: never take that for a whole file.
            if cancel_event.is_set():
                raise RuntimeError("Cancelled.")
            if not chunk:
                break
            out.write(chunk)
            done += len(chunk)
            if on_progress:
                on_progress(done, total)
    os.replace(tmp, dest)


def _free_bytes(path: str) -> int:
    # os.statvfs is POSIX-only (absent on Windows) — the caller already treats a 0 result as
    # "couldn't tell, skip the check", so any failure to read free space is equally soft here.
    try:
        st = os.statvfs(path)
        return int(st.f_bavail * st.f_frsize)
    except (OSError, AttributeError):
        return 0


def _verify_sqlite(path: str) -> None:
    conn = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    try:
        conn.execute("SELECT count(*) FROM sqlite_master").fetchone()
    finally:
        conn.close()


def _refuse_future_schema(manifest: dict[str, Any]) -> None:
    """Refuse a manifest built by a format number newer than this copy of bonsAI reads.

    Today's format number (schema_version) is free text on every row it touches, so nothing
    in this plugin actually needs it to be able to install a corpus one number ahead -- but
    there is no guarantee of that for every future bump (a real schema change, a table this
    reader does not know to open), so this checks before any byte is downloaded rather than
    finding out partway through an install. A manifest with no `schema_version` at all (older
    than this field existing) or one no higher than what this copy knows about passes through
    unchanged.
    """
    version = manifest.get("schema_version")
    if isinstance(version, int) and version > CORPUS_SCHEMA_VERSION:
        raise RuntimeError(
            f"This knowledge base needs a newer version of bonsAI (its format is {version}; "
            f"this copy reads up to {CORPUS_SCHEMA_VERSION}). Update the plugin, then download "
            "the knowledge base again."
        )


def _require_checksums(manifest: dict[str, Any], chunks: list[Any]) -> None:
    """Refuse a file list that leaves out its checksums, before any byte is downloaded.

    The download is only trusted because each file and the finished library are checked against
    the checksums in this list (0.6.0 security review, finding 8). A list with none, or with a
    blank one, would pass those checks by skipping them, so it is refused instead. The published
    library's list always has both, so it is not affected.
    """
    for chunk in chunks:
        if isinstance(chunk, dict) and not str(chunk.get("sha256") or "").strip():
            raise RuntimeError(
                "This knowledge base's file list has no checksum for one of its files, "
                "so it was not downloaded."
            )
    if not str(manifest.get("db_sha256") or "").strip():
        raise RuntimeError(
            "This knowledge base's file list has no checksum for the finished library, "
            "so it was not downloaded."
        )


def install_corpus_from_manifest(
    manifest: dict[str, Any],
    install_dir: str,
    *,
    cancel_event: threading.Event,
    log: Callable[[str], None],
    on_progress: Optional[Callable[[int, int], None]] = None,
    connection: Optional[LiveResponse] = None,
) -> str:
    """Download compressed chunk(s), decompress to corpus.db, verify checksums."""
    _refuse_future_schema(manifest)
    root = corpus_install_root(install_dir)
    if not root:
        raise RuntimeError("Install path is required.")
    root = sanitize_corpus_install_dir(root)
    os.makedirs(root, exist_ok=True)

    chunks = manifest.get("chunks")
    if not isinstance(chunks, list) or not chunks:
        raise RuntimeError("Manifest has no chunks.")

    _require_checksums(manifest, chunks)

    uncompressed = int(manifest.get("uncompressed_bytes") or 0)
    compressed_total = sum(int(c.get("bytes") or 0) for c in chunks if isinstance(c, dict))
    peak_need = uncompressed + compressed_total + (8 * 1024 * 1024)
    free = _free_bytes(root)
    if free and free < peak_need:
        raise RuntimeError(
            f"Not enough free space at {root}: need ~{peak_need // (1024*1024)} MB, have ~{free // (1024*1024)} MB."
        )

    urls = manifest.get("urls") if isinstance(manifest.get("urls"), dict) else {}
    hf_base = str(urls.get("huggingface") or "").rsplit("/", 1)[0]
    gh_base = str(urls.get("github_release") or "").rsplit("/", 1)[0]

    part_paths: list[str] = []
    for idx, chunk in enumerate(chunks):
        if not isinstance(chunk, dict):
            continue
        if cancel_event.is_set():
            raise RuntimeError("Cancelled.")
        fname = os.path.basename(str(chunk.get("filename") or "").strip())
        if not fname or fname != str(chunk.get("filename") or "").strip():
            raise RuntimeError("Invalid chunk filename.")
        dest = os.path.join(root, fname)
        expected_sha = str(chunk.get("sha256") or "").strip().lower()
        if expected_sha and os.path.isfile(dest) and _sha256_file(dest) == expected_sha:
            log(f"[bonsAI] Using existing {fname} (checksum OK).")
            part_paths.append(dest)
            continue
        url_hf = f"{hf_base}/{fname}" if hf_base else ""
        url_gh = f"{gh_base}/{fname}" if gh_base else ""
        last_err = ""
        for url in (url_hf, url_gh):
            if not url:
                continue
            # A stop during the first site must not open a connection to the second.
            if cancel_event.is_set():
                raise RuntimeError("Cancelled.")
            try:
                log(f"[bonsAI] Downloading {fname} from {url[:80]}…")

                def _prog(done: int, total: int) -> None:
                    if on_progress and total > 0:
                        on_progress(done, total)

                _download_file(
                    url, dest, cancel_event=cancel_event, on_progress=_prog, connection=connection
                )
                if expected_sha and _sha256_file(dest) != expected_sha:
                    raise RuntimeError(f"Checksum mismatch for {fname}")
                part_paths.append(dest)
                last_err = ""
                break
            except Exception as exc:
                last_err = str(exc)
                # A stop or a failure part-way leaves the half-written `.part` file as well as, at most, the final name.
                for leftover in (dest, f"{dest}.part"):
                    if os.path.isfile(leftover):
                        try:
                            os.remove(leftover)
                        except OSError:
                            pass
                if cancel_event.is_set():
                    raise RuntimeError("Cancelled.")
        if last_err:
            raise RuntimeError(last_err or f"Failed to download {fname}")

    if cancel_event.is_set():
        raise RuntimeError("Cancelled.")

    # Single zlib chunk -> corpus.db
    db_path = os.path.join(root, CORPUS_DB_FILENAME)
    if len(part_paths) == 1 and part_paths[0].endswith(".zlib"):
        log("[bonsAI] Decompressing corpus…")
        raw = zlib.decompress(Path(part_paths[0]).read_bytes())
        db_sha = str(manifest.get("db_sha256") or "").strip().lower()
        if db_sha and hashlib.sha256(raw).hexdigest() != db_sha:
            raise RuntimeError("Decompressed corpus.db checksum mismatch.")
        with open(db_path, "wb") as fp:
            fp.write(raw)
        try:
            os.remove(part_paths[0])
        except OSError:
            pass
    else:
        raise RuntimeError("Unsupported chunk layout (expected single .zlib file).")

    _verify_sqlite(db_path)
    write_manifest(os.path.join(root, CORPUS_MANIFEST_FILENAME), manifest)
    attributions = manifest.get("attributions_markdown")
    if isinstance(attributions, str) and attributions.strip():
        (Path(root) / CORPUS_ATTRIBUTIONS_FILENAME).write_text(attributions.strip() + "\n", encoding="utf-8")
    close_connection(db_path)
    log(f"[bonsAI] Knowledge base installed at {root} (version {manifest.get('version')}).")
    return root


def _known_corpus_file_names(target: Path) -> set[str]:
    """Every file name the install code writes into a library folder, and nothing else."""
    names = {
        CORPUS_DB_FILENAME,
        f"{CORPUS_DB_FILENAME}-wal",
        f"{CORPUS_DB_FILENAME}-shm",
        f"{CORPUS_DB_FILENAME}-journal",
        CORPUS_MANIFEST_FILENAME,
        CORPUS_ATTRIBUTIONS_FILENAME,
    }
    chunk_names = {f"{CORPUS_DB_FILENAME}.zlib"}
    try:
        with open(target / CORPUS_MANIFEST_FILENAME, "r", encoding="utf-8") as fp:
            chunks = json.load(fp).get("chunks")
        for chunk in chunks if isinstance(chunks, list) else []:
            raw = str(chunk.get("filename") or "").strip() if isinstance(chunk, dict) else ""
            if raw and os.path.basename(raw) == raw and raw not in (".", ".."):
                chunk_names.add(raw)
    except (OSError, ValueError, AttributeError):
        pass
    for name in chunk_names:
        names.add(name)
        names.add(f"{name}.part")
    return names


def remove_corpus_at_path(install_path: str, logger: Any) -> bool:
    """Remove the installed library. Only the standard `.bonsai/rag` folder is deleted whole;
    any other allowed folder loses just the library's own files, and goes only if then empty."""
    root = corpus_install_root(install_path)
    if not root or not os.path.isdir(root):
        return False
    try:
        target = Path(root).resolve()
        if not is_allowed_corpus_install_path(target):
            logger.warning("remove_corpus: refusing disallowed path: %s", root)
            return False
        db = str(target / CORPUS_DB_FILENAME)
        close_connection(db)
        if target.name == "rag" and target.parent.name == ".bonsai":
            shutil.rmtree(target, ignore_errors=True)
            return True
        for name in _known_corpus_file_names(target):
            path = target / name
            if path.is_symlink() or path.is_file():  # a link is removed, never what it points to
                os.remove(path)
        try:
            target.rmdir()
        except OSError:
            pass  # something of the user's is still in there; leave it
        return True
    except OSError as exc:
        logger.warning("remove_corpus failed: %s", exc)
        return False


async def _in_own_thread(fn: Callable[[], Any]) -> Any:
    """Run `fn` on a thread made for it alone and wait for its answer, like `asyncio.to_thread` but unpooled.

    A pooled worker keeps its secure-connection library's error list from one job to the next. A Cancel
    shuts the connection under a read that is waiting inside that library, which leaves a failed write
    in the list; the next download's first wait for data on the same worker was then told "Broken pipe".
    A thread made for one download takes its list with it when it ends.
    """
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

    threading.Thread(target=work, name="rag-corpus-download", daemon=True).start()
    return await answer


async def run_rag_corpus_download(
    *,
    install_dir: str,
    state: dict[str, Any],
    logger: Any,
    cancel_event: asyncio.Event,
    manifest_url_hf: str = DEFAULT_MANIFEST_HF_URL,
    manifest_url_github: str = DEFAULT_MANIFEST_GITHUB_URL,
    on_installed: Optional[Callable[[str, str], Awaitable[None]]] = None,
) -> None:
    """Populate state while downloading corpus (async wrapper).

    ``on_installed(root, version)`` runs after the files are in place and before the state
    says ``done``. The caller saves the new path there: the screen stops polling the moment it
    reads ``done`` and checks "installed" once, from settings, so a save that landed after
    ``done`` left the section reading "Not installed" until the tab was reopened (measured on
    the Deck, plan64-TWO-TAPS-DOWNLOAD.json). If it raises, the download counts as failed.
    """

    def log(msg: str) -> None:
        _append_log(list(state.setdefault("log_tail", [])), msg)
        try:
            logger.info("rag_corpus_download: %s", msg[:400])
        except Exception:
            pass

    def cancelled() -> bool:
        return cancel_event.is_set()

    thread_cancel = threading.Event()
    connection = LiveResponse()

    async def _watch_cancel() -> None:
        while not cancel_event.is_set():
            await asyncio.sleep(0.25)
        thread_cancel.set()
        connection.abort()  # wakes a read that is blocked with no data coming

    watcher = asyncio.create_task(_watch_cancel())

    try:
        state["phase"] = "running"
        state["done"] = False
        state["error"] = ""
        state["stage"] = "manifest"
        state["install_path"] = install_dir

        if cancelled():
            raise RuntimeError("Cancelled.")

        # The lookup writes nothing, so a Cancel stops waiting for it at once instead of after its
        # two sites' 60-second limits; the thread finishes alone and its answer is thrown away.
        manifest = await call_unless_cancelled(
            lambda: fetch_remote_manifest(
                hf_url=manifest_url_hf, github_url=manifest_url_github, give_up=cancel_event.is_set
            ),
            cancel_event,
        )
        state["manifest_version"] = str(manifest.get("version") or "")
        state["stage"] = "download"

        def on_progress(done: int, total: int) -> None:
            state["bytes_downloaded"] = done
            state["bytes_total"] = total
            if total > 0:
                state["progress_pct"] = min(99, int(done * 100 / total))

        root = await _in_own_thread(
            lambda: install_corpus_from_manifest(
                manifest,
                install_dir,
                cancel_event=thread_cancel,
                log=log,
                on_progress=on_progress,
                connection=connection,
            )
        )
        state["progress_pct"] = 100
        state["install_path"] = root
        if on_installed is not None:
            await on_installed(root, state["manifest_version"])
        state["phase"] = "done"
        state["stage"] = "complete"
        state["done"] = True
    except Exception as exc:
        msg = str(exc)
        log(f"[bonsAI] Knowledge base download stopped: {msg}")
        state["phase"] = "cancelled" if cancel_event.is_set() else "failed"
        state["error"] = msg
        state["done"] = True
        if not cancel_event.is_set():
            try:
                logger.exception("rag_corpus_download failed")
            except Exception:
                pass
    finally:
        watcher.cancel()
        try:
            await watcher
        except asyncio.CancelledError:
            pass
