"""The release robot publishes nothing on its own: everything but a tag makes a draft.

These tests run the decision script out of build-plugin-zip.yml itself, with a pretend git and a
pretend GitHub behind it, once for every way the workflow can be started.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
WORKFLOW = ROOT / ".github" / "workflows" / "build-plugin-zip.yml"

# Stand-ins for the only two outside programs the script asks. FAKE_TAGS is the tags the
# repository has; FAKE_PUBLIC is empty with no public release for the tag, else how many zips
# that release holds.
PRETEND = """\
git() {
  for wanted in $FAKE_TAGS; do
    for word in "$@"; do
      [[ "$word" == "refs/tags/$wanted" ]] && return 0
    done
  done
  return 1
}
gh() {
  if [[ -n "$FAKE_PUBLIC" ]]; then echo "$FAKE_PUBLIC"; fi
}
"""


def _find_bash() -> str | None:
    if os.name != "nt":
        return shutil.which("bash")
    # Windows' own "bash" on the path is the Linux subsystem. Take the one that came with git.
    git = shutil.which("git")
    if not git:
        return None
    for parent in Path(git).resolve().parents:
        candidate = parent / "bin" / "bash.exe"
        if candidate.is_file():
            return str(candidate)
    return None


BASH = _find_bash()


def _workflow_text() -> str:
    return WORKFLOW.read_text(encoding="utf-8")


def _steps() -> list[dict]:
    return yaml.safe_load(_workflow_text())["jobs"]["build"]["steps"]


def _step(name: str) -> dict:
    found = [s for s in _steps() if s.get("name") == name]
    assert len(found) == 1, f"one step called {name!r}"
    return found[0]


@unittest.skipIf(BASH is None, "no bash to run the workflow's script with")
class WhatEachWayOfStartingDoesTests(unittest.TestCase):
    def run_decision(
        self,
        event: str,
        ref: str,
        *,
        asked_ref: str = "",
        asked_publish: str = "",
        tags: str = "",
        public: str = "",
    ) -> dict[str, str]:
        script = _step("Decide GitHub Release publish")["run"]
        self.assertNotIn("${{", script, "hand values in through env, so this test can run the script")
        env = dict(os.environ)
        env.update(
            EVENT=event,
            REF=ref,
            ASKED_REF=asked_ref,
            ASKED_PUBLISH=asked_publish,
            VERSION_TAG="v0.7.0",
            FAKE_TAGS=tags,
            FAKE_PUBLIC=public,
            GITHUB_REPOSITORY="someone/plugin",
            GITHUB_OUTPUT="outputs.txt",
        )
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "step.sh").write_text(PRETEND + script, encoding="utf-8", newline="\n")
            done = subprocess.run(
                [BASH, "--noprofile", "--norc", "-eo", "pipefail", "step.sh"],
                cwd=folder,
                env=env,
                capture_output=True,
                text=True,
                timeout=60,
            )
            self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
            lines = Path(folder, "outputs.txt").read_text(encoding="utf-8").splitlines()
        return dict(line.split("=", 1) for line in lines)

    def assertDraft(self, outputs: dict[str, str], tag: str = "v0.7.0") -> None:
        self.assertEqual((outputs["publish"], outputs["draft"], outputs["release_tag"]), ("true", "true", tag))

    def assertPublic(self, outputs: dict[str, str]) -> None:
        self.assertEqual((outputs["publish"], outputs["draft"], outputs["release_tag"]), ("true", "false", "v0.7.0"))

    def assertNothing(self, outputs: dict[str, str]) -> None:
        self.assertEqual(outputs["publish"], "false")

    def test_a_new_version_on_main_makes_a_draft(self) -> None:
        self.assertDraft(self.run_decision("push", "refs/heads/main", tags="v0.6.0"))

    def test_main_with_an_old_version_does_nothing(self) -> None:
        self.assertNothing(self.run_decision("push", "refs/heads/main", tags="v0.7.0", public="1"))
        self.assertNothing(self.run_decision("push", "refs/heads/main", tags="v0.7.0"))

    def test_a_tag_pushed_by_a_person_publishes(self) -> None:
        self.assertPublic(self.run_decision("push", "refs/tags/v0.7.0", tags="v0.7.0"))

    def test_the_tag_that_publish_made_changes_nothing_on_the_public_page(self) -> None:
        self.assertNothing(self.run_decision("push", "refs/tags/v0.7.0", tags="v0.7.0", public="1"))

    def test_a_tag_on_a_public_release_without_a_zip_adds_one(self) -> None:
        self.assertPublic(self.run_decision("push", "refs/tags/v0.7.0", tags="v0.7.0", public="0"))

    def test_by_hand_without_the_tick_does_nothing(self) -> None:
        for ref in ("refs/heads/main", "refs/heads/experimental", "refs/tags/v0.7.0"):
            self.assertNothing(self.run_decision("workflow_dispatch", ref, asked_publish="false"))

    def test_by_hand_with_the_tick_makes_a_draft(self) -> None:
        for ref in ("refs/heads/main", "refs/heads/experimental", "refs/tags/v0.7.0"):
            self.assertDraft(self.run_decision("workflow_dispatch", ref, asked_publish="true"))

    def test_by_hand_naming_a_branch_still_uses_the_version_as_the_tag(self) -> None:
        for asked in ("main", "experimental", "0123abc"):
            self.assertDraft(
                self.run_decision("workflow_dispatch", "refs/heads/main", asked_ref=asked, asked_publish="true")
            )

    def test_by_hand_naming_an_existing_tag_drafts_for_that_tag(self) -> None:
        for asked in ("v0.2.1", "refs/tags/v0.2.1"):
            outputs = self.run_decision(
                "workflow_dispatch", "refs/heads/main", asked_ref=asked, asked_publish="true", tags="v0.2.1"
            )
            self.assertDraft(outputs, "v0.2.1")

    def test_by_hand_leaves_a_public_release_alone(self) -> None:
        for public in ("1", "0"):
            self.assertNothing(
                self.run_decision("workflow_dispatch", "refs/heads/main", asked_publish="true", public=public)
            )


class TheReleaseStepTests(unittest.TestCase):
    def test_it_is_a_draft_unless_the_script_said_otherwise(self) -> None:
        with_ = _step("Publish GitHub Release")["with"]
        self.assertEqual(with_["draft"], "${{ steps.publish_release.outputs.draft != 'false' }}")
        self.assertEqual(with_["tag_name"], "${{ steps.publish_release.outputs.release_tag }}")

    def test_publish_will_put_the_tag_on_the_commit_that_was_built(self) -> None:
        sha = "${{ steps.release_meta.outputs.sha }}"
        self.assertEqual(_step("Publish GitHub Release")["with"]["target_commitish"], sha)
        self.assertIn("git rev-parse HEAD", _step("Resolve plugin version and release tag")["run"])
        # A second run reuses the draft of the first, and the action leaves its commit as it was.
        again = _step("Point an older draft at this build")
        self.assertEqual(again["env"]["SHA"], sha)
        self.assertIn("target_commitish=$SHA", again["run"])
        self.assertNotIn("draft=", again["run"])
        self.assertIn("steps.publish_release.outputs.draft != 'false'", again["if"])

    def test_nothing_else_in_the_file_makes_a_release(self) -> None:
        makers = [s for s in _steps() if "action-gh-release" in str(s.get("uses", ""))]
        self.assertEqual(len(makers), 1)
        for step in _steps():
            self.assertNotRegex(str(step.get("run", "")), r"gh release|-X POST", step.get("name"))

    def test_our_packages_are_gone_before_deckys_own_build(self) -> None:
        """With them there its pnpm asks whether to clear them, nobody answers, and there is no zip (run of 2026-12-25)."""
        names = [step.get("name") for step in _steps()]
        clear, build = (names.index(n) for n in ("Clear our packages before Decky's own build", "Build plugin zip"))
        self.assertEqual(clear + 1, build)
        self.assertIn("rm -rf node_modules", _steps()[clear]["run"])

    def test_the_header_says_both_things(self) -> None:
        header = _workflow_text().split("\nname:", 1)[0]
        self.assertIn("Everything but a tag makes a DRAFT", header)
        self.assertIn("does nothing when the public release has its zip", header)


if __name__ == "__main__":
    unittest.main()
