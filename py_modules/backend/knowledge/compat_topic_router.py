"""
Title: Deciding whether a question is a troubleshooting question at all

Purpose: The plugin keeps a set of troubleshooting tips -- for things like Proton, a
controller not pairing, a stuck update -- separate from its game-strategy notes. Before it
will search that tip sheet, it has to decide whether the question sounds like a
troubleshooting question in the first place. This file makes that call by matching the
question's wording against a list of known problem topics.
Used for: The one moment, in the knowledge-base search code, that decides whether to
search the troubleshooting tips at all for this question.
Solves: A check that only looked for the word "deck" or "proton" would miss most of the tip
sheet's topics -- stick drift, a stuck download, no sound -- which have nothing to do with
either word. This file knows a word list for every topic the tip sheet covers (the list is
``_TOPIC_RULES`` below), so a question about any of them can reach its tip.
Does not: Change how the question is phrased to the AI, whether a Proton log gets
attached, what the reply is tagged with, or the message about permissions shown on
screen. All four of those keep the older, narrower word check they already use.

Why this is its own separate check rather than widening the older one
(``question_matches_troubleshooting_log_context``, which several other things already
depend on): widening that one would also start attaching Proton logs, changing how the
question is framed to the AI, changing what the reply is tagged with, and changing the
on-screen permission message -- four side effects nobody asked for, to fix one thing. This
file only adds a new way to decide "search the tips or not"; nothing else reads it.

**Missing a real match matters more than one false alarm.** If this file fails to
recognise a genuine troubleshooting question, the person gets no tip and no sign one ever
existed. If it wrongly guesses a strategy question is troubleshooting, the search still
has to find something that actually matches closely enough, so nothing is attached anyway
-- it just costs one extra, invisible search. That is why the rules below lean toward
catching more questions rather than being precise about it.

How the weaker topics are told apart from the confident ones:

    does the question match ANY topic's word list?  -- no --> not troubleshooting
                 |
                yes
                 v
    is EVERY matching topic one of the three weak ones
    ("deck", "linux", "crash" -- words that show up in
    ordinary strategy questions too)?                -- no --> troubleshooting
                 |
                yes
                 v
    is a game currently running, or named
    in the question?                                 -- yes --> not troubleshooting
                 |                                              (too likely to be a
                 no                                              strategy question)
                 v
    is the matching topic "crash" or "linux"?         -- yes --> troubleshooting
                 |                                              (with nothing running,
                 no                                              these two stop being
                 v                                               ambiguous)
        not troubleshooting
        ("deck" alone never routes, even with
        nothing running -- "how do I beat the
        boss on my deck" is still a real
        strategy question)
"""

from __future__ import annotations

import re

from backend.power.tdp_intent import without_game_senses

# Wine a player makes, ages, sells or drinks (Stardew Valley's keg), not the program that runs Windows games.
_WINE_TO_DRINK_RE = re.compile(
    r"\b(?:make|making|brew(?:ing)?|age|aging|sell(?:ing)?|drink(?:ing)?|gift(?:ing)?)\s+(?:some\s+|more\s+|the\s+|my\s+)?"
    r"(?:\w+\s+)?wine\b(?!\s+(?:work\w*|run\w*|use|start\w*|launch\w*|prefix\w*|version\w*))"
    r"|\b(?:fruit|grape|melon|ancient fruit|starfruit|bottles? of|glass of)\s+wine\b"
    r"|\bwine\s+(?:from|out of)\s+(?:my\s+|the\s+)?(?:fruits?|grapes?|crops?|berries|starfruits?|melons?)\b",
    re.IGNORECASE,
)

# Sentences that say the GAME closes, quits or will not open. Unlike the bare word "crash" (a car
# crashes, a boss crashes into you) these cannot be a strategy question, so they route to the crash
# tips even when a game is in context. The chat's own game counts as one: without this, "my game
# keeps closing on its own" in a chat about Hollow Knight would get three Hollow Knight notes and
# no tip. They are still listed under the
# "crash" topic below (retrieval prefers that topic's tips); question_targets_compat_corpus reads
# this tuple to let them through the weak-topic gate. "quit" is spelled out as quits/quitting/
# quiting because the bare stem also starts "quite". "shut off" and "shuts off" are different
# strings for _term_matches, so both are listed.
_CRASH_SENTENCE_RULES: tuple[tuple[str, ...], ...] = (
    ("game", "clos", "on its own"),
    ("game", "clos", "by itself"),
    ("game", "shut itself"),
    ("game", "shuts off"),
    ("game", "shut off"),
    ("game", "quits"),
    ("game", "quitting"),
    ("game", "quiting"),
    ("game", "wont open"),
    ("game", "wont even open"),
    ("game", "wont start"),
    ("game", "wont even start"),
    ("game", "doesnt open"),
    ("game", "doesnt start"),
    ("game", "will not open"),
    ("game", "will not start"),
    # "launch" is the Deck's word for starting a title, but a strategy question launches rockets
    # and grenades too, so this one needs "game" beside it. Without "game" it stays weak below.
    ("game", "nothing happens", "launch"),
)

# topic -> rules. Each rule is a tuple of terms that must **all** appear; any rule matching
# claims the topic. Single-term rules are reserved for words that mean nothing else in a
# gaming question ("gamescope", "steamvr"); everything ambiguous needs a second term, so
# "my controller" alone does not route a strategy question into troubleshooting.
#
# Rules were written from the corpus's own topic list plus the `tune` compat intents in
# tests/fixtures/kb_eval_v2.json. The `holdout` intents were deliberately not read while writing
# them: they are the blind check, so a miss there is recorded, not patched away. Keep it that way.
_TOPIC_RULES: dict[str, tuple[tuple[str, ...], ...]] = {
    "proton": (
        ("proton",),
        ("compatibility layer",),
        ("compat layer",),
        ("windows game", "linux"),
        ("windows game", "closes"),
        ("windows game", "shuts"),
        ("windows game", "crash"),
        ("windows title", "black"),
    ),
    "wine": (
        ("wine",),
        ("prefix",),
        ("compatdata",),
        ("compatibility files",),
    ),
    "shader": (
        ("shader",),
        ("processing", "launch"),
        ("pre-caching",),
        ("precaching",),
    ),
    "anticheat": (
        ("anti-cheat",),
        ("anticheat",),
        ("anti cheat",),
        ("easy anti",),
        ("battleye",),
        ("multiplayer", "blocked"),
        ("online", "kicks"),
        ("online", "kicked"),
    ),
    # Setting up and fixing mods (the tips filed under "mods"). Three things shape these rules. (1) No bare "mod": _term_matches checks a boundary only before a term, so "mod"
    # starts "model" and "modern". "mods" and "modding" do not start either word, and "mod " with its
    # trailing space is the exact word (the "lan " trick, see "network"). (2) Weapon and armour "mods"
    # are game items in Fallout 4, Cyberpunk and Warframe, so "mods" alone never routes; it needs a
    # word that says the subject is the mod files (a manager, setting up, the Deck, a crash, a
    # game that is known for them). (3) Tool names that mean nothing else in a game question route
    # alone; "vortex" is also an enemy ability, so it is paired.
    "mods": (
        ("mod manager",),
        ("mod organizer",),
        ("modding",),
        ("script extender",),
        ("load order",),
        ("r2modman",),
        ("thunderstore",),
        ("nexus mods",),
        ("bepinex",),
        ("smapi",),
        ("skse",),
        ("f4se",),
        ("redmod",),
        ("red4ext",),
        ("cyber engine tweaks",),
        ("vortex", "mods"),
        ("vortex", "manager"),
        ("vortex", "nexus"),
        ("vortex", "deploy"),
        ("vortex", "deck"),
        ("workshop", "mods"),
        ("mods", "deck"),
        ("mods", "manager"),
        ("mods", "install"),
        ("mods", "set up"),
        ("mods", "setup"),
        ("mods", "skyrim"),
        ("mods", "stardew"),
        ("mods", "crash"),
        ("mods", "stopped working"),
        ("mods", "not working"),
        ("mods", "isnt working"),
        ("mods", "broke"),
        ("mods", "after the update"),
        ("mods", "after an update"),
        ("mods", "online"),
        ("mods", "multiplayer"),
        ("mods", "anti-cheat"),
        ("mods", "anticheat"),
        ("mods", "anti cheat"),
        # One mod, said in the singular. "mod " (trailing space) is the word itself, not "model".
        ("mod ", "crash"),
        ("mod ", "deck"),
        ("mod ", "skyrim"),
        ("mod ", "stardew"),
    ),
    "gamescope": (
        ("gamescope",),
        ("fsr",),
        ("upscal",),
        ("scaling", "blurry"),
        ("resolution", "smear"),
        ("resolution", "blurry"),
    ),
    "steam_input": (
        ("steam input",),
        ("controller", "not detected"),
        ("controller", "not working"),
        # "isnt working" catches the contraction spelling. Apostrophe deletion in
        # _normalize turns "isn't working" into "isnt working", which does not contain the
        # literal text "not working" -- the two rules are not the same string.
        ("controller", "isnt working"),
        ("controller", "layout"),
        ("controller", "profile"),
        ("controller", "mapping"),
        ("touchpad",),
        ("back button",),
        ("sticks", "ignore"),
        ("sticks", "ignores"),
    ),
    "gyro": (
        ("gyro",),
        ("motion control",),
        ("tilting",),
        ("tilt", "aim"),
        # No rule for "motion aiming". It reads as gyro, but it is also what Red Dead calls
        # its slow-motion aim, and that strategy question was being routed to the tip sheet.
    ),
    "controller": (
        ("stick drift",),
        ("deadzone",),
        ("dead zone",),
        ("rumble",),
        ("haptic",),
        # "vibrat" is a deliberate stem, same idea as "upscal" in gamescope below -- it
        # reaches "vibrate", "vibrating" and "vibration" without three separate entries.
        # Paired with "controller" because "vibrat" alone is common enough in an ordinary
        # sentence ("the whole room was vibrating") that it needs a second word to mean
        # anything about hardware.
        ("controller", "vibrat"),
        ("controller", "pair"),
        ("controller", "disconnect"),
    ),
    "storage": (
        ("sd card",),
        ("microsd",),
        ("micro sd",),
        ("memory card", "install"),
        ("out of room",),
        ("out of space",),
        ("disk space",),
        ("move", "library"),
        # "storage" alone is not enough: Portal 2's Weighted Storage Cube is a storage question
        # to this list and a puzzle question to the player. It needs a second word that says the
        # drive is the subject. ("free", "left", "drive" and "sd" are prefixes, as _term_matches allows.)
        ("storage", "full"),
        ("storage", "space"),
        ("storage", "free"),
        ("storage", "left"),
        ("storage", "drive"),
        ("storage", "card"),
        ("storage", "sd"),
        ("storage", "microsd"),
        ("storage", "install"),
        ("storage", "gb"),
        ("storage", "out of"),
        # How people say "the drive is full" without the word "storage". Each
        # needs a second word -- "not enough space" alone is also what a full backpack says.
        # ("isnt enough space",) is the spelling _normalize makes of "isn't enough space".
        ("not enough space", "install"),
        ("not enough space", "game"),
        ("isnt enough space", "game"),
        ("no space left", "install"),
        ("no space left", "game"),
        ("cant install", "space"),
        # What the error message itself says, which has no "game" or "install" in it.
        ("says", "enough space"),
        ("says", "no space left"),
        ("message", "enough space"),
        ("message", "no space left"),
    ),
    "streaming": (
        ("remote play",),
        ("steam link",),
        ("moonlight",),
        ("sunshine",),
        ("streaming",),
        ("stream", "desktop"),
        ("stream", "pc"),
        ("from my desktop", "wifi"),
    ),
    "network": (
        ("firewall",),
        ("port", "open"),
        ("subnet",),
        ("ip address",),
        # Written "lan " with a trailing space on purpose. _term_matches only checks a
        # boundary before a term, not after, so a bare "lan" matched inside "land",
        # "language" and "lane" too -- a Paper Mario question ending "...right before they
        # land" was routed as a network problem. _normalize
        # always pads its output with a single space on both ends and collapses whitespace
        # runs, so every real word is followed by a space somewhere in the haystack; putting
        # that space in the term itself is a boundary check on the term's own end without
        # touching _term_matches, which other rules still rely on to reach a suffix ("upscal"
        # must still reach "upscaling"). Matches "lan party" and "play over lan"; does not
        # match "land", "language" or "lane".
        ("lan ",),
        ("wifi", "cannot see"),
        ("wifi", "cant see"),
        ("wifi", "cant find"),
        # Tip 167 answers a Deck that cannot find its PC. "pc " carries a trailing
        # space like "lan " above, so "cant find the pcsx2 bios" is not a network question.
        # "cant find" with pc or computer also needs a third word about the connection, or
        # "I can't find my computer terminal in the base" (a game question) gets this tip.
        *(
            (find, machine, anchor)
            for find in ("cant find", "cannot find")
            for machine in ("pc ", "computer")
            for anchor in ("network", "wifi", "wi-fi", "lan ", "list", "ollama", "address", "deck")
        ),
        ("my computer", "list"),
        ("same network", "pc "),
        ("same network", "computer"),
        ("same network", "deck"),
        ("same home network", "pc "),
        ("same home network", "computer"),
        ("same home network", "deck"),
    ),
    "updates": (
        ("steamos update",),
        ("system update",),
        ("update", "stuck"),
        ("update", "reboot"),
        ("update", "failed"),
        ("same version",),
    ),
    "steamvr": (
        ("steamvr",),
        ("headset",),
        ("vr",),
        ("index",),
    ),
    "emudeck": (
        ("emudeck",),
        ("emulator",),
        ("emulation",),
        ("pcsx2",),
        ("retroarch",),
        ("dolphin",),
        ("playstation 2",),
        ("ps2",),
    ),
    "fex": (
        ("fex",),
        ("x86", "arm"),
        ("translated", "binaries"),
        ("translation layer",),
    ),
    "bpm": (
        ("big picture",),
        ("television", "menus"),
        ("tv mode",),
    ),
    "gaming_mode": (
        ("game mode",),
        ("gaming mode",),
    ),
    "desktop_mode": (
        ("desktop mode",),
    ),
    "audio": (
        ("no sound",),
        ("no audio",),
        ("audio", "output device"),
        ("audio", "crackl"),
        ("headphones", "not"),
        # Sound on the wrong output. "tv speakers" is not an ordinary phrase in a
        # strategy question; "instead of" needs "headphones" beside it.
        ("tv speakers",),
        ("headphones", "instead of"),
        ("sound", "out of the tv"),
    ),
    "display": (
        ("refresh rate",),
        ("tearing",),
        ("vsync",),
        ("v-sync",),
        ("external monitor",),
        ("hdmi",),
        ("picture tears",),
        # "torn" is the word most people reach for instead of "tearing"; it does not share
        # a stem with it so needs its own entry. Paired with "screen" -- "torn" alone shows
        # up in plenty of sentences that have nothing to do with a display.
        ("screen", "torn"),
        # A black screen in the words people use. "black screen" itself stays
        # a crash word (weak, below); these name the screen going black and need "screen" beside
        # them so "goes black" alone (a fade, a death) does not route.
        ("screen", "goes black"),
        ("screen", "turns black"),
        ("screen", "went black"),
        ("screen", "stays black"),
        ("screen", "completely black"),
        # Menus on a TV. "television", "menus" already routes to bpm; the display tips cover
        # overscan and the picture's edge, so the same sentence reaches both topics.
        ("tv", "menus"),
        ("television", "menus"),
        ("tv", "off the edge"),
        ("television", "off the edge"),
    ),
    "performance": (
        ("frame limit",),
        ("frame rate", "drop"),
        ("fps", "drop"),
        ("tdp",),
        ("battery", "hour"),
        ("battery", "drain"),
        # The space after "fan" makes it a whole word; without it "Fantasy" is a fan.
        ("fan ", "loud"),
        ("fans ", "loud"),
        ("fan ", "scream"),
        ("fans ", "scream"),
        # A gun overheats and a beam can be thermal, so both need a word about the machine.
        ("overheat", "deck"),
        ("overheat", "handheld"),
        ("overheat", "cpu"),
        ("overheat", "gpu"),
        ("overheat", "throttl"),
        ("overheat", "battery"),
        ("overheat", "fan "),
        ("overheat", "when i play"),
        ("overheat", "while playing"),
        ("thermal", "deck"),
        ("thermal", "throttl"),
        ("thermal", "limit"),
        ("thermal", "paste"),
        ("thermal", "temperature"),
        ("thermal", "cpu"),
        ("thermal", "gpu"),
        # "stutter" is the plain word for what "frame rate drop" means in enthusiast terms.
        # Kept single-term: it names a game-performance symptom and nothing else in an
        # ordinary gaming sentence ("stutter step", a fighting move, is cut out before the match).
        ("stutter",),
        # "slows down" needs "game" alongside it -- a fight or a level "slowing down" is
        # ordinary strategy language, not a performance complaint.
        ("game", "slows down"),
    ),
    "crash": (
        ("crash",),
        ("wont launch",),
        ("closes itself",),
        ("shuts itself",),
        ("black screen",),
        # A game that ends on its own, said the way people say it. Weak like
        # "crash": these route alone only with no game running or named. "game" pairs the words
        # that would otherwise fit a door or a timer ("closes on its own"). The rules that already
        # name the game are in _CRASH_SENTENCE_RULES below and route even with a game in context.
        ("clos", "on its own"),
        ("clos", "by itself"),
        ("shut itself",),
        ("me back", "home screen"),
        ("nothing happens", "launch"),
        *_CRASH_SENTENCE_RULES,
    ),
    "deck": (
        ("steam deck",),
        ("deck",),
    ),
    "linux": (
        ("linux",),
        ("steamos",),
        ("arch",),
    ),
    "windows_steam": (
        ("dual boot",),
        ("dual-boot",),
        ("windows steam",),
        ("both operating systems",),
        ("game bar",),
    ),
    "steam_frame": (
        ("steam frame",),
    ),
    "steam_machine": (
        ("steam machine",),
    ),
}

# The Deck itself running hot. The heat word has to sit right beside the machine's name: "deck" and
# "hot" merely somewhere in one sentence would send a lava level or a winning hand of cards to the
# tips. "hot streak" and "hot garbage" are card talk. The tips it reaches are the "performance" ones.
_MACHINE = r"(?:steam ?deck|deck|handheld)s?"
_DECK_RUNS_HOT_RE = re.compile(
    rf"(?<![a-z0-9])(?:{_MACHINE} "
    r"(?:(?:is|was|gets?|got|getting|runs?|running|feels?|feeling|becom(?:es?|ing)|keeps?|starts?|has been|to|"
    r"supposed to get|normally|usually|always|still|suddenly) )*"
    r"(?:(?:really|very|so|too|super|extremely|pretty|quite|burning|this|that|kinda|kind of|a bit|a little) )*"
    r"(?:(?:hot|warm)(?![a-z0-9\-])(?! (?:streak|garbage|trash|mess))|heat(?:s|ing)? up|burning up)"
    rf"|how (?:hot|warm) (?:does|should|can|will|is) (?:the |my |a )?{_MACHINE})"
)

# Topics whose rules are broad enough to fire on ordinary questions. A match on one of these
# alone is not enough to route -- "deck" appears in plenty of strategy asks, and "crash" is a
# thing bosses do to you. They confirm a routing decision another topic already made.
_WEAK_TOPICS = frozenset({"deck", "linux", "crash"})

# Of the weak topics, these two stop being ambiguous the moment there is no game in the
# picture at all -- no game running, and none named in the question. "My game keeps crashing"
# with nothing running has no boss to blame the word on; on a device with no game open, "linux"
# is a platform word, not scenery. "deck" stays weak even then: "how do I beat the boss on my
# deck" is a real strategy question and saying nothing is running does not change that.
_STRONG_WITHOUT_GAME_TOPICS = frozenset({"crash", "linux"})


def _normalize(question: str) -> str:
    """Lowercase, drop apostrophes, punctuation to spaces, collapse runs.

    Apostrophes are **deleted**, not spaced: "won't" has to become "wont" so a rule can be
    written as one word. Spacing it produces "won t", which no readable rule would match --
    a rule written as "won't launch" would then be permanently dead and look fine.
    """
    lowered = str(question or "").lower().replace("'", "").replace("’", "")
    # Keep the hyphen: "anti-cheat" and "dual-boot" are listed with and without it, and
    # flattening it here would make those two rules identical and one of them dead.
    cleaned = re.sub(r"[^a-z0-9\- ]+", " ", lowered)
    return f" {' '.join(cleaned.split())} "


def _term_matches(haystack: str, term: str) -> bool:
    """Match a term at a word boundary, allowing a suffix on its last word.

    Plain substring matching is what made "lan" fire on "plants", "plane" and "island" --
    three strategy questions routed into troubleshooting by a network rule. Requiring a
    boundary at the **start** only keeps the useful half: "upscal" still reaches "upscaling"
    and "smear" reaches "smeared", without inventing matches inside unrelated words.
    """
    return re.search(rf"(?<![a-z0-9]){re.escape(term)}", haystack) is not None


def _rule_matches(haystack: str, rule: tuple[str, ...]) -> bool:
    return all(_term_matches(haystack, term) for term in rule)


def match_compat_corpus_topics(question: str) -> list[str]:
    """Every corpus topic this question plausibly asks about, strongest signal first.

    Returned for diagnosis and eval reporting. Retrieval itself does not filter by topic --
    FTS already searches the whole tip sheet -- so this is about *whether* to search, not
    *what* to search.
    """
    haystack = _normalize(_WINE_TO_DRINK_RE.sub(" ", without_game_senses(question)))
    if not haystack.strip():
        return []
    strong: list[str] = []
    weak: list[str] = []
    runs_hot = _DECK_RUNS_HOT_RE.search(haystack) is not None
    for topic, rules in _TOPIC_RULES.items():
        if any(_rule_matches(haystack, rule) for rule in rules) or (topic == "performance" and runs_hot):
            (weak if topic in _WEAK_TOPICS else strong).append(topic)
    return strong + weak


def question_targets_compat_corpus(question: str, *, game_in_context: bool = True) -> bool:
    """True when the Ask names a troubleshooting topic the shared compat corpus covers.

    A weak-topic match on its own does not route. "How do I beat the boss on my deck" is a
    strategy question that happens to say "deck"; routing it to the tip sheet would attach
    troubleshooting advice to a boss fight.

    ``game_in_context`` tells the router whether a game is running or was named in the
    question. Defaulted to True so a caller that does not pass it keeps today's behaviour.
    When it is False, "crash" and "linux" are treated as strong enough to route alone --
    "my game keeps crashing" with nothing running is a plain troubleshooting sentence, not a
    boss fight. "deck" stays weak either way; see ``_STRONG_WITHOUT_GAME_TOPICS``.
    The sentence-shaped crash rules (``_CRASH_SENTENCE_RULES``: "the game wont open", "my game
    keeps closing on its own") route in both cases.
    """
    weak_topics = _WEAK_TOPICS if game_in_context else (_WEAK_TOPICS - _STRONG_WITHOUT_GAME_TOPICS)
    if any(topic not in weak_topics for topic in match_compat_corpus_topics(question)):
        return True
    # A sentence that says the game closes or will not open routes with a game in context too.
    haystack = _normalize(question)
    return any(_rule_matches(haystack, rule) for rule in _CRASH_SENTENCE_RULES)


_LOAD_ORDER_PHRASE = re.compile(r"(?<![a-z0-9])load order[a-z0-9]*")


def question_routes_only_by_load_order(question: str, *, game_in_context: bool = True) -> bool:
    """True when the phrase "load order" is the only reason this question reaches the tips.

    The same question with those two words cut out would not be routed. "skyrim load order for
    Alternate Start" is such a question; "what load order should my Skyrim mods be in" is not (its
    "mods" and "skyrim" route it on their own), and neither is a question that is not routed at all.
    The mod lookup (kb_mod_rule_block.py) reads this to know when the mods tips are there only
    because of a phrase its own block answers better.
    """
    if not question_targets_compat_corpus(question, game_in_context=game_in_context):
        return False
    without_phrase = _LOAD_ORDER_PHRASE.sub(" ", _normalize(question))
    return not question_targets_compat_corpus(without_phrase, game_in_context=game_in_context)


def known_compat_topics() -> frozenset[str]:
    """Topics this router can reach. Compared against the corpus in tests to catch drift."""
    return frozenset(_TOPIC_RULES)
