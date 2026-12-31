"""Title: Which bosses a list may name

Purpose: A list of bosses may show their names, but not every one. The last or final boss, a secret one, and one
whose being there is itself a surprise stay covered, list or no list.

Used for: ask/ask_boss_list.py, to pick the names of a turn's game that a list may show.

Solves: The library says which notes are bosses, not which of them gives away how the story ends.

Does not: Guess from a title or a card. Every boss note of the shipped library is written out below, on one of the
two lists, and tests/test_boss_list_titles.py fails until a new one is. A title on neither list stays covered, so a
library newer than the plugin shows nothing it should not.
"""

from __future__ import annotations

from typing import Iterable

from backend.spoilers.name_in_place_titles import names_inside

# May be named in a list.
SHOWN = frozenset({
    # The Legend of Zelda: Ocarina of Time
    "Queen Gohma",
    "Volvagia",
    "Twinrova",
    "Dark Link",
    "Phantom Ganon",
    "Morpha",
    # Deep Rock Galactic: Survivor
    "Glyphid Dreadnought",
    "Dreadnought Twins",
    # Left 4 Dead 2
    "Tank",
    "The Witch",
    # Baldur's Gate 3
    "Mind Flayer",
    "Minthara",
    # Fallout 4
    "Deathclaw",
    "Mirelurk queen",
    # Hades
    "Megaera",
    "Theseus and Asterius",
    # Red Dead Redemption 2
    "Bear",
    # Half-Life 2
    "Strider",
    "Hunter-Chopper (helicopter)",
    "Antlion Guard",
    "Combine Gunship",
    # Black Mesa
    "Tentacles",
    "Gonarch",
    # Hollow Knight
    "False Knight",
    "Hornet in Greenpath",
    "Mantis Lords",
    "Soul Master",
    "Watcher Knights",
    "Broken Vessel",
    "Gruz Mother",
    # DOOM Eternal
    "Doom Hunter",
    "Gladiator",
    # Super Mario 64
    "King Bob-omb and the Whomp King",
    "Eyerok, the Big Bully and the Wiggler",
    # Paper Mario: The Thousand-Year Door
    "Hooktail",
    "Rawk Hawk, Magnus von Grapple and Cortez",
    "Magnus von Grapple (Chapter 2 boss)",
    "Cortez (Chapter 5 boss)",
    "Smorg (Chapter 6 boss)",
    "Gloomtail (Palace of Shadow boss)",
    # Pikmin 2
    "Empress Bulblax and the Snagrets",
    "Beady Long Legs, Man-at-Legs and Raging Long Legs",
    "Segmented Crawbster",
    # Mario Party 7
    "The Solo Cruise boss minigame",
    # Donkey Kong 64
    "Army Dillo in Donkey Kong 64",
    "Dogadon in Donkey Kong 64",
    "Mad Jack",
    "Puftoss",
    "King Kut Out",
    # Yoshi's Story
    "The Slug mini-boss in Yoshi's Story",
    "Don Bongo",
    "Cloudjin",
    "Inviso",
    "Cloud N. Candy",
    "Bone Dragon",
    "Snorkel Snake",
    # Diddy Kong Racing
    "The four world boss races in Diddy Kong Racing",
    "Tricky (Dino Domain's boss race)",
    "Bluey (Snowflake Mountain's boss race)",
    "Bubbler (Sherbet Island's boss race)",
    "Smokey (Dragon Forest's boss race)",
    # Super Smash Bros.
    "Metal Mario",
    "Giant Donkey Kong",
    # Brotato
    "The wave 20 bosses in Brotato",
    # Palworld
    "The five kinds of boss fights in Palworld",
    "Towers and Faction Leaders in Palworld",
    "Zoe and Grizzbolt (Tower boss)",
    "Lily and Lyleen (Tower boss)",
    "Axel and Orserk (Tower boss)",
    "Marcus and Faleris (Tower boss)",
    "Victor and Shadowbeak (Tower boss)",
    "Bellanoir (Raid Boss)",
    "Summoning a Raid Boss (Summoning Altar and slabs)",
    # The Elder Scrolls V: Skyrim Special Edition
    "Dragon Priests in Skyrim",
    "Dwarven centurions",
    # Elden Ring
    "Tree Sentinel",
    "Margit, the Fell Omen",
    "Godrick the Grafted",
    "Starscourge Radahn",
    "Rennala, Queen of the Full Moon",
    "Divine Beast Dancing Lion (Shadow of the Erdtree)",
    # Slay the Spire 2
    "Ceremonial Beast (Act 1 boss)",
    "The Kin (Act 1 boss)",
    "Vantom (Act 1 boss)",
    "Waterfall Giant (Act 1 boss)",
    "Soul Fysh (Act 1 boss)",
    "Lagavulin Matriarch (Act 1 boss)",
    # Hollow Knight: Silksong
    "Moss Mother",
    "Bell Beast",
    "Lace",
    "Fourth Chorus",
    "Moorwing",
    "Sister Splinter",
    "Widow",
    "Last Judge",
    # The Witcher 3: Wild Hunt
    "Royal Griffin (White Orchard)",
    "Noonwraith (Devil by the Well)",
    "Leshen (forest monster)",
    "Werewolf",
    "Fiend (third eye monster)",
    # Vampire Survivors
    "Glowing Bat",
    "Mantichana",
    "Giant Blue Venus",
    "Nesufritto and Hag",
    "Sword Guardian",
    # Dave the Diver
    "John Watson",
    "Giant Squid",
    "Giant Wolf Eel",
    "Truck Hermit Crab",
    "Great White Shark Klaus",
    "Mantis Shrimp",
    # Monster Hunter: World
    "Pukei-Pukei",
    "Barroth",
    "Tobi-Kadachi",
    "Anjanath",
    "Odogaron",
    "Diablos",
    "Rathalos",
    # Cult of the Lamb
    "Leshy",
    "Heket",
    "Amdusias",
    "Valefar",
    "Barbatos",
    "Eligos",
})

# The last or final boss, a secret one, or a surprise: covered in a list as anywhere else.
COVERED = frozenset({
    # State of Emergency
    "Final Confrontation",
    # Cyberpunk 2077
    "Adam Smasher",
    # Grand Theft Auto: San Andreas
    "Big Smoke",
    # Portal 2
    "Wheatley",
    # Black Mesa
    "Nihilanth",
    # DOOM Eternal
    "Khan Maykr",
    "Icon of Sin",
    # Doom 64
    "Mother Demon",
    # Super Mario 64
    "Bowser: the three fights",
    # Paper Mario: The Thousand-Year Door
    "The final battle: hands, patterns and the charge tell",
    "Lord Crump (third fight)",
    "Doopliss (Chapter 4 boss)",
    "Magnus von Grapple 2.0 (Chapter 7 boss)",
    "Grodus (Palace of Shadow boss)",
    "Bonetail (Pit of 100 Trials boss)",
    # Pikmin 2
    "The Waterwraith and the Submerged Castle",
    "Titan Dweevil",
    # Super Smash Bros. Melee
    "Classic Mode's final boss",
    "A hidden boss in Classic Mode",
    # Mario Party
    "Eternal Star and the Baby Bowsers",
    # Mario Party 2
    "Bowser Land and the final showdown",
    # Mario Party 6
    "Clockwork Castle, the final board",
    # Mario Party 7
    "Bowser's Enchanted Inferno!, the final board",
    # Donkey Kong 64
    "King K. Rool's final battle in Donkey Kong 64",
    # Yoshi's Story
    "Baby Bowser in Yoshi's Story",
    # Diddy Kong Racing
    "Wizpig in Diddy Kong Racing",
    # Super Smash Bros.
    "The 1P Game's final boss",
    # The Elder Scrolls V: Skyrim Special Edition
    "Alduin",
})


def names_a_list_may_show(titles: Iterable[str]) -> frozenset[str]:
    """The titles of ``titles`` that a list may show, and the names inside them."""
    shown = [title for title in titles if title in SHOWN]
    return frozenset(shown).union(*(names_inside(title) for title in shown))
