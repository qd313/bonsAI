"""No sentence the back end hands to the screen has a semicolon in it (plan 111, 15 December 2026).

The maintainer asked for full stops instead. This reads the text in ``main.py`` and ``py_modules/backend`` and fails,
naming the place, when a semicolon comes back. The screen's own text has the same check in
``src/features/plugin-shell/noSemicolonsShown.test.ts``.

Left out: comments and docstrings, anything handed to a log call, the files in ``NOT_SHOWN`` (words for the AI, where a
changed word changes answers, and programs), and the single pieces in ``PIECES_NOT_SHOWN``. A new file of words for the
AI goes into ``NOT_SHOWN``; a sentence a person reads gets a full stop, or a comma when its halves are short.
"""

import ast
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "py_modules" / "backend"

# Files (or whole folders, ending in "/") whose text no person reads on the screen, and why.
NOT_SHOWN = {
    "prompts/": "words for the AI",
    "spoilers/spoiler_tier_wording.py": "words for the AI",
    "spoilers/strategy_spoiler_policy.py": "words for the AI",
    "characters/ai_character_service.py": "words for the AI",
    "strategy/strategy_guide_parse.py": "the checklist's state, for the AI",
    "ask/proton_troubleshooting_logs.py": "the heading over the game's logs, for the AI",
    "knowledge/knowledge_base_cards.py": "the heading over the notes, for the AI",
    "knowledge/kb_mod_rule_block.py": "the mod rules as the AI is given them",
    "knowledge/knowledge_base_schema.py": "database commands",
    "voice/voice_engine_build_service.py": "a build script",
    "voice/voice_whisper_daemon.py": "web request headers",
}
# Single pieces in files that also hold shown sentences: how they start.
PIECES_NOT_SHOWN = {
    "answer/bonsai_stream_tags.py": ("; ",),  # where a question is cut
    "ask/ollama_window_fit.py": ("; Ollama does NOT trim",),  # log line
    "knowledge/kb_attached_notes.py": ("; ",),  # log lines
    "knowledge/kb_not_in_notes_notice.py": ("; ",),  # log line
    "ollama/local_ollama_setup_service.py": ("set -o pipefail; ",),  # shell command
    "ollama/ollama_binary_install.py": ("set -o pipefail; ",),  # shell command
    "ollama/ollama_keep_alive_rule.py": ("setting (already a minute or less; ",),  # log line
    "ollama/ollama_memory_guard.py": ("; ",),  # log line
}

_LOG_CALL = re.compile(r"(^|[._])log(ger)?\b|\.(debug|info|warning|error|exception)$")


def shown_semicolons(code: str) -> list[tuple[int, str]]:
    """The line and text of every piece of text with a semicolon, leaving out docstrings and log calls."""
    tree = ast.parse(code)
    skipped: set[int] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant):
            skipped.add(id(node.value))
        elif isinstance(node, ast.Call) and _LOG_CALL.search(ast.unparse(node.func)):
            skipped.update(id(inner) for inner in ast.walk(node))
    return [
        (node.lineno, node.value)
        for node in ast.walk(tree)
        if isinstance(node, ast.Constant)
        and isinstance(node.value, str)
        and id(node) not in skipped
        and re.search(r";(\s|$)", node.value)
    ]


class NoSemicolonsShown(unittest.TestCase):
    def test_no_back_end_sentence_has_a_semicolon(self):
        found = []
        for path in [ROOT / "main.py", *sorted(BACKEND.rglob("*.py"))]:
            name = path.relative_to(BACKEND).as_posix() if path.is_relative_to(BACKEND) else path.name
            if any(name == left or (left.endswith("/") and name.startswith(left)) for left in NOT_SHOWN):
                continue
            for line, text in shown_semicolons(path.read_text(encoding="utf-8-sig")):
                if not text.startswith(PIECES_NOT_SHOWN.get(name, ())):
                    found.append(f"{name}:{line}: {text[:120]!r}")
        self.assertEqual(found, [])

    def test_it_catches_one_and_leaves_logs_and_docstrings_alone(self):
        code = (
            '"""One; two."""\n'
            'logger.info("one; two")\n'
            'a = f"Updated to {v}; restart the Deck."\n'
            'b = "; ".join(x)\n'
            "c = 'No models yet; get one.'\n"
        )
        self.assertEqual(sorted(line for line, _ in shown_semicolons(code)), [3, 4, 5])

    def test_every_file_left_out_is_still_there(self):
        for name in [*NOT_SHOWN, *PIECES_NOT_SHOWN]:
            self.assertTrue((BACKEND / name).exists(), name)


if __name__ == "__main__":
    unittest.main()
