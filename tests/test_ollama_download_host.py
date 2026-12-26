"""Title: The log says which site Ollama's file really came from, and the box names it

Purpose: GitHub does not serve Ollama's program file itself: github.com answers with a redirect to a file site
(release-assets.githubusercontent.com on 2026-11-19, a header-only look at the real release address; objects.
githubusercontent.com before). The download box did not name it (security review gap 9). Now the box names
githubusercontent.com (downloadSites.ts), the back end keeps the same name as RELEASE_FILES_SITE (checked against the
box by tests/test_download_sites_match_backend.py), and after the download the plugin's log says which host the
file really came from, host only (the address carries a signed token), and says so plainly when it is not a site
the box names. The file's check number is still compared either way.
Used for: ollama_binary_install.py (install_ollama_from_release).
Does not: Touch the network (tests/ollama_install_fake_net.py stands in).
"""

from __future__ import annotations

import tempfile
import unittest

from test_ollama_binary_install import NEW_FILES, InstallWorld, _snapshot

from backend.ollama import ollama_binary_install as binary  # noqa: E402


def _log_of(world: InstallWorld) -> list[str]:
    lines: list[str] = []
    world.run_update(on_verbose_line=lines.append)
    return lines


class TheLogNamesTheHostTheFileCameFrom(unittest.TestCase):
    def test_a_file_from_the_named_site_says_so_with_the_host_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download = "growing"
            lines = _log_of(world)
            self.assertIn("[bonsAI] The file came from release-assets.githubusercontent.com.", lines)
            self.assertFalse([line for line in lines if "SECRET" in line or "sig=" in line or "/x/y" in line])
            self.assertEqual(world.state["phase"], "done")
            self.assertEqual(_snapshot(world.dst), NEW_FILES, "something of the download was left behind")

    def test_a_file_from_a_site_the_box_does_not_name_says_that_plainly(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download, world.net.file_host = "growing", "files.example.net"
            lines = _log_of(world)
            self.assertIn("[bonsAI] The file came from files.example.net, a site the download box does not name.", lines)
            self.assertEqual(world.state["phase"], "done", "the check number, not the host, decides")

    def test_an_address_whose_host_cannot_be_read_is_said_so_without_a_word_of_it(self):
        # a bracketed IPv6 host, a trailing dot, and a user@ part that dresses an other host as a named one
        for host in ("[2001:db8::1]", "github.com.", "github.com@files.example.net"):
            with tempfile.TemporaryDirectory() as tmp:
                world = InstallWorld(tmp)
                world.net.download, world.net.file_host = "growing", host
                lines = _log_of(world)
                said = "[bonsAI] The file came from an address that could not be read, a site the download box does not name."
                self.assertIn(said, lines, host)
                self.assertFalse([line for line in lines if "example" in line or "2001" in line or "SECRET" in line], host)
                self.assertEqual(world.state["phase"], "done", "the check number, not the address, decides")

    def test_no_address_at_all_says_nothing_about_a_host(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = InstallWorld(tmp)
            world.net.download = "ok"  # the pretend curl reports no final address
            self.assertFalse([line for line in _log_of(world) if "The file came from" in line])

    def test_a_look_alike_host_is_not_a_named_site(self):
        for host in ("evilgithubusercontent.com", "githubusercontent.com.example.net", "github.com.example.net"):
            self.assertFalse(binary._is_named_site(host), host)
        for host in ("github.com", "githubusercontent.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com"):
            self.assertTrue(binary._is_named_site(host), host)

    def test_only_the_host_is_taken_from_the_final_address(self):
        self.assertEqual(binary._host_of("https://Release-Assets.githubusercontent.com/a/b?sig=SECRET#x"), "release-assets.githubusercontent.com")
        self.assertEqual(binary._host_of("https://files.example.net:8443/a"), "files.example.net")
        for bad in ("", "http://github.com/x", "ftp://github.com/x", "https:///x", "https://a b/x", "not an address"):
            self.assertEqual(binary._host_of(bad), "", bad)

    def test_the_back_ends_site_is_the_one_the_box_names(self):
        self.assertEqual(binary.RELEASE_FILES_SITE, "https://githubusercontent.com")


if __name__ == "__main__":
    unittest.main()
