"""Title: The card shows how many megabytes of Ollama have come down, and a Stop is heard through it

Purpose: Pins the level the Deck shows: the setup status's progress text, which the update card reads. While
Ollama's program file downloads (31 to 34 seconds on the Deck) the text reads "Downloading Ollama: 312 MB of
1442 MB" and the number goes up between two reads. The total is the file's own size from its reply (the
200 reply, not the redirect's); when no size comes, the 1510 MB estimate the download box uses stands in,
and a download that passes the estimate shows only what has come. A Stop pressed in the middle is heard at
the next look, reads nothing more, and leaves nothing behind; a size that cannot be read changes nothing.
Used for: ollama_binary_install.py (install_ollama_from_release, run_cancellable), local_setup_progress_text.py
and local_ollama_setup_service.py's `log` (which keeps the newest result as the status's progress text).
Does not: Touch the network or run curl (tests/ollama_install_fake_net.py stands in); the one real curl
header sample below was taken from a local test server on 2026-11-19.
"""

from __future__ import annotations

import re
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from test_ollama_binary_install import OLD_FILES, InstallWorld, _snapshot  # noqa: E402

from backend.ollama import ollama_binary_install as binary  # noqa: E402

DOWNLOADING = re.compile(r"^Downloading Ollama: (\d+) MB(?: of (\d+) MB)?$")


def _run_and_watch(world: InstallWorld, on_each=None) -> list[str]:
    """Run an update and return every progress text the status held right after a log line, in order."""
    seen: list[str] = []

    def watch(_line: str) -> None:
        seen.append(world.state.get("progress_text", ""))
        if on_each:
            on_each()

    world.run_update(on_verbose_line=watch)
    return [t for i, t in enumerate(seen) if i == 0 or t != seen[i - 1]]  # each new text once


class TheStatusCountsMegabytesWhileOllamaDownloads(unittest.TestCase):
    def test_the_progress_text_shows_megabytes_of_the_files_own_size_and_rises_between_two_reads(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download = "growing"
            seen = _run_and_watch(world)
            counted = [DOWNLOADING.match(t) for t in seen if t.startswith("Downloading Ollama")]
            self.assertGreaterEqual(len(counted), 3, f"too few megabyte readings: {seen}")
            done = [int(m.group(1)) for m in counted]
            self.assertEqual(done, sorted(set(done)), "the number did not rise between reads")
            # the very first line, before any reply is in, can only carry the estimate; every one after it the file's own size
            self.assertEqual({m.group(2) for m in counted[1:]}, {"1442"}, "the total is not the file's own size")
            self.assertEqual(done[-1], 400)

    def test_without_a_size_in_the_reply_the_estimate_of_1510_stands_in(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download, world.net.announced = "growing", None
            seen = _run_and_watch(world)
            totals = {DOWNLOADING.match(t).group(2) for t in seen if t.startswith("Downloading Ollama")}
            self.assertEqual(totals, {"1510"})

    def test_a_download_past_the_estimate_shows_only_what_has_come(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download, world.net.announced, world.net.step_bytes = "growing", None, 500_000_000
            seen = _run_and_watch(world)
            last = [t for t in seen if t.startswith("Downloading Ollama")][-1]
            self.assertEqual(last, "Downloading Ollama: 2000 MB")

    def test_when_the_download_is_over_the_line_stops_saying_downloading(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download = "growing"
            seen = _run_and_watch(world)
            self.assertTrue(seen[-1] and not seen[-1].startswith("Downloading"), seen[-3:])
            self.assertNotIn("Downloading", world.state.get("progress_text", ""))

    def test_the_secret_part_of_the_final_address_is_never_logged(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download = "growing"
            lines: list[str] = []
            world.run_update(on_verbose_line=lines.append)
            self.assertFalse([line for line in lines if "SECRET" in line or "sig=" in line])


class AStopIsHeardThroughTheSizeReading(unittest.TestCase):
    def _stop_at_second_look(self, world: InstallWorld) -> list[int]:
        looks: list[int] = []

        def grew(size: int) -> None:
            looks.append(size)
            if len(looks) == 2:
                world.cancel_event.set()

        world.net.download, world.net.on_grow = "growing", grew
        return looks

    def test_a_stop_at_the_second_look_ends_the_run_at_once_with_no_third_look_and_nothing_left(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            looks = self._stop_at_second_look(world)
            seen = _run_and_watch(world)
            self.assertEqual(world.state["phase"], "cancelled")
            self.assertEqual(len(looks), 2, "the download went on being looked at after the Stop")
            self.assertEqual(world.restarts, [])
            self.assertEqual(_snapshot(world.dst), OLD_FILES)
            self.assertEqual(sorted(p.name for p in world.dst.iterdir() if p.name.startswith(".bonsai-")), [])
            self.assertFalse([t for t in seen if "200 MB" in t], "a megabyte line was made after the Stop")

    def test_a_size_that_cannot_be_read_neither_breaks_the_download_nor_a_stop(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            looks = self._stop_at_second_look(world)
            with patch.object(binary, "_announced_bytes", side_effect=OSError("cannot read")):
                _run_and_watch(world)
            self.assertEqual(world.state["phase"], "cancelled")
            self.assertEqual(len(looks), 2)

    def test_a_size_that_cannot_be_read_does_not_fail_an_install_nobody_stopped(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download = "growing"
            with patch.object(binary, "_announced_bytes", side_effect=OSError("cannot read")):
                world.run_update()
            self.assertEqual(world.state["phase"], "done")
            self.assertEqual(_snapshot(world.dst)["bin/ollama"], "NEW")


class TheEstimateIsTheDownloadBoxsOwn(unittest.TestCase):
    def test_the_back_ends_1510_is_the_one_the_download_sizes_file_names(self):
        sizes = (Path(__file__).resolve().parent.parent / "src" / "features" / "downloads" / "downloadSizes.ts").read_text(encoding="utf-8")
        found = re.search(r"OLLAMA_DOWNLOAD_SIZE: DownloadSize = \{ mb: (\d+),", sizes)
        self.assertIsNotNone(found, "downloadSizes.ts no longer names OLLAMA_DOWNLOAD_SIZE in this shape")
        self.assertEqual(int(found.group(1)), binary.ESTIMATED_DOWNLOAD_MB)


class TheFilesOwnSizeIsReadFromItsReplyOnly(unittest.TestCase):
    # What curl -D wrote for a redirect and then the file, taken from a local test server (2026-11-19).
    REAL = (
        "HTTP/1.0 302 Found\r\nServer: SimpleHTTP/0.6\r\nLocation: /file.bin\r\nContent-Length: 0\r\n\r\n"
        "HTTP/1.0 200 OK\r\nContent-type: application/octet-stream\r\nContent-Length: 1442000000\r\n"
        "Last-Modified: Fri, 20 Nov 2026 04:27:59 GMT\r\n\r\n"
    )

    def _read(self, text: str):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "headers.txt"
            path.write_bytes(text.encode())
            return binary._announced_bytes(path)

    def test_the_200_replys_length_is_taken_not_the_redirects(self):
        self.assertEqual(self._read(self.REAL), 1_442_000_000)

    def test_a_number_curl_has_only_half_written_is_not_taken(self):
        whole = "HTTP/2 302\r\nContent-Length: 0\r\n\r\nHTTP/2 200\r\nContent-Length: 1442000000\r\n"
        cut = whole[: whole.index("1442000000") + len("1442000")]  # "1442000" is a whole number of 1.4 MB, if read as finished
        self.assertIsNone(self._read(cut), "a half-written number was kept as the total")
        self.assertEqual(self._read(whole), 1_442_000_000)
        self.assertEqual(self._read(whole.replace("\r\n", "\n")), 1_442_000_000, "a line ending with a bare newline is finished too")

    def test_only_the_redirect_so_far_means_no_size_yet(self):
        self.assertIsNone(self._read(self.REAL.split("\r\n\r\n")[0] + "\r\n\r\n"))

    def test_http2_lowercase_names_are_read(self):
        self.assertEqual(self._read("HTTP/2 302\r\ncontent-length: 0\r\n\r\nHTTP/2 200\r\ncontent-length: 1500000000\r\n\r\n"), 1_500_000_000)

    def test_a_size_that_makes_no_sense_is_ignored(self):
        for length in ("0", "5", "99999999999999999999", "-3", "12abc", "1.5e9"):
            self.assertIsNone(self._read(f"HTTP/2 200\r\nContent-Length: {length}\r\n\r\n"), length)

    def test_a_missing_or_unreadable_file_means_no_size(self):
        self.assertIsNone(binary._announced_bytes(Path(tempfile.gettempdir()) / "bonsai-no-such-headers.txt"))


if __name__ == "__main__":
    unittest.main()
