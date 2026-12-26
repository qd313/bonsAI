"""
Title: Compat topic router tests
Purpose: Pin what routes an Ask to the shared troubleshooting corpus, and what must not.
Used for: py_modules/backend/knowledge/compat_topic_router.py, decision D16.
Solves: The router trades precision for reach on purpose. That trade is only safe while the
        strategy side stays clean, so the false-positive direction needs a test, not a hope.
Does not: Test ranking or retrieval quality — only the routing decision.
"""

import json
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT / "py_modules") not in sys.path:
    sys.path.insert(0, str(REPO_ROOT / "py_modules"))

from backend.knowledge.compat_topic_router import (  # noqa: E402
    known_compat_topics,
    match_compat_corpus_topics,
    question_routes_only_by_load_order,
    question_targets_compat_corpus,
)
from backend.knowledge.knowledge_base_service import should_retrieve_knowledge  # noqa: E402
from script_loader import load_script  # noqa: E402

MAIN_QUESTIONS_FILE = load_script("kb_eval_fixture").MAIN_FIXTURE_NAME


def _all_questions():
    """Every question (the main file's, then each file's in tests/fixtures/kb_eval/) and the file of each id."""
    data = load_script("kb_eval_fixture").load_eval_fixture()
    return data["queries"], data["origins"]


def new_file_tip_row_problems(row, tips_by_id, topics):
    """What breaks the rule for a tip (compat) row that sits in a new question file; empty when it passes.

    A row that names a tip must name one that exists, with that tip's own topic; a row that names
    only a topic must name a topic the router knows. Whether the router reaches the sentence is
    not part of the rule: that is measured (scripts/measure_kb_floor_holdout.py), not pinned.
    """
    pattern_id = row.get("expect_pattern_id")
    topic = str(row.get("expect_topic") or "")
    if pattern_id not in (None, ""):
        tip = tips_by_id.get(int(pattern_id))
        if tip is None:
            return [f"{row['id']}: expect_pattern_id {pattern_id} is not a tip"]
        if tip["topic"] != topic:
            return [f"{row['id']}: tip {pattern_id} is about {tip['topic']!r}, not {topic!r}"]
    elif topic and topic not in topics:
        return [f"{row['id']}: expect_topic {topic!r} is not a topic the router knows"]
    return []


class CompatTopicRouterTests(unittest.TestCase):
    def test_every_corpus_topic_can_be_reached(self):
        """Drift guard. A tip sheet topic with no routing rule is content nobody can retrieve.

        This is the failure D16 was raised for, in miniature: eight anti-cheat tips shipped
        and no question could reach them. Adding a topic to the corpus without a rule here
        must fail a test rather than quietly ship dead cards.
        """
        patterns = json.loads(
            (REPO_ROOT / "data" / "kb" / "compat_patterns.json").read_text(encoding="utf-8")
        )
        corpus_topics = {str(p.get("topic") or "").strip() for p in patterns}
        corpus_topics.discard("")
        missing = sorted(corpus_topics - known_compat_topics())
        self.assertEqual(missing, [], f"corpus topics with no routing rule: {missing}")

    def test_plain_english_troubleshooting_now_routes(self):
        """The D16 headline: none of these reached the compat corpus before."""
        for question in (
            "I'm out of room and want my installs on the memory card instead",
            "the game only responds to the touchpad and ignores the sticks",
            "I can play alone but online kicks me out straight away",
            "my headset disconnects whenever anything else is plugged in",
            "my playstation 2 games run at half speed on the handheld",
            "playing from my desktop over wifi keeps hitching every few seconds",
        ):
            with self.subTest(question=question):
                should_run, domain = should_retrieve_knowledge(
                    use_local_knowledge_base=True,
                    ask_mode="speed",
                    question=question,
                    app_id="",
                    app_name="",
                )
                self.assertTrue(should_run)
                self.assertEqual(domain, "compat")

    def test_strategy_questions_do_not_route_to_troubleshooting(self):
        """Every one of these fired before word-boundary matching went in.

        "lan" matched inside "plants", "plane" and "island"; "motion aim" matched Red Dead's
        slow-motion aiming. A strategy Ask answered with a networking tip is worse than no
        tip at all, so these are pinned by example rather than by rule.
        """
        for question in (
            "the biome with all the sticky plants keeps killing my run",
            "I can't pass the plane lessons in the desert",
            "the tropical island chapter feels like a different game, what do I keep",
            "the slow-motion aiming barely lasts, how do I get more of it",
            "the big lizard in the cave rolls into a ball and I can't hurt it",
            "which god's gifts should I take for a spear run",
        ):
            with self.subTest(question=question):
                self.assertFalse(question_targets_compat_corpus(question))

    def test_lan_does_not_match_inside_a_longer_word(self):
        """Word-boundary matching went in for the *start* of a term, not the end.

        "lan" still matched inside "land", "language" and "lane" -- a Paper Mario question
        ending "...right before they land" was routed as a network problem (found 2026-09-26).
        Fixed by requiring a word boundary on both sides of this one term; the suffix-matching
        other rules rely on ("upscal" reaching "upscaling") is untouched.
        """
        for question in (
            "they land",
            "check the language settings",
            "which lane is that",
        ):
            with self.subTest(question=question):
                self.assertNotIn("network", match_compat_corpus_topics(question))
        for question in (
            "set up a lan party",
            "play over lan",
        ):
            with self.subTest(question=question):
                self.assertIn("network", match_compat_corpus_topics(question))

    def test_a_weak_topic_alone_does_not_route(self):
        """"Deck" and "crash" are ordinary words in a game question."""
        self.assertEqual(match_compat_corpus_topics("how do I beat this boss on my deck"), ["deck"])
        self.assertFalse(question_targets_compat_corpus("how do I beat this boss on my deck"))
        self.assertFalse(question_targets_compat_corpus("the boss crashes into me and I die"))
        # But a weak topic riding alongside a real one is fine.
        self.assertTrue(question_targets_compat_corpus("proton crash on my deck"))

    def test_crash_and_linux_route_alone_with_no_game_in_context(self):
        """Reproduced on the tip: with nothing running, plain crash sentences hit nothing.

        "my game keeps crashing" has no boss to blame the word on. Once there is no running
        game and none named in the question, "crash" and "linux" stop needing a second,
        stronger topic alongside them.
        """
        for question in (
            "my game keeps crashing",
            "my game wont launch",
            "black screen when i start the game",
            "game keeps crashing on my steam deck",
        ):
            with self.subTest(question=question):
                self.assertTrue(question_targets_compat_corpus(question, game_in_context=False))

    def test_crash_stays_weak_with_a_game_in_context(self):
        """The moment a game is running, "crash" goes back to meaning what a boss does."""
        self.assertFalse(
            question_targets_compat_corpus("the boss crashes into me and I die", game_in_context=True)
        )
        self.assertFalse(
            question_targets_compat_corpus("how do I beat this boss on my deck", game_in_context=False)
        )

    def test_deck_stays_weak_even_with_no_game_in_context(self):
        """"deck" is excluded from the no-game exception -- it is too ordinary a word.

        Heat is the one thing that says which deck is meant: see test_deck_runs_hot.py."""
        self.assertFalse(question_targets_compat_corpus("what should I cut from my deck", game_in_context=False))

    def test_question_targets_compat_corpus_default_matches_old_behaviour(self):
        """No caller has to pass the new argument for existing behaviour to hold."""
        self.assertFalse(question_targets_compat_corpus("my game keeps crashing"))

    def test_should_retrieve_knowledge_routes_plain_crash_with_no_game_running(self):
        """The gate that actually decides whether an Ask reaches the compat corpus."""
        for question in (
            "my game keeps crashing",
            "my game wont launch",
            "black screen when i start the game",
            "game keeps crashing on my steam deck",
        ):
            with self.subTest(question=question):
                should_run, domain = should_retrieve_knowledge(
                    use_local_knowledge_base=True,
                    ask_mode="speed",
                    question=question,
                    app_id="",
                    app_name="",
                )
                self.assertTrue(should_run)
                self.assertEqual(domain, "compat")

    def test_should_retrieve_knowledge_keeps_crash_weak_with_a_running_game(self):
        """A crash sentence behaves exactly as it did before when a game is running."""
        should_run, domain = should_retrieve_knowledge(
            use_local_knowledge_base=True,
            ask_mode="speed",
            question="my game keeps crashing",
            app_id="440",
            app_name="Team Fortress 2",
        )
        # Speed mode with a game running still reaches the strategy corpus (D17) -- the point
        # under test is that it is *not* "compat", i.e. the weak "crash" topic did not fire
        # on its own just because a game happens to be running.
        self.assertTrue(should_run)
        self.assertEqual(domain, "strategy")

    def test_should_retrieve_knowledge_keeps_crash_weak_with_a_named_title(self):
        """A game named in the question (D19) counts as a game in context too."""
        should_run, domain = should_retrieve_knowledge(
            use_local_knowledge_base=True,
            ask_mode="speed",
            question="my game keeps crashing",
            app_id="",
            app_name="",
            text_resolved_title="Team Fortress 2",
        )
        self.assertTrue(should_run)
        self.assertEqual(domain, "strategy")

    def test_plain_words_reach_their_subject(self):
        """Ordinary phrasing for symptoms the rules previously only knew by their jargon name.

        "stutter" replaces "frame rate drop", "vibrat(ing)" replaces "haptic", "torn" replaces
        "tearing", "cant find" replaces "subnet", and the contraction "isnt working" replaces
        the already-plain "not working" that only matched its own spelling.
        """
        cases = {
            "performance": "why does my game stutter after a few minutes",
            "steam_input": "my controller isnt working after i reconnect it",
            "display": "the screen looks torn when i turn my character quickly",
            "controller": "the controller keeps vibrating way more than i want it to",
            "network": "my computer and my deck cant find each other on the wifi",
        }
        for subject, question in cases.items():
            with self.subTest(subject=subject, question=question):
                self.assertIn(subject, match_compat_corpus_topics(question))

    def test_plain_words_do_not_reopen_the_substring_bug(self):
        """The new terms must not fire on ordinary sentences that merely contain their letters.

        This is the same class of bug the module docstring warns about ("lan" inside
        "plants"): a plain new term is only safe if it needs a second word, or if the word
        itself never means anything else in a gaming sentence.
        """
        for question in (
            "the fight moves so slowly it feels like a cutscene",
            "my favorite outfit for this run is the one with the torn cape",
            "I got so far off course I couldn't find my way back to camp",
        ):
            with self.subTest(question=question):
                self.assertFalse(question_targets_compat_corpus(question))

    def test_apostrophes_survive_normalization(self):
        """A rule written as `cant see` has to match a question written `can't see`.

        Spacing the apostrophe instead of dropping it produced `can t see`, which silently
        killed two rules that read as though they worked.
        """
        self.assertTrue(
            question_targets_compat_corpus(
                "the handheld can't see the computer running the model on my home wifi"
            )
        )

    def test_router_is_additive_not_a_replacement(self):
        """The original phrase gate still routes what it always routed."""
        for question in ("why is my game crashing proton issue", "deck sleep resume black screen"):
            with self.subTest(question=question):
                self.assertTrue(
                    should_retrieve_knowledge(
                        use_local_knowledge_base=True,
                        ask_mode="speed",
                        question=question,
                        app_id="",
                        app_name="",
                    )[0]
                )

    def test_knowledge_base_off_still_wins(self):
        should_run, domain = should_retrieve_knowledge(
            use_local_knowledge_base=False,
            ask_mode="speed",
            question="I'm out of room and want my installs on the memory card",
            app_id="",
            app_name="",
        )
        self.assertFalse(should_run)
        self.assertEqual(domain, "")

    def test_empty_and_junk_questions_route_nowhere(self):
        for question in ("", "   ", "!!!", "hello"):
            with self.subTest(question=question):
                self.assertFalse(question_targets_compat_corpus(question))

    def test_measured_reach_on_the_drafted_intents(self):
        """The number D16 was decided on, pinned so a rule edit cannot quietly undo it.

        Holdout compat intents were not read while the rules were written — they are the
        blind check. The misses are named here rather than patched for, all the same
        shape: a symptom described without naming any troubleshooting term. V2-C-04 sits
        in tune; V2-BLIND-H19 and V2-BLIND-H55 (both written blind under D37 — H19 in the
        first batch, H55 in the second) sit in holdout — rewording any of them until it
        routes would tune it against the router and undo the blindness it exists to
        provide, so the misses are recorded instead.

        The router reaches a question that names a troubleshooting term and not one that
        only describes the symptom. That is the D16 gate working as specified and is a
        real reach limit, filed on the roadmap rather than patched here.

        **The V2-W2-SYM rows are the wave-two blind batch (D85).** Twenty-four sentences
        for twelve everyday problems, written by someone who had not read the tips or
        these rules. Sixteen of the twenty-four miss. Measured either side of the wave-two
        routing and tip work: 6 of 24 reached before it, 8 of 24 after — so widening the
        rules with plainly-worded terms bought two rows, and the shape of the rules is
        what limits the rest. The two that were bought are V2-W2-SYM-08 (stutter) and
        V2-W2-SYM-15 (a torn picture).

        **Plan 100 lane T then added plain words on purpose** (the second opinion of 2026-10-24
        asked for words, not a cut-off): the counts asserted below are after that work, and the
        class PlainProblemWordsRouteTests pins each word added. V2-BLIND-H55 was left alone.

        The clearest single case is V2-BLIND-H55, *"the game drops me back to the library
        a few minutes in"*. That is the exact crash symptom the wave-two tips were
        rewritten to describe, and the question still does not route, because the rule
        wants the word "crash" and the person did not say it. **Do not fix that by adding
        this sentence as a term** — it is a blind row and tuning against it spends it.
        """
        queries, origins = _all_questions()
        # The exact lists below name rows of the main file. A row from a new file in
        # tests/fixtures/kb_eval/ is held to the rule in NewFileTipRowsRuleTests, not added here.
        compat = [q for q in queries if q["domain"] == "compat" and origins[q["id"]] == MAIN_QUESTIONS_FILE]
        strategy = [q for q in queries if q["domain"] == "strategy"]

        holdout = [q for q in compat if q["split"] == "holdout"]
        missed_holdout = [
            q["id"] for q in holdout if not question_targets_compat_corpus(q["query"])
        ]
        self.assertEqual(
            missed_holdout,
            [
                "V2-BLIND-H19",
                "V2-BLIND-H55",
                # The wave-two blind batch, with a game running. Nineteen of its twenty-four rows
                # reach (plan 100 lane T added the plain words for black screens, no-space
                # messages, sound on the TV and menus on a TV: SYM-05, -06, -12, -14 and -23 now
                # reach, on top of -08, -11, -13, -15, -17, -18, -21 and -24; lane M1 then made the
                # four crash sentences, SYM-01 to -04, route with a game in context too; plan 102
                # lane H added the words for finding the PC: SYM-19 and -20 now reach).
                "V2-W2-SYM-07",
                "V2-W2-SYM-09",
                "V2-W2-SYM-10",
                "V2-W2-SYM-16",
                "V2-W2-SYM-22",
            ],
        )

        # With nothing running -- the Deck check -- the weak "crash" topic routes alone, and the
        # four crash sentences now reach with a game running as well, so both modes read nineteen
        # of the twenty-four. The five that miss are
        # choppy/laggy (-07), buttons (-09, -10), the picture ripping (-16) and an update that sits there (-22).
        missed_with_nothing_running = [
            q["id"]
            for q in holdout
            if not question_targets_compat_corpus(q["query"], game_in_context=False)
        ]
        self.assertEqual(
            missed_with_nothing_running,
            [
                "V2-BLIND-H19",
                "V2-BLIND-H55",
                "V2-W2-SYM-07",
                "V2-W2-SYM-09",
                "V2-W2-SYM-10",
                "V2-W2-SYM-16",
                "V2-W2-SYM-22",
            ],
        )

        missed_tune = [
            q["id"]
            for q in compat
            if q["split"] == "tune" and not question_targets_compat_corpus(q["query"])
        ]
        self.assertEqual(missed_tune, ["V2-C-04"])

        false_positives = [
            q["id"] for q in strategy if question_targets_compat_corpus(q["query"])
        ]
        self.assertEqual(false_positives, [])


class NewFileTipRowsRuleTests(unittest.TestCase):
    """A new question file's tip rows pass by rule: nothing is added to the exact lists above.

    The lists pin the misses of the older, blind rows so a rule edit cannot quietly move them. A
    new file's tip rows have no such history, so they are held to two rules instead: every
    strategy row of every file stays off the troubleshooting corpus (that check covers all files
    above), and a tip row names a tip or topic that exists (below). A new row the router does not
    reach is allowed and is reported by the measuring script, never added to a list here.
    """

    TIPS = {
        int(t["pattern_id"]): t
        for t in json.loads((REPO_ROOT / "data" / "kb" / "compat_patterns.json").read_text(encoding="utf-8"))
    }

    def test_every_tip_row_in_a_new_file_names_a_tip_or_topic_that_exists(self):
        queries, origins = _all_questions()
        problems = [
            p
            for q in queries
            if q["domain"] == "compat" and origins[q["id"]] != MAIN_QUESTIONS_FILE
            for p in new_file_tip_row_problems(q, self.TIPS, known_compat_topics())
        ]
        self.assertEqual(problems, [])

    def test_the_rule_passes_a_row_that_names_its_tip_and_the_tips_own_topic(self):
        tip_id, tip = next(iter(self.TIPS.items()))
        row = {"id": "N-1", "expect_pattern_id": tip_id, "expect_topic": tip["topic"]}
        self.assertEqual(new_file_tip_row_problems(row, self.TIPS, known_compat_topics()), [])
        self.assertEqual(new_file_tip_row_problems({"id": "N-2"}, self.TIPS, known_compat_topics()), [])

    def test_the_rule_refuses_a_tip_that_does_not_exist_or_a_topic_that_does_not_match(self):
        tip_id, tip = next(iter(self.TIPS.items()))
        topics = known_compat_topics()
        missing = {"id": "N-3", "expect_pattern_id": 999999, "expect_topic": tip["topic"]}
        wrong_topic = {"id": "N-4", "expect_pattern_id": tip_id, "expect_topic": "not-a-topic"}
        unknown_topic = {"id": "N-5", "expect_topic": "not-a-topic"}
        for row in (missing, wrong_topic, unknown_topic):
            with self.subTest(row=row["id"]):
                self.assertEqual(len(new_file_tip_row_problems(row, self.TIPS, topics)), 1)


class PlainProblemWordsRouteTests(unittest.TestCase):
    """Plan 100 lane T: the plain words people type for the five problems the tip sheet covers.

    Of 24 plain problem sentences written blind on 2026-09-07, 8 reached any tip. The rules wanted
    "crash", "blank", "storage" -- jargon -- where people say "closes on its own", "goes black",
    "no space left". Each case below is one rule added for that, written in other words than the
    blind sentences so no blind row is spent. Words only: no floor and no cut-off moved.
    """

    # topic -> questions that must reach it. Crash cases are asked with nothing running, the way
    # the weak "crash" topic is allowed to route alone (see question_targets_compat_corpus).
    CASES = {
        "crash": (
            "my game keeps quitting on me",
            "the game quits and I am back at the home screen",
            "game keeps quiting",
            "my game closes on its own",
            "the game is closing by itself",
            "the game just shut itself off",
            "my game shuts off in the middle of playing",
            "the game shut off again",
            "something dumps me back at the home screen",
            "my game wont open",
            "the game wont even start",
            "the game doesnt open anymore",
            "the game will not start",
            "nothing happens when i launch the game",
        ),
        "storage": (
            "not enough space left to install a new game",
            "there isnt enough space for another game",
            "no space left on it for a new game",
            "it says no space left when i install",
            "i cant install anything because of space",
        ),
        "display": (
            "the screen goes black when the game opens",
            "my screen turns black",
            "the screen went black",
            "the screen stays black",
            "the screen turns completely black",
            "the menus sit off the edge on the tv",
            "tv menus are hard to read",
            "the menus are in the wrong spot on the television",
            "the tv cuts off the edge of the picture",
            "the television is cutting off the edge of the menus",
        ),
        "audio": (
            "sound comes out of the tv speakers",
            "my headphones are plugged in but it plays on the speakers instead of headphones",
            "the sound is coming out of the tv",
        ),
    }

    def test_each_plain_phrase_reaches_its_topic_with_nothing_running(self):
        for topic, questions in self.CASES.items():
            for question in questions:
                with self.subTest(topic=topic, question=question):
                    self.assertIn(topic, match_compat_corpus_topics(question))
                    self.assertTrue(question_targets_compat_corpus(question, game_in_context=False))

    def test_a_game_closing_on_its_own_reaches_the_tips_at_the_gate_with_nothing_running(self):
        """The Deck's level: the Ask gate routes it to the tip sheet, not the strategy notes."""
        for question in (
            "game keeps closing on its own",
            "it says there is no space left",
            "the screen goes black when I open it",
        ):
            with self.subTest(question=question):
                gate = should_retrieve_knowledge(
                    use_local_knowledge_base=True, ask_mode="speed", question=question, app_id="", app_name=""
                )
                self.assertEqual(gate, (True, "compat"))

    def test_the_word_storage_alone_is_not_a_full_drive(self):
        """Portal 2's Weighted Storage Cube is not the Deck's storage.

        The single word "storage" used to route, so these two strategy questions were answered
        with a storage-full tip. It now needs a second word that says the drive is the subject.
        """
        for question in (
            "What is the weighted storage cube used for?",
            "storage cube button",
            "where do I find the storage cube in chamber 4",
        ):
            with self.subTest(question=question):
                self.assertNotIn("storage", match_compat_corpus_topics(question))
                self.assertFalse(question_targets_compat_corpus(question))
                self.assertFalse(question_targets_compat_corpus(question, game_in_context=False))

    def test_storage_with_a_word_about_the_drive_still_routes(self):
        for question in (
            "storage full cant install anything else",
            "my internal storage is full",
            "how much free storage do I need",
            "storage space is running out",
            "no storage left on the deck",
            "can I put the storage on an sd card",
            "storage drive is almost full",
            "storage microsd keeps unmounting",
            "not enough storage to install a 40 gb game",
            "I am out of storage",
        ):
            with self.subTest(question=question):
                self.assertIn("storage", match_compat_corpus_topics(question))
                self.assertTrue(question_targets_compat_corpus(question))

    def test_questions_that_are_not_problems_still_do_not_route(self):
        for question in (
            "how do I beat the boss",
            "what should I build first",
            "thank you very much",
            "I do not have enough space in my backpack for the sword",
            "the pause menu has an option for the sound of the sword",
        ):
            with self.subTest(question=question):
                self.assertFalse(question_targets_compat_corpus(question))
                self.assertFalse(question_targets_compat_corpus(question, game_in_context=False))

    def test_a_crash_phrase_stays_weak_with_a_game_running(self):
        """Without the word "game" beside it, closing on its own is still scenery (a gate, a timer).
        The sentences that name the game closing or not opening route either way: see
        test_a_game_that_closes_or_wont_open_reaches_the_tips_even_with_a_game_in_context."""
        for question in (
            "the gate closes on its own after ten seconds so run through",
            "the gate shut itself behind me and now I cannot get out",
            "nothing happens when I launch the rocket",
            "nothing happens when I launch it",
            "something dumps me back at the home screen",
        ):
            with self.subTest(question=question):
                self.assertFalse(question_targets_compat_corpus(question, game_in_context=True))

    def test_a_game_that_closes_or_wont_open_reaches_the_tips_even_with_a_game_in_context(self):
        """Deck bug P100-TIPS-01: in a chat about Hollow Knight, "my game keeps closing on its own"
        got three Hollow Knight notes and no crash tip, because the chat's own game counted as a
        game named. A sentence that says the game closes, quits or will not open cannot be a
        strategy question, so it routes whether or not a game is in context."""
        for question in (
            "my game keeps closing on its own",
            "the game wont even open",
            "when I try to launch the game nothing happens at all",
            "the game keeps quitting on me",
            "the game just shut itself off",
            "my game shuts off in the middle of playing",
            "the game will not start",
        ):
            with self.subTest(question=question):
                self.assertIn("crash", match_compat_corpus_topics(question))
                self.assertTrue(question_targets_compat_corpus(question, game_in_context=True))
                self.assertTrue(question_targets_compat_corpus(question, game_in_context=False))

    def test_the_gate_sends_a_closing_game_to_the_tips_in_a_chat_about_a_game(self):
        """The Deck's level: Hollow Knight is the chat's game, nothing is running, and the Ask
        gate must say "compat" (it said "strategy" and the log read "using the chat's own game")."""
        for question in ("my game keeps closing on its own", "the game wont even open"):
            with self.subTest(question=question):
                for kwargs in (
                    {"text_resolved_title": "Hollow Knight"},
                    {"app_id": "367520", "app_name": "Hollow Knight"},
                ):
                    gate = should_retrieve_knowledge(
                        use_local_knowledge_base=True,
                        ask_mode="speed",
                        question=question,
                        **{"app_id": "", "app_name": "", **kwargs},
                    )
                    self.assertEqual(gate, (True, "compat"))

    def test_strategy_sentences_with_the_bare_crash_word_stay_weak_with_a_game_in_context(self):
        for question in (
            "crashed into the wall on the last lap",
            "my run keeps crashing out at the boss",
            "the boss crashes into me and I die",
            "the black screen of death boss fight",
        ):
            with self.subTest(question=question):
                self.assertFalse(question_targets_compat_corpus(question, game_in_context=True))

    def test_finding_a_pc_on_the_network_reaches_the_network_tip_with_nothing_running_and_with_a_game(self):
        """Plan 102 lane H: tip 167 answers a Deck that cannot find its PC, so the words route now.

        The Deck check (P102-FINDPC-01): "cant find my pc on the network" with nothing running
        reaches the network topic, and so does the same sentence in a chat about a game.
        """
        for question in (
            "cant find my pc on the network",
            "it won't show my computer in the list even though they're both connected to the same home network",
            "the deck cannot find my computer",
            "deck and pc on the same network but it can't find the pc",
        ):
            for game in (False, True):
                with self.subTest(question=question, game_in_context=game):
                    self.assertIn("network", match_compat_corpus_topics(question))
                    self.assertTrue(question_targets_compat_corpus(question, game_in_context=game))

    def test_the_new_network_words_do_not_catch_game_questions(self):
        for question in (
            "how do I beat the boss",
            "what should I build first",
            "thank you very much",
            "cant find the pcsx2 bios file",
            "I can't find my computer terminal in the base, where is it",
            "can't find the pc version of this quest item",
            "where do I find the best pc build for this class",
            "who is on the same team as me",
        ):
            with self.subTest(question=question):
                self.assertNotIn("network", match_compat_corpus_topics(question))


class ModsRoutingTests(unittest.TestCase):
    """Plan 103 lane G1: a question about setting up or fixing mods reaches the mods tips.

    The Deck check (P103-MODS-TIPS-01): with nothing running, "how do I set up mods for Skyrim on
    my Deck" attaches a tip from the mods topic. The router decides whether the tip sheet is searched
    at all, so this is the level that fails without the words.

    No bare "mod" is a rule: it matches the start of "model" and "modern" (_term_matches checks a
    boundary only before a term). "mod " with its trailing space is the exact word, the same trick the
    "lan " rule uses. Weapon and armour "mods" are game items in Fallout 4, Cyberpunk and Warframe, so
    "mods" alone never routes either; it needs a word about setting up, a manager or the Deck.
    """

    ROUTING_QUESTIONS = (
        "how do I set up mods for Skyrim on my Deck",
        "how do I install mods on my steam deck",
        "where do Stardew Valley mods go",
        "my game crashes since I added a mod",
        "how do I use r2modman on the Deck",
        "which mod manager should I use",
        "what is a script extender",
        "do I need Mod Organizer 2 or Vortex for Cyberpunk",
        "how do I load BepInEx under Proton",
        "what does SMAPI do",
        "my mods stopped working after the update",
        "what load order should my Skyrim mods be in",
        "can I use mods in a game with anti-cheat",
        "is there a way to add mods from the steam workshop",
    )

    NOT_ROUTING_QUESTIONS = (
        "which weapon mods should I use on the pistol",
        "what do the armor mods do in this game",
        "my mod slot is full, what can I swap out",
        "which model should I run on the Deck",
        "the modern town questline will not start, what do I do",
        "a modest start is fine, what should I build first",
        "how do I beat the boss",
        "what is the best build for this class",
        "how do I unlock the workshop bench in the base",
        "the vortex ability keeps missing the boss, how do I aim it",
    )

    def test_each_mods_question_reaches_the_mods_topic_with_a_game_and_without(self):
        for question in self.ROUTING_QUESTIONS:
            for game in (False, True):
                with self.subTest(question=question, game_in_context=game):
                    self.assertIn("mods", match_compat_corpus_topics(question))
                    self.assertTrue(question_targets_compat_corpus(question, game_in_context=game))

    def test_item_mods_models_and_modern_do_not_reach_the_mods_topic(self):
        for question in self.NOT_ROUTING_QUESTIONS:
            with self.subTest(question=question):
                self.assertNotIn("mods", match_compat_corpus_topics(question))

    def test_the_deck_check_sentence_is_a_compat_question_at_the_gate(self):
        should_run, domain = should_retrieve_knowledge(
            use_local_knowledge_base=True,
            ask_mode="speed",
            question="how do I set up mods for Skyrim on my Deck",
            app_id="",
            app_name="",
        )
        self.assertTrue(should_run)
        self.assertEqual(domain, "compat")


class LoadOrderOnlyRoutingTests(unittest.TestCase):
    """Plan 107, lane KD: telling a question the phrase "load order" alone sent to the tips from one
    that other words sent there too. The mod lookup reads this; the routing itself is unchanged."""

    ONLY_THE_PHRASE = (
        "skyrim load order for Alternate Start - Live Another Life",
        "what is the load order for Requiem",
        "armorsmith extended load orders",
    )
    ROUTED_ANYWAY = (
        "what load order should my Skyrim mods be in",
        "how do I set up mods for Skyrim on my Deck, and in what load order",
        "SKSE crashes, load order for Alternate Start",
        "my game keeps crashing since I changed the load order",
    )
    NOT_ROUTED = (
        "how do I beat the boss",
        "which weapon mods should I use on the pistol",
        "the load of the order of battle in this level",
    )

    def test_a_question_only_the_phrase_sends_to_the_tips_is_recognised(self):
        for question in self.ONLY_THE_PHRASE:
            for game in (False, True):
                with self.subTest(question=question, game_in_context=game):
                    self.assertTrue(question_routes_only_by_load_order(question, game_in_context=game))

    def test_a_question_other_words_also_send_to_the_tips_is_not(self):
        for question in self.ROUTED_ANYWAY[:3]:
            for game in (False, True):
                with self.subTest(question=question, game_in_context=game):
                    self.assertFalse(question_routes_only_by_load_order(question, game_in_context=game))

    def test_a_crash_word_counts_as_a_second_reason_only_with_no_game_in_context(self):
        question = self.ROUTED_ANYWAY[3]
        self.assertFalse(question_routes_only_by_load_order(question, game_in_context=False))
        self.assertTrue(question_routes_only_by_load_order(question, game_in_context=True))

    def test_a_question_that_is_not_routed_at_all_is_not_load_order_only(self):
        for question in self.NOT_ROUTED:
            with self.subTest(question=question):
                self.assertFalse(question_targets_compat_corpus(question))
                self.assertFalse(question_routes_only_by_load_order(question))


if __name__ == "__main__":
    unittest.main()
