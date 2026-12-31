"""Title: Which note titles hold names, and whose

Purpose: Every boss or enemy title of the library that is more than one bare name (a bracket, a comma, "and", a
colon, a place) is decided here, one by one: its names, or none. What a decision does to a question is pinned: a
name counts as naming the note, the bracket or the place never does.
Used for: backend/spoilers/name_in_place_titles.py and its users.
Solves: A new title would silently keep the old behaviour. The first test fails until somebody decides it.
Does not: Run an answer (test_boss_titled_with_a_place.py, test_bosses_inside_titles.py).
"""

import json
import re
import unittest
from pathlib import Path

from backend.chats.chat_slot_service import _normalize_kb_attached_note, _normalize_kb_attached_notes
from backend.knowledge.kb_achievement_notes import with_left_out_names
from backend.knowledge.kb_attached_notes import mark_spoiler_protected_notes
from backend.prompts.ollama_prompts import extract_strategy_asked_entity
from backend.spoilers.button_names import words_without_protected_names
from backend.spoilers.name_in_place_titles import name_groups
from backend.spoilers.strategy_spoiler_policy import (
    name_appears_in_text,
    protected_spoiler_names,
)

KB = Path(__file__).resolve().parents[1] / "data" / "kb"
MORE_THAN_A_NAME = re.compile(r"[(),:&/]|\b(?:and|or|in|on|at|final)\b|'s ", re.IGNORECASE)

# Title: its groups of names. Within a group, one boss as people type him; separate groups, separate bosses.
NAMED = {
    "Hornet in Greenpath": ["Hornet"],
    "Army Dillo in Donkey Kong 64": ["Army Dillo"],
    "Dogadon in Donkey Kong 64": ["Dogadon"],
    "Baby Bowser in Yoshi's Story": ["Baby Bowser"],
    "Wizpig in Diddy Kong Racing": ["Wizpig"],
    "King K. Rool's final battle in Donkey Kong 64": ["King K. Rool/King K.Rool/King K Rool/King Krool/K. Rool/K.Rool/K Rool/Krool"],
    "The Waterwraith and the Submerged Castle": ["Waterwraith"],
    "Hunter-Chopper (helicopter)": ["Hunter-Chopper/Hunter Chopper/HunterChopper"],
    "Bluey (Snowflake Mountain's boss race)": ["Bluey"],
    "Bubbler (Sherbet Island's boss race)": ["Bubbler"],
    "Smokey (Dragon Forest's boss race)": ["Smokey"],
    "Taj's three vehicle races (Car, Hovercraft, Plane)": ["Taj"],
    "T.T.'s ghosts (Time Trial)": ["T.T./T. T./TT"],
    "Bellanoir (Raid Boss)": ["Bellanoir"],
    "Magnus von Grapple (Chapter 2 boss)": ["Magnus von Grapple"],
    "Doopliss (Chapter 4 boss)": ["Doopliss"],
    "Cortez (Chapter 5 boss)": ["Cortez"],
    "Lord Crump (third fight)": ["Lord Crump/Crump"],
    "Smorg (Chapter 6 boss)": ["Smorg"],
    "Magnus von Grapple 2.0 (Chapter 7 boss)": ["Magnus von Grapple 2.0", "Magnus von Grapple"],
    "Gloomtail (Palace of Shadow boss)": ["Gloomtail"],
    "Grodus (Palace of Shadow boss)": ["Grodus"],
    "Bonetail (Pit of 100 Trials boss)": ["Bonetail"],
    "Theseus and Asterius": ["Theseus", "Asterius"],
    "Zoe and Grizzbolt (Tower boss)": ["Grizzbolt", "Zoe"],
    "Lily and Lyleen (Tower boss)": ["Lyleen", "Lily"],
    "Axel and Orserk (Tower boss)": ["Orserk", "Axel"],
    "Marcus and Faleris (Tower boss)": ["Faleris", "Marcus"],
    "Victor and Shadowbeak (Tower boss)": ["Shadowbeak", "Victor"],
    "King Bob-omb and the Whomp King": ["King Bob-omb/King Bob omb/King Bobomb", "Whomp King"],
    "Eyerok, the Big Bully and the Wiggler": ["Eyerok", "Big Bully", "Wiggler"],
    "Rawk Hawk, Magnus von Grapple and Cortez": ["Rawk Hawk", "Magnus von Grapple", "Cortez"],
    "Empress Bulblax and the Snagrets": ["Empress Bulblax", "Burrowing Snagret/Snagrets/Snagret"],
    "Beady Long Legs, Man-at-Legs and Raging Long Legs": ["Raging Long Legs", "Beady Long Legs", "Man-at-Legs/Man at Legs"],
    "Bowser: the three fights": ["Bowser"],
    "Game Guy and the Game Guy Space": ["Game Guy"],
    "Margit, the Fell Omen": ["Margit"],
    "Rennala, Queen of the Full Moon": ["Rennala"],
    "Divine Beast Dancing Lion (Shadow of the Erdtree)": ["Divine Beast Dancing Lion/Dancing Lion"],
    "Ceremonial Beast (Act 1 boss)": ["Ceremonial Beast"],
    "The Kin (Act 1 boss)": ["The Kin"],
    "Vantom (Act 1 boss)": ["Vantom"],
    "Waterfall Giant (Act 1 boss)": ["Waterfall Giant"],
    "Soul Fysh (Act 1 boss)": ["Soul Fysh"],
    "Lagavulin Matriarch (Act 1 boss)": ["Lagavulin Matriarch/Lagavulin"],
    "Bygone Effigy and Byrdonis (Overgrowth Elites)": ["Bygone Effigy", "Byrdonis"],
    "Phrog Parasite (Act 1 Elite)": ["Phrog Parasite"],
    "Skulking Colony (Act 1 Elite)": ["Skulking Colony"],
    "Phantasmal Gardener (Act 1 Elite)": ["Phantasmal Gardener"],
    "Terror Eel (Act 1 Elite)": ["Terror Eel"],
    "Royal Griffin (White Orchard)": ["Royal Griffin"],
    "Noonwraith (Devil by the Well)": ["Noonwraith"],
    "Leshen (forest monster)": ["Leshen"],
    "Fiend (third eye monster)": ["Fiend"],
    "Nesufritto and Hag": ["Nesufritto", "Hag"],
}
# Kinds of enemy, groups, descriptions, places and boards, and words so common in that game that covering them
# would shut half of every answer (Bowser in Mario Party, "tricky", traffic, police).
NOT_A_NAME = {
    "Final Confrontation",
    "ReDead and Gibdo",
    "Deathclaws and Quarry Junction",
    "Fox and Falco",
    "Marth, Sheik, Jigglypuff and Peach",
    "The final battle: hands, patterns and the charge tell",
    "Eternal Star and the Baby Bowsers",
    "Bowser Land and the final showdown",
    "Clockwork Castle, the final board",
    "Bowser's Enchanted Inferno!, the final board",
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
    "Slasher Egg and Slasher",
    "Enemies with Kerenzikov or a Sandevistan",
    "Robots, mechs and drones",
    "Tricky (Dino Domain's boss race)",
    "Demon and spectre",
    "Super mutants and nightkin",
    "Leone Family (the Mafia)",
    "Military (the Army)",
    "Wanted level one star (police)",
    "Wanted level two stars (police shotguns)",
    "Wanted level three stars (NOOSE, Police Maverick)",
    "Wanted level four stars (FIB, NOOSE Tactical Response Unit)",
    "Wanted level five and six stars (Annihilators, snipers)",
    "Police: LSPD, sheriff and Highway Patrol",
    "Police at one and two stars",
    "Police at three stars",
    "NOOSE TRU at four and five stars",
    "Soldiers and Rhino tanks at Fort Zancudo",
    "Wanted level one and two stars (police)",
    "Wanted level three and four stars (SWAT, Police Maverick)",
    "Wanted level five stars (FBI)",
    "Wanted level six stars (army)",
    "Enemy Hydra jets (wanted level)",
    "Train (Kalimari Desert)",
    "Giant Egg (Yoshi Valley)",
    "Chomp (Rainbow Road)",
    "Traffic (Toad's Turnpike)",
    "Baby Bowser on the boards",
    "Bowser and the Bowser Space",
    "Deep Bloober Sea's torpedo and anglerfish traps",
    "Waluigi's Island's dynamite and rigged path",
    "Chain Chomp (duel partner)",
    "Thwomp (duel partner)",
    "Chain Chomps on Pyramid Park",
    "Bowser Space (Bowser's roulette)",
    "Whomp (DK's Jungle Adventure)",
    "Thwomps (Yoshi's Tropical Island)",
    "Piranha Plant (Peach's Birthday Cake)",
    "Rolling boulder (DK's Jungle Adventure)",
    "Pisudon (Luigi's Engine Room)",
    "Summoning a Raid Boss (Summoning Altar and slabs)",
    "Wollywog (white)",
    "Dwarven spiders and Dwarven spheres",
    "Flame, frost and storm atronachs",
    "Chain Chomp (Bob-omb Battlefield)",
    "Boo (courtyard and Big Boo's Haunt)",
    "Big Boo (Big Boo's Haunt)",  # the course is named after him
    "Piranha Plant (Whomp's Fortress)",
    "Bob-omb (Bob-omb Battlefield)",
    "Chuckya (Wet-Dry World, Tall, Tall Mountain and others)",
    "Whomp (Whomp's Fortress)",
    "Mr. I (Big Boo's Haunt, Lethal Lava Land, Hazy Maze Cave)",
    "Tox Box (Shifting Sand Land)",
    "Classic Mode's final boss",
    "A hidden boss in Classic Mode",
    "Brinstar's rising acid",
    "F-Zero racers on Mute City",
    "Pokémon Stadium's changing terrain",
    "The 1P Game's final boss",
    "Hyrule Castle's tornadoes (stage hazard)",
    "Planet Zebes's rising acid (stage hazard)",
    "Sector Z's Arwings (stage hazard)",
    "Black Shy Guy (Yoshi's Story)",
    "Night's Cavalry",
    "Mummies, Serpents and Armored Bugs",
    "Moray Eel and Stingray",
    "Rock Crabs and Lava Crabs",
    "Swordsman and Archer cultists",
    "Shades and Medusa heads in the Library",
    "Bat swarms and Flower Walls",
    "Rotfiends (exploding monsters)",
    "Police at high wanted levels",
    "Charging sharks: reef, sawshark and hammerhead",
    "Scamps and shielded Scamps",
    "Alligators and snakes",
    "Tiger Shark and Thresher Shark",
    "Dairy Plant traps, walls and rushes",
    "Jagras and Girros",
}


def _groups(title: str) -> list[str]:
    return ["/".join(group) for group in name_groups(title)]


def _library_notes() -> list[dict]:
    files = [KB / "strategy_seed.json", *(p for p in (KB / "notes").glob("*.json") if ".sources." not in p.name)]
    return [note for path in files for note in json.loads(path.read_text(encoding="utf-8"))["sections"]]


def _boss_titles() -> set[str]:
    return {n["name"] for n in _library_notes() if n["section_type"] in ("boss", "enemy")}


class EveryTitleIsDecided(unittest.TestCase):
    def test_every_boss_or_enemy_title_that_is_more_than_a_name_is_decided(self):
        titles = {title for title in _boss_titles() if MORE_THAN_A_NAME.search(title)}

        self.assertEqual(titles, set(NAMED) | NOT_A_NAME, "decide a new title in name_in_place_titles.py")
        for title in titles:
            self.assertEqual(_groups(title), NAMED.get(title, []), title)

    def test_a_longer_name_stands_before_a_shorter_one_inside_it(self):
        for title in NAMED:
            names = [name for group in name_groups(title) for name in group]
            for at, name in enumerate(names):
                self.assertFalse([later for later in names[at + 1 :] if name.lower() in later.lower()], title)


class WhatNamesTheNote(unittest.TestCase):
    def _asked(self, question: str, *titles: str) -> str:
        return extract_strategy_asked_entity(question, known_entities=titles)

    def test_every_way_of_typing_the_name_counts_and_the_bracket_is_never_needed(self):
        for title, groups in NAMED.items():
            if len(groups) == 1:
                for name in groups[0].split("/"):
                    question = f"{name.lower()} keeps killing me"
                    self.assertEqual(protected_spoiler_names(question, [title]), [], (question, title))
                    self.assertTrue(name_appears_in_text(question, title))

    def test_an_unnamed_boss_is_protected_under_every_name(self):
        for title, groups in NAMED.items():
            names = [name for group in groups for name in group.split("/")]
            self.assertEqual(protected_spoiler_names("how do I win?", [title]), [title, *names], title)

    def test_naming_one_of_several_bosses_opens_that_one_only(self):
        title = "Rawk Hawk, Magnus von Grapple and Cortez"

        self.assertEqual(
            protected_spoiler_names("how do I beat Cortez?", [title]), [title, "Rawk Hawk", "Magnus von Grapple"]
        )
        self.assertFalse(name_appears_in_text("how do I beat Cortez?", title))
        every = "Rawk Hawk, then Magnus von Grapple, then Cortez"
        self.assertEqual(protected_spoiler_names(every, [title]), [])

    def test_of_two_who_fight_together_only_the_typed_one_opens(self):
        self.assertEqual(
            protected_spoiler_names("How do I beat Theseus?", ["Theseus and Asterius"]), ["Theseus and Asterius", "Asterius"]
        )
        self.assertEqual(protected_spoiler_names("How do I beat Theseus and Asterius?", ["Theseus and Asterius"]), [])

    def test_a_boss_is_named_however_people_type_him(self):
        for question, title in (
            ("How do I beat the hunter chopper?", "Hunter-Chopper (helicopter)"),
            ("how do i beat king k.rool", "King K. Rool's final battle in Donkey Kong 64"),
            ("king krool keeps killing me", "King K. Rool's final battle in Donkey Kong 64"),
            ("how do I beat TT", "T.T.'s ghosts (Time Trial)"),
        ):
            self.assertEqual(protected_spoiler_names(question, [title]), [], question)
        self.assertNotIn("King Bob-omb", protected_spoiler_names("how do I beat king bob omb?", ["King Bob-omb and the Whomp King"]))
        legs = "Beady Long Legs, Man-at-Legs and Raging Long Legs"
        self.assertNotIn("Man-at-Legs", protected_spoiler_names("how do I beat man at legs", [legs]))

    def test_the_first_magnus_does_not_show_there_is_a_rematch(self):
        title = "Magnus von Grapple 2.0 (Chapter 7 boss)"

        self.assertEqual(
            protected_spoiler_names("how do I beat Magnus von Grapple?", [title]), [title, "Magnus von Grapple 2.0"]
        )
        self.assertEqual(protected_spoiler_names("how do I beat Magnus von Grapple 2.0?", [title]), [])

    def test_the_place_or_the_bracket_alone_counts_for_no_title_of_the_library(self):
        for title in {t for t in NAMED if " in " in t or "(" in t}:
            rest = title.split(" (", 1)[1].rstrip(")") if "(" in title else title.split(" in ", 1)[1]
            for question in (f"where do I go in {rest}?", f"what is there in {rest}", rest):
                self.assertIn(title, protected_spoiler_names(question, [title]), question)

    def test_the_submerged_castle_does_not_name_the_waterwraith(self):
        title = "The Waterwraith and the Submerged Castle"

        self.assertEqual(protected_spoiler_names("How do I survive the Submerged Castle?", [title]), [title, "Waterwraith"])

    def test_what_a_question_asks_about_is_worked_out_as_before(self):
        # The thing asked about is remembered for the next follow-up's search, so only the five old titles
        # go by their name there; more would change which notes a follow-up finds.
        for title in ("Hornet in Greenpath", "Wizpig in Diddy Kong Racing"):
            self.assertEqual(self._asked(f"{NAMED[title][0].lower()} keeps killing me", title), NAMED[title][0])
        self.assertEqual(self._asked("how do I beat Cortez?", "Rawk Hawk, Magnus von Grapple and Cortez"),
                         "Rawk Hawk, Magnus von Grapple and Cortez")
        self.assertEqual(self._asked("doopliss keeps killing me", "Doopliss (Chapter 4 boss)"), "")

    def test_a_boss_of_a_place_is_not_a_name(self):
        for question in ("how do I beat the boss in Greenpath?", "how do I kill the enemies in Greenpath"):
            self.assertEqual(self._asked(question, "Hornet in Greenpath"), "", question)

    def test_the_whole_title_still_counts(self):
        self.assertEqual(self._asked("how do I beat Hornet in Greenpath?", "Hornet in Greenpath"), "Hornet in Greenpath")

    def test_a_button_swaps_the_whole_name_out(self):
        names = protected_spoiler_names("hi", ["King K. Rool's final battle in Donkey Kong 64"])

        self.assertEqual(words_without_protected_names("Beat King K. Rool now", names), "Beat this boss now")

    def test_a_button_never_shows_that_there_is_a_second_magnus(self):
        names = protected_spoiler_names("hi", ["Magnus von Grapple (Chapter 2 boss)", "Magnus von Grapple 2.0 (Chapter 7 boss)"])

        self.assertEqual(words_without_protected_names("At Magnus von Grapple 2.0", names), "At this boss")

    def test_dragons_in_skyrim_covers_no_dragon(self):
        self.assertEqual(protected_spoiler_names("where do I sleep?", ["Dragons in Skyrim"]), ["Dragons in Skyrim"])
        self.assertFalse(name_appears_in_text("Dragons burn you.", "Dragons in Skyrim"))


class WhatTheScreenIsTold(unittest.TestCase):
    def test_every_protected_name_reaches_the_screen_and_the_saved_chat(self):
        titles = ["Zoe and Grizzbolt (Tower boss)", "Rawk Hawk, Magnus von Grapple and Cortez"]
        notes = [{"name": title, "kind": "boss", "card": "x"} for title in titles]
        notes += [{"name": f"Other {i}", "kind": "boss", "card": "x"} for i in range(6)]
        protected = protected_spoiler_names("how do I win?", titles)
        mark_spoiler_protected_notes(notes, protected)
        told = with_left_out_names(notes, protected)
        saved = _normalize_kb_attached_notes(told)

        for listed in (told, saved):
            held = {n[key] for n in listed for key in ("name", "spoiler_short_name") if n.get("spoiler_protected") and key in n}
            self.assertEqual(held, set(protected))
        self.assertEqual(len([n for n in saved if not n.get("names_only")]), 8)

    def test_a_saved_chat_keeps_the_name_the_screen_needs(self):
        note = {"name": "Hornet in Greenpath", "card": "She lunges.", "spoiler_protected": True}
        self.assertEqual(_normalize_kb_attached_note({**note, "spoiler_short_name": "Hornet"})["spoiler_short_name"], "Hornet")
        self.assertNotIn("spoiler_short_name", _normalize_kb_attached_note(note))


if __name__ == "__main__":
    unittest.main()
