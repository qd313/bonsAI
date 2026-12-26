"""Title: A note's warning is worded as a warning

Purpose: "Slip past him and the horde comes back" reads as advice to the small AI, which then told players to do
the very thing the note warns against. These notes say "do not" or "if you" instead. No tip says to delete the
folder that holds every game's saves.
Used for: the note sources under data/kb, which the library is built from.
Does not: Build or search a library.
"""

import json
import re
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
            ("notes/left-4-dead-2.json", "Incendiary and explosive ammo", "Do not fire explosive rounds at point blank", "Fire explosive rounds at point blank and"),
            ("notes/fallout-4.json", "Assaultrons", "Do not destroy a limb and leave it alive", "Destroy a limb without killing it and"),
            ("notes/mario-party-7.json", "Dark Star chests", "Do not pay Koopa Kid", "pay Koopa Kid to open it and"),
            ("notes/brotato.json", "Slasher Egg and Slasher", "Do not leave it alone", "leave it alone for 5 seconds and"),
            ("strategy_seed.json", "Lung capacity and oysters", "Do not let the oxygen meter empty", "Let the oxygen meter empty and"),
            ("strategy_seed.json", "Reputation, disguises and hit squads", "Do not anger the NCR too", "anger the NCR too and"),
            ("strategy_seed.json", "Reputation, disguises and hit squads", "If you fall to Shunned", "Fall to Shunned with the Legion and"),
            ("strategy_seed.json", "Bounties", "If you leave it unpaid", "Leave it and"),
            ("notes/grand-theft-auto-v.json", "Sharks", "Do not swim to the end of the map", "Reach the end of the map, though, and"),
            ("notes/grand-theft-auto-v.json", "Stun Gun", "If you stun a pedestrian", "Stun a pedestrian and"),
            ("strategy_seed.json", "Dying, your Shade and lost Geo", "If you die again before reaching it", "Die again before reaching it and"),
            ("strategy_seed.json", "Going down and black and white", "If you go down a second time", "Go down a second time without healing and"),
            ("strategy_seed.json", "Getting into Fort Zancudo without a wanted level", "Do not drop low or hover", "Drop low or hover and"),
            ("notes/grand-theft-auto-iv.json", "Spanish Lords", "If you hit a car", "Hit a car with one of them inside and"),
            ("notes/mario-party-3.json", "Evil Woody", "If you stop on a Happening Space", "Stop on a Happening Space by Evil Woody and"),
            ("notes/super-mario-64.json", "Bob-omb (Bob-omb Battlefield)", "If it notices you", "Get noticed and"),
            ("notes/mario-party-6.json", "Bullet Bill Orb", "Do not use it close to the Star Space", "Use it close to the Star Space and"),
            ("strategy_seed.json", "Wanted levels and the search circle", "if you are spotted leaving", "get spotted leaving and"),
            ("strategy_seed.json", "Settlement defense and attacks", "if you skip it", "skip it and"),
        ):
            with self.subTest(note=name):
                card = _cards(DATA / file)[name]
                self.assertIn(warning, card)
                self.assertNotIn(order, card.replace(warning, ""))


class CompatdataTipTests(unittest.TestCase):
    """compatdata holds every game's saves. A tip may say to delete one game's folder in it, never the whole."""

    SAFE = "numbered folder in steamapps/compatdata, then delete only that numbered folder. Never delete compatdata itself."

    def test_the_two_tips_say_to_copy_then_delete_one_folder(self):
        tips = {t["pattern_id"]: t["card"] for t in json.loads((DATA / "compat_patterns.json").read_text(encoding="utf-8"))}
        for tip in (25, 31):
            with self.subTest(tip=tip):
                self.assertIn(self.SAFE, tips[tip])
                self.assertIn("opy", tips[tip].split(self.SAFE)[0])

    def test_nothing_in_the_library_sources_says_to_delete_compatdata(self):
        advice = re.compile(r"\b(?:delet|remov|wip|eras|clear|reset)\w*\b[^.;:]*\b(?:compatdata|prefix(?:es)?|pfx)\b", re.I)
        never = re.compile(r"\bnever\b[^.;:]*$", re.I)
        found = []
        for path in sorted(DATA.rglob("*.json")):
            if path.name.endswith(".sources.json"):
                continue
            for text in _strings(json.loads(path.read_text(encoding="utf-8"))):
                for hit in advice.finditer(text):
                    if not never.search(text[: hit.start()]):
                        found.append(f"{path.name}: {hit.group(0)}")
        self.assertEqual(found, [])


def _strings(node):
    if isinstance(node, str):
        yield node
        return
    for child in node.values() if isinstance(node, dict) else node if isinstance(node, list) else ():
        yield from _strings(child)


if __name__ == "__main__":
    unittest.main()
