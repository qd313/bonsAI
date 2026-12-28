"""Title: Checking a model name before downloading it

Purpose: On the Pull Models screen you can type the name of any Ollama model to download,
not just pick from the list the plugin already knows about. Before that download starts,
this file checks two things: does the name you typed even look like a valid model name,
and does a model by that name actually exist on Ollama's own public catalog. Both checks
happen before any real download begins, so a typo or a model that does not exist fails
fast with a clear reason instead of starting a download that can only fail later.
Used for: Checking a custom model name you type into Pull Models, and, before either an
automatic or a manual model download starts, splitting the requested names into the ones
the catalog confirms exist and the ones it does not recognise. A name may be a community
copy (someone/model:tag, or hf.co/someone/model:tag): the one rule that says what a model
name may look like, and which sites a name may point at, is here; the Pull Models screen
has the same rule in mergePullModelCatalog.ts, and tests/contracts/pull-tag-shape.json
holds the cases both must agree on.
Solves: Doing this check safely -- a short timeout per name and an overall time limit, and
never reading more of the catalog's reply than a small fixed amount -- and falling back to
"assume it is fine" only when the catalog cannot be reached at all, rather than blocking a
download just because the network is briefly down.
Does not: Actually download or install a model, or manage the models already installed --
see src/features/models/pullModelCatalog.ts for the list the Pull Models screen shows by default.
Does not ask any site but registry.ollama.ai whether a name exists: a name that points at hf.co or
huggingface.co is passed on as it is, and Ollama itself answers when the download starts.
"""

from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.request
from typing import Any, Final

from backend.core.tls_ca_fallback import urlopen_with_ca_fallback

# A name in Ollama's own library: lower-case letters, digits, . _ - and an optional :tag.
OLLAMA_TAG_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{0,63}(:[a-z0-9._-]{1,32})?$")
# A part (owner or model) of a community copy's name, its tag, and the site in front of it (a Hugging Face
# repository has capitals, and so does a tag such as Q4_K_M). The same four patterns are in
# tests/contracts/pull-tag-shape.json and in mergePullModelCatalog.ts.
COPY_PART_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$")
COPY_TAG_RE = re.compile(r"^[A-Za-z0-9._-]{1,32}$")
COPY_HOST_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9.-]{0,62}$")
MAX_PULL_TAG_LENGTH = 96
# The only sites a model name may point at (besides no site at all, which means Ollama's own library). A name with
# any other site in front is refused: ollama would contact that site, and bonsAI does not vouch for it.
ALLOWED_PULL_HOSTS: Final[tuple[str, ...]] = ("hf.co", "huggingface.co")
PULL_TAG_PROBLEM_TEXT: Final[dict[str, str]] = {
    "length": f"That name is too long. Use {MAX_PULL_TAG_LENGTH} letters or fewer.",
    "address": "That is a web address, not a model name. Type only the name, like someone/model:tag.",
    "dots": "Two dots in a row are not a model name. Take one out.",
    "parts": "A name has at most three parts: site/owner/model, then an optional :tag. Take a part out.",
    "host": (
        "bonsAI downloads only from Ollama's own library, "
        + " and ".join(ALLOWED_PULL_HOSTS)
        + ". Take the site name off the front, or use one of those two."
    ),
    "characters": "That is not a model name. Use letters, digits, . _ - with / between parts and an optional :tag.",
}
REGISTRY_HOST = "registry.ollama.ai"
REGISTRY_BASE = f"https://{REGISTRY_HOST}"
# Where the registry hands a model's files on to (Cloudflare's storage, <id>.r2.cloudflarestorage.com): `ollama pull`
# follows the redirect itself. Named by its telling part, as the download box does (downloadSites.ts: OLLAMA_STORAGE_SITE).
REGISTRY_FILE_SITE = "https://cloudflarestorage.com"
MAX_MANIFEST_BYTES = 1_048_576
PER_REQUEST_TIMEOUT_S = 5.0
TOTAL_WALL_CLOCK_S = 8.0


def pull_tag_problem(tag: Any) -> str:
    """"" when ``tag`` is a name bonsAI may download; otherwise why not (a key of PULL_TAG_PROBLEM_TEXT, or "empty").

    The shapes: ``model[:tag]`` (Ollama's own library, lower case only, as before), ``owner/model[:tag]`` (a
    community copy on Ollama's own site) and ``site/owner/model[:tag]`` with the site one of ALLOWED_PULL_HOSTS. Every
    part starts with a letter or digit, so a name can never begin with a dash and be read as an option. No spaces, no
    shell characters, no web address, no ``user@`` and no ``:port``, no query or fragment, no ``..``.
    """
    if not isinstance(tag, str):
        return "characters"
    t = tag.strip()
    if not t:
        return "empty"
    if len(t) > MAX_PULL_TAG_LENGTH:
        return "length"
    if "://" in t:
        return "address"
    if ".." in t:
        return "dots"
    if "/" not in t:
        return "" if OLLAMA_TAG_RE.fullmatch(t) else "characters"
    parts = t.split("/")
    if len(parts) > 3:
        return "parts"
    if any(not part for part in parts):
        return "characters"
    if len(parts) == 3:
        host = parts[0]
        if COPY_HOST_RE.fullmatch(host) is None or host.lower() not in ALLOWED_PULL_HOSTS:
            return "host"
    owner_and_model = parts[-2:]
    name, colon, version = owner_and_model[-1].partition(":")
    if COPY_PART_RE.fullmatch(owner_and_model[0]) is None or COPY_PART_RE.fullmatch(name) is None:
        return "characters"
    if colon and COPY_TAG_RE.fullmatch(version) is None:
        return "characters"
    return ""


def is_valid_ollama_pull_tag(tag: Any) -> bool:
    return pull_tag_problem(tag) == ""


def split_own_library_tags(tags: list[str]) -> tuple[list[str], list[str]]:
    """(names in Ollama's own library that pass the shape rule, everything else), order kept.

    "Own library" means no slash, or the ``library/`` owner. A community copy (owner/model, or a site in front) and any
    name the shape rule refuses go in the second list. Update AI & models pulls the first list only: the box before an
    update names Ollama's registry alone, and a copy's pull would contact the site it came from.
    """
    own: list[str] = []
    other: list[str] = []
    for tag in tags:
        t = tag.strip() if isinstance(tag, str) else ""
        if is_valid_ollama_pull_tag(t) and ("/" not in t or t.startswith("library/")):
            own.append(tag)
        else:
            other.append(tag)
    return own, other


def keep_own_library_for_update(tags: list[str], log: Any) -> tuple[list[str], int]:
    """(the names Update AI & models may pull again, how many community copies it left out). One plain line to ``log``."""
    own, other = split_own_library_tags(tags)
    if other:
        log(f"[bonsAI] {len(other)} community cop{'y' if len(other) == 1 else 'ies'} not updated: "
            "Update refreshes only models from Ollama's own library.")
    return own, len(other)


def pull_tag_host(tag: str) -> str:
    """The site in front of a valid name (lower case), or "" for a name on Ollama's own site."""
    parts = tag.strip().split("/")
    return parts[0].lower() if len(parts) == 3 else ""


def normalize_ollama_pull_tags(raw: Any) -> list[str]:
    if not isinstance(raw, (list, tuple)):
        return []
    out: list[str] = []
    seen: set[str] = set()
    for item in raw:
        if not isinstance(item, str):
            continue
        t = item.strip()
        if not is_valid_ollama_pull_tag(t) or t in seen:
            continue
        seen.add(t)
        out.append(t)
    return out


def split_ollama_tag(tag: str) -> tuple[str, str]:
    """Return (model_name, variant) for registry manifest URL."""
    if ":" in tag:
        name, variant = tag.split(":", 1)
        return name.strip(), variant.strip() or "latest"
    return tag.strip(), "latest"


def _fetch_manifest(name: str, variant: str) -> tuple[dict | None, bool]:
    """In: a model name and its variant. Out: (the registry's manifest or None, definite as described below)."""
    # A name with an owner (someone/model) is that owner's repository; a bare name is in the "library" one.
    repository = name if "/" in name else f"library/{name}"
    url = f"{REGISTRY_BASE}/v2/{repository}/manifests/{variant}"
    req = urllib.request.Request(
        url,
        method="GET",
        headers={"Accept": "application/vnd.docker.distribution.manifest.v2+json"},
    )
    try:
        with urlopen_with_ca_fallback(req, timeout=PER_REQUEST_TIMEOUT_S) as resp:
            host = (getattr(resp, "url", None) or url).split("/")[2] if resp else REGISTRY_HOST
            if host != REGISTRY_HOST:
                return None, False
            raw = resp.read(MAX_MANIFEST_BYTES + 1)
            if len(raw) > MAX_MANIFEST_BYTES:
                return None, False
            data = json.loads(raw.decode("utf-8"))
    except urllib.error.HTTPError as exc:
        # 404 is what a missing repository or a missing tag on a real repository both return
        # (measured, see docstring). Any other status is not a status we have confirmed means
        # "not real", so it stays unknown rather than being treated as a refusal.
        return None, exc.code == 404
    except (urllib.error.URLError, json.JSONDecodeError, OSError, ValueError):
        return None, False

    return data, True


def _fetch_manifest_size_bytes(name: str, variant: str) -> tuple[int | None, bool, bool]:
    """Return (size_bytes, exists, definite).

    ``definite`` is True whenever the registry itself gave a real answer -- either the manifest
    was found, or the registry said outright that it does not exist. Measured from this machine
    against registry.ollama.ai: a made-up library name and a real name with a made-up tag both
    come back HTTP 404. ``definite`` is False for everything that is NOT a real answer -- a
    network error, a timeout, a redirect off the registry host, some other HTTP status, or a
    reply that does not parse as a manifest -- because none of those tell "not real" apart from
    "could not check". See ``fetch_catalog_metadata``: only a definite answer counts as proof the
    registry was reachable at all.
    """
    data, definite = _fetch_manifest(name, variant)
    if data is None:
        return None, False, definite
    layers = data.get("layers")
    if not isinstance(layers, list):
        return None, False, False
    total = 0
    for layer in layers:
        if not isinstance(layer, dict):
            continue
        try:
            total += int(layer.get("size") or 0)
        except (TypeError, ValueError):
            continue
    return total, True, True


def manifest_layer_sizes(tag: str) -> dict[str, int]:
    """In: a tag to download. Out: {first 12 letters of each part's digest: its bytes}, as `ollama pull` names them; {} when unknown."""
    if pull_tag_host(tag):
        return {}
    data, _definite = _fetch_manifest(*split_ollama_tag(tag))
    try:
        parts = [*data["layers"], data["config"]]
        return {p["digest"].split(":", 1)[1][:12]: int(p["size"]) for p in parts}
    except (KeyError, TypeError, ValueError, IndexError, AttributeError):
        return {}


def fetch_catalog_metadata(tags: list[str]) -> dict[str, Any]:
    """Fetch live manifest sizes from registry.ollama.ai; offline on any failure. A name with a site in front is skipped."""
    started = time.monotonic()
    valid_tags = normalize_ollama_pull_tags(tags)
    if not valid_tags:
        return {"source": "offline", "error": "no_tags", "tags": {}, "fetched_at": None}

    results: dict[str, dict[str, Any]] = {}
    any_live = False
    last_error = ""

    for tag in valid_tags:
        if time.monotonic() - started > TOTAL_WALL_CLOCK_S:
            last_error = "timeout"
            break
        if pull_tag_host(tag):
            continue  # hf.co and huggingface.co are not asked from here: only registry.ollama.ai is
        name, variant = split_ollama_tag(tag)
        if not is_valid_ollama_pull_tag(name) or not variant:
            continue
        size_bytes, exists, definite = _fetch_manifest_size_bytes(name, variant)
        # A definite "no" from the registry is still proof it answered -- the registry was
        # reachable, it just does not have this name. Only "could not tell" should fall back to
        # offline (assume it is fine), not "the registry said no".
        if definite:
            any_live = True
        if exists and size_bytes is not None:
            results[tag] = {"size_bytes": size_bytes, "exists": True}
        else:
            results[tag] = {"size_bytes": None, "exists": False}

    if not any_live:
        return {
            "source": "offline",
            "error": last_error or "registry_unavailable",
            "tags": results,
            "fetched_at": None,
        }

    return {
        "source": "live",
        "error": "",
        "tags": results,
        "fetched_at": int(time.time()),
    }


def partition_pull_tags_by_registry(tags: list[str]) -> tuple[list[str], list[str]]:
    """Split tags into registry-published vs missing manifest (offline → all valid)."""
    valid_tags = normalize_ollama_pull_tags(tags)
    if not valid_tags:
        return [], []
    meta = fetch_catalog_metadata(valid_tags)
    if meta.get("source") != "live":
        return valid_tags, []
    tag_meta = meta.get("tags") if isinstance(meta.get("tags"), dict) else {}
    ok: list[str] = []
    bad: list[str] = []
    for tag in valid_tags:
        if pull_tag_host(tag):  # not looked up (see fetch_catalog_metadata); the download itself answers
            ok.append(tag)
            continue
        entry = tag_meta.get(tag)
        if isinstance(entry, dict) and entry.get("exists"):
            ok.append(tag)
        else:
            bad.append(tag)
    return ok, bad
