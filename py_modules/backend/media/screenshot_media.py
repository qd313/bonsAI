"""Title: Shrinking a picture before it goes to the AI

Purpose: This shrinks a screenshot down before it is sent to the AI along with your question. A full-resolution
picture can blow past what the AI will accept, or make a question take far longer to send.

Used for: Every question asked with an image attached -- `prepare_attachment_images()` is what turns an
attached file into the image data the AI's vision model expects. screenshot_capture and screenshot_listing
share its list of supported picture types and its small helper that removes a leftover file; main.py and
screenshot_watch read the same list and size limits.

Solves: It resizes and compresses an attached image before sending it, so a full-resolution screenshot does
not blow past what the AI will accept, or make a question take far longer to send.

Does not: Find existing screenshots (see screenshot_listing), take a new one (see screenshot_capture), or draw
the screenshot browser on screen -- see MainTabScreenshotBrowser. This file only prepares the files.

How it works:

Preparing an attached image for the AI, through `prepare_attachment_images()`
calling `prepare_image_attachment()` for each file:
 1. The file is checked to exist, be a supported image type, and not be too
    large, before anything is opened.
 2. `encode_image_with_pillow()` resizes it to fit the attachment quality
    setting (Low, Mid or Max) and re-encodes it as JPEG, shrinking a
    full-resolution screenshot down to something reasonable to send.
 3. Pillow is not on the Deck. When it is missing (or it cannot read this
    particular file), `encode_image_with_ffmpeg()` does the same job with
    `ffmpeg`, which is already on the Deck: it scales the picture down to
    the same Low/Mid/Max longest-side limit and re-encodes it as a compact
    JPEG. Every picture goes through
    this shrink, even a small file: a Deck screenshot is 1920 by 1080
    pixels whatever its size in kilobytes, and the AI's picture reader
    runs the graphics chip out of memory on that many pixels. The shrink
    never enlarges a picture already inside the longest-side limit.
 4. If neither can shrink the picture (`ffmpeg` missing, or the shrink
    itself fails or times out), the picture is refused with a message a
    person understands, instead of sending the full-size file and risking
    the crash this file exists to prevent.
"""

from __future__ import annotations

import base64
import io
import logging
import os
import shutil
import subprocess
import tempfile
from typing import Optional

SUPPORTED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
MAX_ATTACHMENT_FILE_BYTES = 40 * 1024 * 1024
MAX_ATTACHMENT_INLINE_BYTES = 15 * 1024 * 1024

# Longest-side pixel limit and ffmpeg JPEG quality (mjpeg's own scale: 2 is best, 31 is worst)
# for each attachment preset, kept close to what encode_image_with_pillow() targets for the
# same preset so Low/Mid/Max mean the same thing whether or not Pillow is installed.
FFMPEG_ATTACHMENT_PRESETS = {
    "low": (800, 6),
    "mid": (1080, 4),
    "max": (16384, 2),
}

logger = logging.getLogger("bonsai")


def _remove_capture_file(path: str) -> None:
    try:
        if path and os.path.isfile(path):
            os.remove(path)
    except OSError:
        pass


def encode_image_with_pillow(
    path: str, attachment_preset: str
) -> tuple[Optional[str], Optional[str], list]:
    """Resize and encode images with Pillow using Low / Mid / Max attachment preset."""
    warnings: list = []
    if attachment_preset not in ("low", "mid", "max"):
        attachment_preset = "low"
    try:
        from PIL import Image  # type: ignore
    except Exception:
        return None, None, ["Pillow is unavailable. Sent original image bytes."]

    try:
        with Image.open(path) as image:
            image.load()
            width, height = image.size
            longest_edge = max(width, height)
            if attachment_preset == "low":
                max_dim = 800
                quality = 62
            elif attachment_preset == "mid":
                max_dim = 1080
                quality = 75
            else:
                max_dim = 16384
                quality = 94

            if attachment_preset == "mid" and longest_edge > 1080:
                ratio = 1080 / float(longest_edge)
                resized = image.resize((max(1, int(width * ratio)), max(1, int(height * ratio))), Image.LANCZOS)
            elif attachment_preset == "mid":
                resized = image.copy()
            elif longest_edge > max_dim:
                ratio = max_dim / float(longest_edge)
                resized = image.resize((max(1, int(width * ratio)), max(1, int(height * ratio))), Image.LANCZOS)
            else:
                resized = image.copy()
            if resized.mode not in ("RGB", "L"):
                resized = resized.convert("RGB")
            elif resized.mode == "L":
                resized = resized.convert("RGB")

            output = io.BytesIO()
            resized.save(output, format="JPEG", quality=quality, optimize=True)
            data = output.getvalue()
            return base64.b64encode(data).decode("ascii"), "image/jpeg", warnings
    except Exception as exc:  # noqa: BLE001 — corrupt/huge images must not crash Ask RPC
        return None, None, [f"Pillow could not process image: {exc}"]


def _env_without_loader_libraries() -> dict:
    """This process's environment minus the library overrides the plugin loader sets, the same
    rule the Ollama and power helpers apply to the programs they start."""
    return {
        k: v
        for k, v in os.environ.items()
        if k not in ("LD_LIBRARY_PATH", "LD_PRELOAD", "ORIG_LD_LIBRARY_PATH")
    }


def encode_image_with_ffmpeg(
    path: str, attachment_preset: str
) -> tuple[Optional[str], Optional[str], list]:
    """Resize and encode an image with ffmpeg -- already on the Deck -- when Pillow cannot.

    Scales to the same Low / Mid / Max longest-side limit encode_image_with_pillow() uses, so
    the presets mean the same thing whether or not Pillow is installed. Every picture is
    shrunk, whatever its size in bytes: file size says nothing about pixel count (a flat 1920 by
    1080 screenshot is a few hundred KB and still crashed the AI's picture reader). The scale
    filter never enlarges, so a picture already inside the limit keeps its own size.
    """
    warnings: list = []
    if attachment_preset not in FFMPEG_ATTACHMENT_PRESETS:
        attachment_preset = "low"

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return None, None, ["ffmpeg is not installed. Could not shrink the image."]

    max_dim, qscale = FFMPEG_ATTACHMENT_PRESETS[attachment_preset]
    fd, out_path = tempfile.mkstemp(suffix=".jpg")
    os.close(fd)
    _remove_capture_file(out_path)
    try:
        result = subprocess.run(
            [
                ffmpeg,
                "-loglevel", "error",
                "-y",
                "-i", path,
                "-frames:v", "1",
                "-vf",
                f"scale='min({max_dim},iw)':'min({max_dim},ih)':force_original_aspect_ratio=decrease",
                "-q:v", str(qscale),
                out_path,
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=20,
            # Without the plugin loader's library path: through it ffmpeg loaded the loader's older
            # libstdc++ and failed to start on the Deck (2026-10-22), so no picture could be shrunk.
            env=_env_without_loader_libraries(),
        )
        if result.returncode != 0 or not os.path.isfile(out_path) or os.path.getsize(out_path) == 0:
            stderr = result.stderr.decode("utf-8", errors="replace").strip()
            detail = stderr or f"exit code {result.returncode}"
            return None, None, [f"ffmpeg could not shrink the image: {detail}"]
        with open(out_path, "rb") as f:
            data = f.read()
        return base64.b64encode(data).decode("ascii"), "image/jpeg", warnings
    except subprocess.TimeoutExpired:
        return None, None, ["ffmpeg timed out while shrinking the image."]
    except Exception as exc:  # noqa: BLE001 — a bad image must not crash Ask RPC
        return None, None, [f"ffmpeg could not shrink the image: {exc}"]
    finally:
        _remove_capture_file(out_path)


def _pillow_installed() -> bool:
    try:
        import PIL  # type: ignore  # noqa: F401
    except Exception:
        return False
    return True


def prepare_image_attachment(attachment: dict, attachment_preset: str) -> dict:
    """Validate, transform, and encode one image attachment for Ollama multimodal requests.

    Pillow is tried first when it is installed. Where it is not (the Deck), or where it cannot
    read this particular file, ffmpeg shrinks the picture instead. If neither can shrink it --
    ffmpeg missing, the shrink itself failing or timing out -- the attachment is refused with a
    plain message rather than sending the full-size file (the crash this file exists to prevent).
    """
    path = str(attachment.get("path", "") or "").strip()
    if not path:
        return {"ok": False, "error": "Attachment path is empty."}
    if not os.path.isfile(path):
        return {"ok": False, "error": "The picture could not be found, so it was not sent."}  # no path: a person reads it
    ext = os.path.splitext(path)[1].lower()
    if ext not in SUPPORTED_IMAGE_EXTENSIONS:
        return {"ok": False, "error": f"Unsupported image type '{ext}'."}
    file_size = os.path.getsize(path)
    if file_size > MAX_ATTACHMENT_FILE_BYTES:
        return {"ok": False, "error": f"Image is too large ({file_size} bytes)."}

    encoded: Optional[str] = None
    mime_type: Optional[str] = None
    warnings: list = []

    if _pillow_installed():
        encoded, mime_type, pillow_warnings = encode_image_with_pillow(path, attachment_preset)
        warnings.extend(pillow_warnings)

    if encoded is None:
        encoded, mime_type, ffmpeg_warnings = encode_image_with_ffmpeg(path, attachment_preset)
        warnings.extend(ffmpeg_warnings)

    if encoded is None:
        logger.info(
            "prepare_image_attachment: could not shrink %s: %s", path, "; ".join(warnings)
        )
        return {
            "ok": False,
            "error": "This picture is too big to send and could not be made smaller.",
        }

    return {
        "ok": True,
        "image_b64": encoded,
        "mime_type": mime_type or "image/jpeg",
        "name": str(attachment.get("name", "") or os.path.basename(path)),
        "warnings": warnings,
    }


def prepare_attachment_images(attachments: list, attachment_preset: str) -> tuple[list, list, list]:
    """Prepare a batch of attachments and return successful images, warnings, and errors."""
    prepared_images: list = []
    warnings: list = []
    errors: list = []
    for attachment in attachments:
        prepared = prepare_image_attachment(attachment, attachment_preset)
        if prepared.get("ok"):
            prepared_images.append(prepared)
            warnings.extend(prepared.get("warnings", []))
        else:
            errors.append(str(prepared.get("error", "Failed to prepare attachment.")))
    return prepared_images, warnings, errors
