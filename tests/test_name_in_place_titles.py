"""Title: Which note titles are a name and a place

Purpose: Every boss or enemy title of the library with " in " is decided here, one by one, and what the decision does
to a question is pinned: the name alone counts as naming the note, the place alone never does.
Used for: backend/spoilers/name_in_place_titles.py and its two users.
Solves: A new title would silently keep the old behaviour. The first test fails until somebody decides it.
Does not: Run an answer (test_boss_titled_with_a_place.py).
"""

import json
import unittest
from pathlib import Path

from backend.chats.chat_slot_service import _normalize_kb_attached_note
from backend.prompts.ollama_prompts import extract_strategy_asked_entity
from backend.spoilers.name_in_place_titles import name_without_place
from backend.spoilers.strategy_spoiler_policy import name_appears_in_text, protected_spoiler_names

KB = Path(__file__).resolve().parents[1] / "data" / "kb"

NAME_AND_PLACE = {
    "Hornet in Greenpath": "Hornet",
    "Army Dillo in Donkey Kong 64": "Army Dillo",
    "Dogadon in Donkey Kong 64": "Dogadon",
    "Baby Bowser in Yoshi's Story": "Baby Bowser",
    "Wizpig in Diddy Kong Racing": "Wizpig",
}
# Kinds, groups and descriptions: covering their first words would cover half of every answer.
NOT_A_NAME = {
    "King K. Rool's final battle in Donkey Kong 64",
    "The Slug mini-boss in Yoshi's Story",
    "The four world boss races in Diddy Kong Racing",
    "The wave 20 bosses in Brotato",
    "Elite enemies at Danger 2 and up in Brotato",
    "Support enemies that buff and heal in Brotato",
    "Early regular enemies in Brotato",
    "The five kinds of boss fights in Palworld",
    "Towers and Faction Leaders in Palworld",
    "Alpha Pals as roaming world bosses in Palworld",
    "What makes an Alpha Pal tougher in Palworld",
    "Dragon Priests in Skyrim",
    "Dragons in Skyrim",
    "Draugr in Skyrim",
    "Falmer in Skyrim",
    "A hidden boss in Classic Mode",
}


def _library_notes() -> list[dict]:
    files = [KB / "strategy_seed.json", *(p for p in (KB / "notes").glob("*.json") if ".sources." not in p.name)]
    return [note for path in files for note in json.loads(path.read_text(encoding="utf-8"))["sections"]]


class EveryTitleIsDecided(unittest.TestCase):
    def test_every_boss_or_enemy_title_with_a_place_is_decided(self):
        titles = {n["name"] for n in _library_notes() if n["section_type"] in ("boss", "enemy") and " in " in n["name"]}

        self.assertEqual(titles, set(NAME_AND_PLACE) | NOT_A_NAME, "decide a new title in name_in_place_titles.py")
        for title in titles:
            self.assertEqual(name_without_place(title), NAME_AND_PLACE.get(title, ""), title)


class WhatNamesTheNote(unittest.TestCase):
    def _asked(self, question: str, *titles: str) -> str:
        return extract_strategy_asked_entity(question, known_entities=titles)

    def test_the_name_alone_counts_as_asked_for(self):
        for title, name in NAME_AND_PLACE.items():
            question = f"{name.lower()} keeps killing me"
            self.assertEqual(self._asked(question, title), name)
            self.assertTrue(name_appears_in_text(question, title))
            self.assertEqual(protected_spoiler_names(question, [title]), [])

    def test_the_place_alone_counts_for_no_title_of_the_library(self):
        for title in {n["name"] for n in _library_notes() if " in " in n["name"]}:
            if title.startswith("Starting out in "):
                continue
            place = title.split(" in ", 1)[1]
            for question in (f"where do I go in {place}?", f"what is there in {place}", place):
                self.assertEqual(self._asked(question, title), "", (question, title))

    def test_a_boss_of_a_place_is_not_a_name(self):
        for question in ("how do I beat the boss in Greenpath?", "how do I kill the enemies in Greenpath"):
            self.assertEqual(self._asked(question, "Hornet in Greenpath"), "", question)

    def test_the_whole_title_still_counts(self):
        self.assertEqual(self._asked("how do I beat Hornet in Greenpath?", "Hornet in Greenpath"), "Hornet in Greenpath")

    def test_the_note_is_covered_under_its_title_and_its_name(self):
        self.assertEqual(
            protected_spoiler_names("where do I go in Greenpath?", ["Hornet in Greenpath"]),
            ["Hornet in Greenpath", "Hornet"],
        )

    def test_a_saved_chat_keeps_the_name_the_screen_needs(self):
        note = {"name": "Hornet in Greenpath", "card": "She lunges.", "spoiler_protected": True}
        self.assertEqual(_normalize_kb_attached_note({**note, "spoiler_short_name": "Hornet"})["spoiler_short_name"], "Hornet")
        self.assertNotIn("spoiler_short_name", _normalize_kb_attached_note(note))

    def test_dragons_in_skyrim_covers_no_dragon(self):
        self.assertEqual(protected_spoiler_names("where do I sleep?", ["Dragons in Skyrim"]), ["Dragons in Skyrim"])
        self.assertFalse(name_appears_in_text("Dragons burn you.", "Dragons in Skyrim"))


if __name__ == "__main__":
    unittest.main()
