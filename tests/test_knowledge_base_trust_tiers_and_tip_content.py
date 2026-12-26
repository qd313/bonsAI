"""Title: Knowledge base: trust tiers and the shipped Deck tip text

Purpose: Pin that a note's trust tier means what it says (a wiki tier needs a wiki source) and that the Deck tips in data/kb/compat_patterns.json are short, carry their game's id where they are per-game, and no longer say things that are untrue for Game Mode.
Used for: backend/knowledge/knowledge_base_service.py (_trust_tier_for_row()) and data/kb/compat_patterns.json.
Solves: A wrong tier tells the model to trust unsourced advice most; a wrong tip tells a player to do something the Deck does not have.
Does not: Build a corpus or call Ollama: the tip tests read the JSON file directly.
"""

import json
import unittest
from backend.knowledge.knowledge_base_schema import (
    TRUST_TIER_FALLBACK,
    TRUST_TIER_WIKI_NO_PATCH,
    TRUST_TIER_WIKI_VERIFIED,
)
from backend.knowledge.knowledge_base_service import _trust_tier_for_row
from knowledge_base_service_support import (
    REPO_ROOT,
)


class TrustTierDerivationTests(unittest.TestCase):
    """A wiki tier has to mean a wiki.

    Found on device 2026-08-22: `source_version` was tested first, and the seed writes a build tag
    there for maintainer-authored cards with no source. 24 unsourced cards were rated
    `wiki_verified` while 59 genuinely wiki-sourced ones were rated lower, so the top tier was
    reachable only through the fault. The tier is passed to the model as well as shown to the
    user, so this was telling the model to trust unsourced advice most.
    """

    @staticmethod
    def _row(source_url, source_version):
        import sqlite3

        conn = sqlite3.connect(":memory:")
        conn.row_factory = sqlite3.Row
        conn.execute("CREATE TABLE s (source_url TEXT, source_version TEXT)")
        conn.execute("INSERT INTO s VALUES (?, ?)", (source_url, source_version))
        return conn.execute("SELECT * FROM s").fetchone()

    def test_no_source_url_is_never_a_wiki_tier_even_with_a_version(self):
        # The exact shape of the 24 mislabelled cards: seed build tag, no wiki anywhere.
        self.assertEqual(_trust_tier_for_row(self._row("", "seed-1.1")), TRUST_TIER_FALLBACK)
        self.assertEqual(_trust_tier_for_row(self._row(None, "seed-1.0")), TRUST_TIER_FALLBACK)

    def test_wiki_url_without_a_revision_is_wiki_no_patch(self):
        # The 59 real wiki cards. Unchanged by the fix -- that is the point.
        self.assertEqual(
            _trust_tier_for_row(self._row("https://theportalwiki.com/wiki/Gels", "")),
            TRUST_TIER_WIKI_NO_PATCH,
        )

    def test_wiki_url_with_a_revision_is_wiki_verified(self):
        self.assertEqual(
            _trust_tier_for_row(self._row("https://theportalwiki.com/wiki/Gels", "2026-08-09")),
            TRUST_TIER_WIKI_VERIFIED,
        )

    def test_bare_card_with_nothing_is_fallback(self):
        self.assertEqual(_trust_tier_for_row(self._row("", "")), TRUST_TIER_FALLBACK)


class CompatPatternsTipContentTests(unittest.TestCase):
    """Pins what a person actually gets back from data/kb/compat_patterns.json.

    Reads the JSON file directly -- no corpus build, no Ollama -- because these are facts
    about the tip text itself, not about search ranking.
    """

    @classmethod
    def setUpClass(cls):
        path = REPO_ROOT / "data" / "kb" / "compat_patterns.json"
        cls.patterns = json.loads(path.read_text(encoding="utf-8"))

    def test_five_thin_subjects_now_have_real_coverage(self):
        """KB wave two, Lane D: each of these had one or two tips and needed 8-10."""
        by_topic: dict[str, int] = {}
        for row in self.patterns:
            by_topic[row["topic"]] = by_topic.get(row["topic"], 0) + 1
        for topic in ("crash", "performance", "audio", "display", "controller"):
            with self.subTest(topic=topic):
                self.assertGreaterEqual(by_topic[topic], 8)
                self.assertLessEqual(by_topic[topic], 10)

    def test_crash_no_longer_claims_a_desktop_that_game_mode_does_not_have(self):
        """A Deck in game mode drops a crashed game back to the library, not to a desktop --
        the old tip told people to go check logs on a desktop that isn't there."""
        crash_cards = [row["card"] for row in self.patterns if row["topic"] == "crash"]
        for card in crash_cards:
            self.assertNotIn("Crash to desktop", card)

    def test_overlay_crash_tip_moved_out_of_proton(self):
        """This tip is about a crash, not about Proton, and used to sit under the wrong topic."""
        overlay_text = (
            "Disable Steam overlay and third-party overlays when crashes happen at launch, or when a game "
            "won't even open, won't start, or nothing happens when you launch it."
        )
        proton_cards = [row["card"] for row in self.patterns if row["topic"] == "proton"]
        crash_cards = [row["card"] for row in self.patterns if row["topic"] == "crash"]
        self.assertNotIn(overlay_text, proton_cards)
        self.assertIn(overlay_text, crash_cards)

    def test_every_tip_stays_a_sentence_or_two(self):
        """A tip is meant to be read at a glance, not studied."""
        for row in self.patterns:
            self.assertLessEqual(
                len(row["card"]), 200, f"pattern {row['pattern_id']} card is too long to be a quick tip"
            )

    def test_per_game_tips_carry_their_app_id_and_the_two_kinds_read_differently(self):
        """D29: the maintainer's two confirmed quirks (Fallout 4, GTA San Andreas DE), plus

        researched tips for Deep Rock Galactic: Survivor and Ocarina of Time -- each keyed to
        its own game, and a researched tip must say so in its own words rather than reading
        like a confirmed one."""
        by_app_id = {row["app_id"]: row for row in self.patterns if row.get("app_id")}
        self.assertEqual(set(by_app_id), {"377160", "1547000", "2321470", "emudeck-oot-n64"})

        fallout4 = by_app_id["377160"]
        self.assertIn('moshortcut://"F4SE"', fallout4["card"])
        self.assertIn("Confirmed on the maintainer's own Deck", fallout4["card"])

        san_andreas = by_app_id["1547000"]
        self.assertIn("%command% -dx12", san_andreas["card"])

        researched = [by_app_id["2321470"]] + [
            row for row in self.patterns if row.get("app_id") == "emudeck-oot-n64"
        ]
        self.assertEqual(len(researched), 3)
        for row in researched:
            with self.subTest(card=row["card"]):
                self.assertIn("Researched, unconfirmed", row["card"])
                self.assertNotIn("Confirmed on the maintainer's own Deck", row["card"])
                self.assertTrue(row["source_url"], "a researched tip should cite where it came from")

    def test_steam_frame_tips_replaced_after_the_frame_study(self):
        """Plan 49 section 6: the four old Frame tips (one of which pointed at a phone app
        that does not exist) are gone, replaced by seven that read as general guidance and
        never claim bonsAI has readings from a headset it cannot have."""
        frame_cards = [row["card"] for row in self.patterns if row["topic"] == "steam_frame"]
        self.assertEqual(len(frame_cards), 7)

        for card in frame_cards:
            with self.subTest(card=card):
                self.assertNotIn("phone", card.lower())
                self.assertNotIn("research-phase", card.lower())
                self.assertNotIn("bonsai observed", card.lower())
                self.assertNotIn("detected", card.lower())

        self.assertTrue(
            any(":11434" in card for card in frame_cards),
            "one tip should tell a person the port to point bonsAI at on the streaming PC",
        )
