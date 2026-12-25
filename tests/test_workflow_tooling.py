"""The three GitHub workflows and both packages use one package manager and one Node.

One place states the pnpm version: "packageManager" in the root package.json. A workflow that
also names a version makes the pnpm setup step refuse to run, and a second Node version means
GitHub builds with something the maintainer never ran.
"""

from __future__ import annotations

import json
import unittest
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
WORKFLOWS = ("tests.yml", "build-plugin-zip.yml", "validate-mcp.yml")
NODE = "24"


def _steps(name: str) -> list[dict]:
    doc = yaml.safe_load((ROOT / ".github" / "workflows" / name).read_text(encoding="utf-8"))
    return [step for job in doc["jobs"].values() for step in job["steps"]]


def _using(name: str, action: str) -> list[dict]:
    return [s for s in _steps(name) if str(s.get("uses", "")).startswith(action + "@")]


class OnePackageManagerAndNodeTests(unittest.TestCase):
    def test_package_json_states_the_pnpm_version(self) -> None:
        package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
        self.assertEqual(package.get("packageManager"), "pnpm@11.23.0")

    def test_every_workflow_takes_pnpm_from_package_json(self) -> None:
        versions = set()
        for name in WORKFLOWS:
            steps = _using(name, "pnpm/action-setup")
            self.assertEqual(len(steps), 1, f"{name}: one pnpm setup step")
            self.assertNotIn("version", steps[0].get("with") or {}, f"{name}: names its own pnpm version")
            versions.add(steps[0]["uses"])
        self.assertEqual(len(versions), 1, f"workflows set pnpm up in different ways: {sorted(versions)}")

    def test_every_workflow_uses_the_same_node(self) -> None:
        for name in WORKFLOWS:
            steps = _using(name, "actions/setup-node")
            self.assertEqual(len(steps), 1, f"{name}: one Node setup step")
            self.assertEqual(str(steps[0]["with"]["node-version"]), NODE, name)

    def test_the_tool_server_package_is_locked_with_pnpm_only(self) -> None:
        package_dir = ROOT / "packages" / "bonsai-mcp"
        self.assertTrue((package_dir / "pnpm-lock.yaml").is_file())
        self.assertFalse((package_dir / "package-lock.json").exists())
        for name in WORKFLOWS:
            for step in _steps(name):
                self.assertNotRegex(str(step.get("run", "")), r"(^|\s)npm (ci|install|run)\b", name)
        scripts = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["scripts"]
        for key in ("mcp:install", "mcp:build"):
            self.assertTrue(scripts[key].startswith("pnpm "), f"{key}: {scripts[key]}")


if __name__ == "__main__":
    unittest.main()
