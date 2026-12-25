"""Title: A note's warning is worded as a warning

Purpose: "Slip past him and the horde comes back" reads as advice to the small AI, which then told players to do
the very thing the note warns against. These notes say "do not" or "if you" instead.
Used for: the note sources under data/kb, which the library is built from.
Does not: Build or search a library.
"""

import json
import unittest
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data" / "kb"


def _cards(path: Path):
    def walk(node):
        if isinstance(node, dict):
            if isinstance(node.get("card"), str):
                yield node.get("name"), node["card"]
            node = list(node.values())
        if isinstance(node, list):
            for child in node:
                yield from walk(child)

    return dict(walk(json.loads(path.read_text(encoding="utf-8"))))


class NoteWarningsTests(unittest.TestCase):
    def test_each_warning_says_do_not(self):
        for file, name, warning, order in (
            ("strategy_seed.json", "Tank", "Do not try to slip past him", "but slip past him and"),
            ("strategy_seed.json", "Antlions", "if you step off them", "step off and they"),
            (
                "strategy_seed.json",
                "King Bob-omb and the Whomp King",
                "Do not throw him off the mountain",
                ". Throw him off the mountain",
            ),
            ("strategy_seed.json", "The Witch", "If you keep coming, she", "Keep coming and she"),
            ("strategy_seed.json", "The Witch", "do not light a wandering witch", "light a wandering witch while she is still calm and"),
            ("strategy_seed.json", "Dreadnought Twins", "Do not let their health bars drift apart", "Let their health bars drift apart and"),
            ("notes/grand-theft-auto-iv.json", "Yardies", "Do not attack them before", "Tips: Attack them before"),
        ):
            with self.subTest(note=name):
                card = _cards(DATA / file)[name]
                self.assertIn(warning, card)
                self.assertNotIn(order, card.replace(warning, ""))


if __name__ == "__main__":
    unittest.main()
