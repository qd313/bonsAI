"""Title: The download notice names the same addresses the back end really uses

Purpose: The notice before each download (src/features/downloads/downloadSites.ts) names where
bonsAI will connect. Those addresses are copies of back-end constants; this fails if a back-end
download address stops starting with one of the sites the notice can name, so a notice cannot
quietly name the wrong place after the back end moves.
Used for: downloadSites.ts against local_ollama_setup_service.py, ollama_binary_install.py, ollama_catalog_service.py,
voice_engine_build_service.py, voice_model_download_service.py and knowledge_base_schema.py.
Does not: Touch the network.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.knowledge import knowledge_base_schema as kb  # noqa: E402
from backend.ollama import local_ollama_setup_service as setup  # noqa: E402
from backend.ollama import ollama_binary_install as binary  # noqa: E402
from backend.ollama import ollama_catalog_service as catalog  # noqa: E402
from backend.voice import voice_engine_build_service as voice_build  # noqa: E402
from backend.voice import voice_model_download_service as voice_models  # noqa: E402

SITES_TS = Path(__file__).resolve().parent.parent / "src" / "features" / "downloads" / "downloadSites.ts"
SIZES_TS = SITES_TS.with_name("downloadSizes.ts")


def _notice_sites() -> set[str]:
    return set(re.findall(r'_SITE = "(https://[^"]+)"', SITES_TS.read_text(encoding="utf-8")))


class DownloadSitesMatchBackend(unittest.TestCase):
    def test_every_backend_download_address_is_a_named_site(self) -> None:
        sites = _notice_sites()
        backend_urls = [
            setup.OLLAMA_OFFICIAL_INSTALL_SH,
            "https://ollama.com/download",  # what install.sh (the official installer) fetches
            binary.RELEASES_URL,  # where the program file and its check number come from (github.com)
            binary.RELEASE_FILES_SITE,  # the file site github.com redirects the program file to
            f"https://{catalog.REGISTRY_HOST}/",
            catalog.REGISTRY_FILE_SITE,  # the storage site the registry hands a model's files on to
            *(f"https://{host}/" for host in catalog.ALLOWED_PULL_HOSTS),  # a community copy typed with a site in front
            "https://" + voice_build.WHISPER_CPP_IMAGE,
            kb.DEFAULT_MANIFEST_HF_URL,
            kb.DEFAULT_MANIFEST_GITHUB_URL,
            *(spec["url"] for spec in voice_models.VOICE_STT_MODEL_SPECS.values()),
        ]
        for url in backend_urls:
            self.assertTrue(
                any(url == s or url.startswith(s + "/") for s in sites),
                f"{url} is not under any site the download notice names: {sorted(sites)}",
            )

    def test_the_ollama_file_and_its_check_number_still_come_from_where_the_code_says(self) -> None:
        src = Path(binary.__file__).read_text(encoding="utf-8")
        self.assertIn('RELEASES_URL = "https://github.com/ollama/ollama/releases"', src)

    def test_the_speech_model_sizes_the_screen_says_are_the_pinned_files_sizes(self) -> None:
        found = re.search(r"SPEECH_MODEL_BYTES[^=]*= \{([^}]*)\}", SIZES_TS.read_text(encoding="utf-8"))
        self.assertIsNotNone(found, "downloadSizes.ts no longer lists SPEECH_MODEL_BYTES")
        named = {name: int(num.replace("_", "")) for name, num in re.findall(r'"([^"]+)": ([\d_]+)', found.group(1))}
        self.assertEqual(named, {m: spec["bytes"] for m, spec in voice_models.VOICE_STT_MODEL_SPECS.items()})

    def test_the_storage_site_the_registry_hands_models_to_is_named_in_the_notice(self) -> None:
        self.assertEqual(catalog.REGISTRY_FILE_SITE, "https://cloudflarestorage.com")
        self.assertIn(catalog.REGISTRY_FILE_SITE, _notice_sites())

    def test_the_voice_builds_package_servers_are_named_in_the_notice(self) -> None:
        src = SITES_TS.read_text(encoding="utf-8")
        found = re.search(r"VOICE_BUILD_PACKAGE_SITES = \[([^\]]*)\] as const", src)
        self.assertIsNotNone(found, "downloadSites.ts no longer lists VOICE_BUILD_PACKAGE_SITES")
        named = tuple(re.findall(r'"([^"]+)"', found.group(1)))
        self.assertEqual(named, voice_build.VOICE_BUILD_PACKAGE_SERVERS)


if __name__ == "__main__":
    unittest.main()
