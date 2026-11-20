"""Title: What a typed model name may look like (Python half) -- community copies, plan 107, lane M1

Purpose: A community copy is named with a slash: someone/mistral:7b, or with a site in front,
hf.co/someone/model:Q4_K_M. The name box used to refuse every slash. The shape rule that lets such a name through
(and still refuses anything that is not a model name) is written once as data, tests/contracts/pull-tag-shape.json:
the patterns, the two sites bonsAI downloads community copies from, the words shown for each refusal, and one hostile
list. This half checks the back end against it; the screen's half is
src/features/models/pull-box/pullTagShapeContract.test.ts.
Used for: ollama_catalog_service.py (pull_tag_problem, partition_pull_tags_by_registry) and the pull refusal in
ollama_local_setup_rpc.py.
Solves: A rule kept in two languages by hand drifts: a name the screen accepts and the back end refuses, or the other
way round, and above all a name that gets past the back end's check and reaches `ollama pull`.
Does not: Touch the network. Every call that would reach it is replaced with one that fails the test if it runs.
"""

from __future__ import annotations

import json
import re
import unittest
import urllib.error
from pathlib import Path
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

import main  # noqa: E402,F401
from backend.ollama import ollama_catalog_service as catalog  # noqa: E402
from backend.ollama import ollama_local_setup_rpc as setup_rpc  # noqa: E402

CONTRACT = json.loads((Path(__file__).resolve().parent / "contracts" / "pull-tag-shape.json").read_text(encoding="utf-8"))
ON = {"ollama_local_on_deck": True, "capabilities": {"microphone_access": True, "internet_downloads": True}}


def _must_not_run(*_a, **_k):
    raise AssertionError("asked a site it should not have asked")


class TheRuleMatchesTheContract(unittest.TestCase):
    def test_the_patterns_the_sites_and_the_words_are_the_ones_in_the_contract(self):
        self.assertEqual(catalog.OLLAMA_TAG_RE.pattern, CONTRACT["patterns"]["bare"])
        self.assertEqual(catalog.COPY_PART_RE.pattern, CONTRACT["patterns"]["part"])
        self.assertEqual(catalog.COPY_TAG_RE.pattern, CONTRACT["patterns"]["tag"])
        self.assertEqual(catalog.COPY_HOST_RE.pattern, CONTRACT["patterns"]["host"])
        self.assertEqual(catalog.MAX_PULL_TAG_LENGTH, CONTRACT["max_length"])
        self.assertEqual(list(catalog.ALLOWED_PULL_HOSTS), CONTRACT["allowed_hosts"])
        self.assertEqual(catalog.PULL_TAG_PROBLEM_TEXT, CONTRACT["messages"])

    def test_every_case_gets_the_same_answer(self):
        for case in CONTRACT["cases"]:
            self.assertEqual(catalog.pull_tag_problem(case["name"]), case["reason"], repr(case["name"]))
            self.assertEqual(catalog.is_valid_ollama_pull_tag(case["name"]), case["reason"] == "", repr(case["name"]))
            if case["reason"] == "":
                self.assertEqual(catalog.pull_tag_host(case["name"]), case["host"], repr(case["name"]))

    def test_a_name_that_is_not_text_is_refused(self):
        for value in (None, 5, ["a/b"], {"a": "b"}):
            self.assertFalse(catalog.is_valid_ollama_pull_tag(value))

    def test_a_name_that_passes_can_never_be_read_as_an_option_a_path_or_a_command(self):
        # What `ollama pull <name>` receives is exactly a name this rule passed: it has no space or shell character,
        # does not start with a dash, has no "..", no "://", no "@", no "?", no "#".
        for case in CONTRACT["cases"]:
            if case["reason"] != "":
                continue
            name = case["name"].strip()
            self.assertRegex(name, r"^[A-Za-z0-9][A-Za-z0-9._:/-]*$", name)
            for bad in ("..", "://", "@", "?", "#", " ", ";", "|", "&", "$", "`", "\\", "%"):
                self.assertNotIn(bad, name)

    def test_the_site_list_is_short_and_has_no_port(self):
        self.assertEqual(set(catalog.ALLOWED_PULL_HOSTS), {"hf.co", "huggingface.co"})
        for host in catalog.ALLOWED_PULL_HOSTS:
            self.assertNotIn(":", host)
        self.assertNotIn(catalog.REGISTRY_HOST, catalog.ALLOWED_PULL_HOSTS)


class NormalizeKeepsCommunityCopies(unittest.TestCase):
    def test_a_copy_survives_and_a_hostile_name_does_not(self):
        out = catalog.normalize_ollama_pull_tags([
            "llama3.2:3b", "someone/mistral:7b", "hf.co/someone/model:Q4_K_M", "someone/mistral:7b",
            "evil.example/a/b", "http://hf.co/a/b", "a/../b", "foo; rm -rf /", "hf.co:443/a/b",
        ])
        self.assertEqual(out, ["llama3.2:3b", "someone/mistral:7b", "hf.co/someone/model:Q4_K_M"])


class _FakeResponse:
    def __init__(self, body: bytes, url: str):
        self._body, self.url = body, url

    def read(self, _n: int = -1) -> bytes:
        return self._body

    def __enter__(self):
        return self

    def __exit__(self, *_exc):
        return False


class TheOnlySiteAskedIsOllamasOwn(unittest.TestCase):
    def test_an_owner_and_model_is_looked_up_in_that_owners_repository_on_ollamas_site(self):
        seen = []

        def fake(req, timeout=None):
            seen.append(req.full_url)
            return _FakeResponse(json.dumps({"layers": [{"size": 7}]}).encode("utf-8"), req.full_url)

        with mock.patch.object(catalog, "urlopen_with_ca_fallback", fake):
            out = catalog.fetch_catalog_metadata(["someone/mistral:7b", "qwen3:4b"])
        self.assertEqual(seen, [
            "https://registry.ollama.ai/v2/someone/mistral/manifests/7b",
            "https://registry.ollama.ai/v2/library/qwen3/manifests/4b",
        ])
        self.assertEqual(out["tags"]["someone/mistral:7b"], {"size_bytes": 7, "exists": True})

    def test_a_name_with_hf_co_or_huggingface_co_in_front_is_not_looked_up_from_here(self):
        with mock.patch.object(catalog, "urlopen_with_ca_fallback", _must_not_run):
            out = catalog.fetch_catalog_metadata(["hf.co/someone/model:Q4_K_M", "huggingface.co/a/b"])
            ok, bad = catalog.partition_pull_tags_by_registry(["hf.co/someone/model:Q4_K_M", "huggingface.co/a/b"])
        self.assertEqual(out["source"], "offline")
        self.assertEqual((ok, bad), (["hf.co/someone/model:Q4_K_M", "huggingface.co/a/b"], []))

    def test_beside_a_name_ollama_does_not_know_a_hosted_name_still_goes_through(self):
        def fake(req, timeout=None):
            raise urllib.error.HTTPError(req.full_url, 404, "Not Found", {}, None)

        with mock.patch.object(catalog, "urlopen_with_ca_fallback", fake):
            ok, bad = catalog.partition_pull_tags_by_registry(["hf.co/someone/model", "zzz-made-up", "qwen3:4b"])
        self.assertEqual(ok, ["hf.co/someone/model"])
        self.assertEqual(bad, ["zzz-made-up", "qwen3:4b"])


class ThePullRequest(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings(ON)

    async def _pull(self, tags):
        started = []

        async def fake_setup(**kwargs) -> None:
            started.append(kwargs.get("profile"))

        with mock.patch.object(catalog, "urlopen_with_ca_fallback", _must_not_run), \
                mock.patch.object(setup_rpc, "run_local_setup", side_effect=fake_setup):
            out = await self.plugin.pull_ollama_models(tags)
            task = self.plugin._local_ollama_setup_task
            if task is not None:
                await task
        return out, started

    async def test_a_copy_from_hf_co_is_accepted_and_ollama_alone_is_asked(self):
        out, started = await self._pull(["hf.co/someone/model:Q4_K_M"])
        self.assertTrue(out["accepted"], out)
        self.assertEqual(out["pull_tags"], ["hf.co/someone/model:Q4_K_M"])
        self.assertEqual(started, ["custom"])

    async def test_a_site_that_is_not_on_the_list_is_refused_with_the_words_and_nothing_starts(self):
        for name in ("evil.example/someone/model", "hf.co:443/a/b", "user@hf.co/a/b"):
            out, started = await self._pull([name])
            self.assertFalse(out["accepted"], name)
            self.assertEqual(out["reason"], CONTRACT["messages"]["host"], name)
            self.assertEqual(started, [], name)

    async def test_a_web_address_and_a_name_with_dots_are_refused_with_their_own_words(self):
        for name, key in (("https://hf.co/a/b", "address"), ("a/../b", "dots"), ("a b/c", "characters")):
            out, started = await self._pull([name])
            self.assertFalse(out["accepted"], name)
            self.assertEqual(out["reason"], CONTRACT["messages"][key], name)
            self.assertEqual(started, [], name)

    async def test_an_empty_request_keeps_its_old_words(self):
        out, _ = await self._pull([])
        self.assertEqual(out["reason"], "No valid model tags to pull.")


class TheSitesTheNoticeNames(unittest.TestCase):
    def test_every_site_a_name_may_point_at_is_a_site_the_download_notice_names(self):
        src = (Path(__file__).resolve().parent.parent / "src" / "features" / "downloads" / "downloadSites.ts").read_text(encoding="utf-8")
        named = set(re.findall(r'_SITE = "https://([^"]+)"', src))
        for host in catalog.ALLOWED_PULL_HOSTS:
            self.assertIn(host, named)


if __name__ == "__main__":
    unittest.main()
