"""Title: A player's everyday word finds the right note, and the "No close match" line stays quiet over it

Purpose: Pin plan 109 lane KN1. Players say "counter", "combo", "the bottle with the rag", "pipebomb",
"mech suit", "the flyers", "a bank raid", "the right door in the final area", "classes", "just bought"
and "a woman to romance"; the notes said the same thing in other words, so the word search missed them
or the "No close match" line showed over the right note. Each sentence below must now find its note
by the word search and must not earn the line when only the words decide (the meaning score is held
at a weak 0.60 on purpose, below the line's 0.65 ceiling).
Used for: data/kb/notes/left-4-dead-2.json, left-4-dead-2-versus.json and data/kb/strategy_seed.json.
Solves: plan 109 lane KN1 (rows V2-S-L4D2-29, V2-P103-L4D2-13 and -16, V2-BLIND-H07, V2-BLINDT-03,
V2-P102-MEAN-19, V2-BLINDT-40, V2-S-BG3-01, V2-BLINDT-W4-033, V2-P102-MEAN-20).
Does not: Cover meaning search (no vectors are built here); the measured numbers are in the lane report.
"""

import tempfile
import unittest

from backend.knowledge import kb_not_in_notes_notice as notice
from backend.knowledge.kb_attached_notes import _parse_kb_attached_notes
from backend.knowledge.knowledge_base_service import close_connection, resolve_corpus_db_path, retrieve_knowledge_context
from kb_real_library_support import build_real_library

WEAK_MEANING = 0.60

# (row, question, app_id, title typed in the question or "", the note that must attach, a word it must hold)
LEFT_4_DEAD_2_CASES = (
    ("V2-S-L4D2-29", "counter boomer smoker combo", "550", "", "Answering combined special attacks in versus", "counter"),
    (
        "V2-P103-L4D2-13",
        "What is the best way to use the bottle with the rag when a tank is chasing us?",
        "550",
        "",
        "Molotov cocktail",
        "rag",
    ),
    ("V2-P103-L4D2-16", "pipebomb horde distract", "550", "", "Pipe bomb", "pipebomb"),
)


OTHER_CASES = (
    (
        "V2-BLIND-H07",
        "the big mech suit I climbed into just stopped moving on me, why",
        "377160",
        "",
        "Power armor and fusion cores",
        "mech suit",
    ),
    ("V2-BLINDT-03", "what should I bring if the flyers are giving me trouble", "2321470", "", "Mactera", "flyers"),
    (
        "V2-P102-MEAN-19",
        "organising a bank raid with my buddies",
        "3240220",
        "",
        "Heists: the approach and the crew",
        "bank raid",
    ),
    ("V2-BLINDT-40", "how do I choose the right door in the final area", "1145360", "", "Temple of Styx", "door"),
    ("V2-S-BG3-01", "best class for first playthrough in Baldur's Gate 3", "", "Baldur's Gate 3", "Party composition", "classes"),
    (
        "V2-BLINDT-W4-033",
        "just bought cyberpunk 2077, what should I do first in Cyberpunk 2077",
        "",
        "Cyberpunk 2077",
        "Starting out in Cyberpunk 2077",
        "bought",
    ),
    (
        "V2-P102-MEAN-20",
        "how do I romance a woman in this game in Grand Theft Auto IV",
        "",
        "Grand Theft Auto IV",
        "Girlfriends",
        "woman",
    ),
)


_LIBRARY = {}


def setUpModule():
    _LIBRARY["tmp"] = tempfile.TemporaryDirectory()
    _LIBRARY["settings"] = build_real_library(_LIBRARY["tmp"].name)


def tearDownModule():
    close_connection(resolve_corpus_db_path(_LIBRARY["settings"]))
    _LIBRARY["tmp"].cleanup()


def ask(question: str, app_id: str, title: str):
    """One Strategy ask against the real library: the result, the attached notes' names, the notes."""
    result = retrieve_knowledge_context(
        _LIBRARY["settings"], ask_mode="strategy", question=question, app_id=app_id, app_name="",
        text_resolved_title=title, domain="strategy", pc_ip="",
    )
    notes = _parse_kb_attached_notes(
        result.text_block or "", kb_domain="strategy", sources=result.sources,
        attached_ids=getattr(result, "attached_ids", None),
    ) if result.attached else []
    return result, [str(n.get("name") or "") for n in notes], notes


class EverydayWordsTests(unittest.TestCase):
    def check(self, cases):
        for row, question, app_id, title, want, word in cases:
            with self.subTest(row=row):
                result, names, notes = ask(question, app_id, title)
                self.assertIn(want, names, "the word search did not attach %r; it attached %r" % (want, names))
                card = next(n for n in notes if n.get("name") == want).get("card") or ""
                self.assertIn(word, card.lower(), "%r does not say %r" % (want, word))
                game = title or next((n.get("game_title") for n in notes if n.get("game_title")), "")
                reason = notice.no_close_match_reason(
                    ask_mode="strategy",
                    kb_attached=True,
                    kb_coverage_status="sections",
                    kb_domain="strategy",
                    kb_best_meaning=WEAK_MEANING,
                    kb_best_meaning_without_game_name=WEAK_MEANING,
                    kb_top_card_keyword_score=float(result.top_card_keyword_score or 0.0),
                    question=question,
                    kb_game_name=game,
                    kb_source_titles=tuple(str(n.get("name") or "") for n in notes),
                    kb_source_texts=tuple(str(n.get("card") or "") for n in notes),
                    check_every_word=bool(title),
                )
                self.assertEqual(reason, "", "the line would show over %r (%s)" % (want, reason))

    def test_left_4_dead_2_sentences(self):
        self.check(LEFT_4_DEAD_2_CASES)

    def test_other_games_sentences(self):
        self.check(OTHER_CASES)


if __name__ == "__main__":
    unittest.main()
