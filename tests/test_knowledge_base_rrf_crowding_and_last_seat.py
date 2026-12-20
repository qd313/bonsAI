"""Title: Knowledge base: the crowding cap and the last attached seat in the blend

Purpose: Pin the two rules that decide which notes keep their place after the word and meaning searches are blended. The crowding cap holds a note only the meaning search found to place five or better, with the first-pick switch and the old formula (switch off) kept honest. The last seat lets the note closest in meaning take the last seat that attaches, never the first place, and never a tip, a starting-out note or a note below the trusted level.
Used for: backend/knowledge/knowledge_base_service.py (_fuse_cards_by_rrf(), CROWDING_CAP_ON, CROWDING_FIRST_PICK_ON, CROWDING_LAST_SEAT_ON).
Solves: The last-seat tests build their cards with the crowding tests' card maker, so the two classes live in one file instead of one importing the other's tests.
Does not: Need the seed library or an embedding model.
"""

import unittest
from unittest import mock
from backend.knowledge.knowledge_base_service import KnowledgeCard, _fuse_cards_by_rrf
from backend.knowledge import knowledge_base_service as kb_service


class RrfCrowdingTests(unittest.TestCase):
    """Plans 103 and 104, lane R1: a long word list must not crowd out a note found only by meaning.

    A note the word search did not return takes a place in the word list: one past its end. With
    ``CROWDING_CAP_ON`` a note the MEANING search found is capped at
    MEANING_FOUND_WORD_PLACE_CEILING (5); one pulled in by a kind word or a routed topic is not,
    and neither is a generic "Starting out in <game>" note unless the question asks how to start.
    Without the cap, a ten-long word list put a missed note at place 11, and a stray-word hit in
    9th place earned almost the same credit as a miss. The older blend tests use five notes or
    fewer; these use long word lists. Each test says whether it wants the switch on (the default
    here, so the cap's own rules are what is read) or off (``cap=False``: the blend as it was).
    """

    @staticmethod
    def _card(section_id: int, name: str) -> KnowledgeCard:
        return KnowledgeCard(
            section_id, 2, "Game", "area", name, f"card {name}", "", "", None, None, "fallback"
        )

    @staticmethod
    def _unit(similarity: float) -> list[float]:
        """A vector whose cosine with the query [1, 0] is exactly ``similarity``."""
        return [similarity, (1.0 - similarity * similarity) ** 0.5]

    def _fuse(self, words, vectors, *, cap=True, first_pick=False, top_k, **kwargs):
        with mock.patch.object(kb_service, "CROWDING_CAP_ON", cap), mock.patch.object(
            kb_service, "CROWDING_FIRST_PICK_ON", first_pick
        ):
            fused = _fuse_cards_by_rrf(words, [1.0, 0.0], vectors, top_k=top_k, **kwargs)
        return [c.name for c in fused]

    def _crowded_pool(self):
        """Ten word hits, W1 first, and one note M that only the meaning search finds.

        Meaning order: M, then W9 (the stray-word hit in 9th place), then W1 and the other word hits.
        Without the cap W9 outranks M: its word credit (9th place) beats M's missed place (11th).
        """
        words = [self._card(i, f"W{i}") for i in range(1, 11)]
        meaning_only = self._card(99, "M")
        sims = {99: 0.99, 9: 0.98, 1: 0.97}
        for i in (2, 3, 4, 5, 6, 7, 8, 10):
            sims[i] = 0.90 - 0.01 * i
        vectors = {sid: self._unit(s) for sid, s in sims.items()}
        return words, meaning_only, vectors

    def _order(self, words, meaning_only, vectors, *, cap=True, **kwargs):
        return self._fuse(words, vectors, cap=cap, top_k=11, recall_cards=[meaning_only], **kwargs)

    def test_the_cap_puts_a_meaning_found_note_no_further_back_than_place_five(self):
        self.assertEqual(kb_service.MEANING_FOUND_WORD_PLACE_CEILING, 5)

    def test_the_cap_ships_switched_off(self):
        """Plan 104 lane R1 measured three versions on 2026-11-15 (the cap with the "Starting out"
        rule; the older demotion alone; both) against a library of 917 notes. None met the
        landing rule (no question loses its right note, "No close match" shows on no new
        question): the cap gains 14 and loses 7 on the search test, 17 and 21 on the plugin's own
        search. So it ships off, and the maintainer decides with the table. A change to this
        line is a change to what a player sees: re-measure first."""
        self.assertFalse(kb_service.CROWDING_CAP_ON)
        self.assertFalse(kb_service.DEMOTE_STARTING_OUT_NOTES)

    def test_with_the_switch_off_the_blend_is_the_old_formula_exactly(self):
        """A bigger pool than the hand-built ones, checked against the blend as it was before this
        work: every note the word search missed sits one past the end of the word list, whatever
        found it. Left to the real switch (off), the order must match this reference."""
        import random

        rng = random.Random(104)
        words = [self._card(i, f"W{i}") for i in range(1, 13)]
        recalled = [self._card(100 + j, f"M{j}") for j in range(4)]
        pool = words + recalled
        vectors = {c.section_id: self._unit(rng.uniform(0.2, 0.99)) for c in pool}
        by_similarity = sorted(
            range(len(pool)), key=lambda i: (-vectors[pool[i].section_id][0], i)
        )
        scores = [0.0] * len(pool)
        for i in range(len(pool)):
            place = i + 1 if i < len(words) else len(words) + 1
            scores[i] += kb_service.RRF_W_FTS / (kb_service.RRF_K + place)
        for vec_rank, i in enumerate(by_similarity, start=1):
            scores[i] += kb_service.RRF_W_VEC / (kb_service.RRF_K + vec_rank)
        expected = [pool[i].name for i in sorted(range(len(pool)), key=lambda i: (-scores[i], i))]
        with mock.patch.object(kb_service, "DEMOTE_STARTING_OUT_NOTES", False):
            got = [
                c.name
                for c in _fuse_cards_by_rrf(
                    words, [1.0, 0.0], vectors, top_k=16, recall_cards=recalled,
                    meaning_found_ids={c.section_id for c in recalled}, question="how to get double jump",
                )
            ]
        self.assertEqual(got, expected)

    def test_without_the_cap_a_ninth_place_stray_word_hit_outranks_a_meaning_only_note(self):
        words, meaning_only, vectors = self._crowded_pool()
        order = self._order(words, meaning_only, vectors, cap=False)
        self.assertLess(order.index("W9"), order.index("M"))

    def test_with_the_switch_off_naming_the_meaning_found_notes_changes_nothing(self):
        """Off is off: the third argument the plugin passes is read only when the switch is on."""
        words, meaning_only, vectors = self._crowded_pool()
        orders = [
            self._order(words, meaning_only, vectors, cap=False, meaning_found_ids=found)
            for found in (None, set(), {99})
        ]
        self.assertEqual(orders[0], orders[1])
        self.assertEqual(orders[0], orders[2])

    def test_a_meaning_only_note_outranks_a_ninth_place_stray_word_hit(self):
        words, meaning_only, vectors = self._crowded_pool()
        for found in (None, {99}):  # left out (the search test) and named by the plugin
            with self.subTest(meaning_found_ids=found):
                order = self._order(words, meaning_only, vectors, meaning_found_ids=found)
                self.assertLess(order.index("M"), order.index("W9"))

    def test_an_exact_first_place_word_match_stays_first(self):
        # W1 is the best word hit and a strong meaning hit; M has no word credit at all.
        words, meaning_only, vectors = self._crowded_pool()
        vectors[1] = self._unit(0.995)
        self.assertEqual(self._order(words, meaning_only, vectors)[0], "W1")

    def test_a_word_list_of_four_or_fewer_blends_exactly_as_before(self):
        for hits in (3, 4):
            with self.subTest(hits=hits):
                words = [self._card(i, f"W{i}") for i in range(1, hits + 1)]
                meaning_only = self._card(99, "M")
                vectors = {99: self._unit(0.99)}
                for i in range(1, hits + 1):
                    vectors[i] = self._unit(0.9 - 0.05 * i)
                self.assertEqual(
                    self._order(words, meaning_only, vectors),
                    self._order(words, meaning_only, vectors, cap=False),
                )

    def test_the_cap_does_not_hide_a_card(self):
        # Only the credit changes; every card is still in the pool and can still be shown.
        words, meaning_only, vectors = self._crowded_pool()
        order = self._order(words, meaning_only, vectors)
        self.assertEqual(len(order), 11)
        self.assertEqual(sorted(order), sorted([c.name for c in words] + ["M"]))

    def test_a_kind_pulled_note_is_not_lifted(self):
        """The Hydra shape: "Enemy Hydra jets" is the top word match and the top meaning match
        (W1). A note the kind word "level" pulled in (K, marked preferred, a weak meaning match)
        arrives in authoring order and was lifted ahead of it, taking first place."""
        words = [self._card(i, f"W{i}") for i in range(1, 15)]
        kind_pulled = self._card(100, "K")
        sims = {1: 0.82, 100: 0.50}
        for i in range(2, 15):
            sims[i] = 0.70 - 0.01 * i
        vectors = {sid: self._unit(s) for sid, s in sims.items()}
        kwargs = dict(recall_cards=[kind_pulled], preferred_ids={100}, meaning_found_ids=set())
        self.assertEqual(self._fuse(words, vectors, top_k=15, **kwargs)[0], "W1")
        # The same card, if it were named as found by meaning, is the one the cap lifts.
        lifted = self._fuse(
            words, vectors, top_k=15, recall_cards=[kind_pulled], preferred_ids={100},
            meaning_found_ids={100},
        )
        self.assertEqual(lifted[0], "K")

    def test_a_topic_pulled_tip_is_not_lifted(self):
        """The D22 shape: the question says "windows" outright, so three windows tips are word
        hits (W2 to W4, behind the crash tip W1). Four tips from the routed topic (T1 to T4,
        preferred, not word hits) must not jump the word list and push them out."""
        words = [self._card(i, f"W{i}") for i in range(1, 31)]
        topic_tips = [self._card(200 + j, f"T{j}") for j in range(1, 5)]
        sims = {1: 0.90, 4: 0.85, 3: 0.84, 2: 0.83}
        for n, i in enumerate((5, 6, 7, 8)):
            sims[i] = 0.82 - 0.01 * n
        for j, tip in enumerate(topic_tips):
            sims[tip.section_id] = 0.70 - 0.01 * j
        for i in range(9, 31):
            sims[i] = 0.50 - 0.001 * i
        vectors = {sid: self._unit(s) for sid, s in sims.items()}
        order = self._fuse(
            words, vectors, top_k=8, recall_cards=topic_tips,
            preferred_ids={tip.section_id for tip in topic_tips}, meaning_found_ids=set(),
        )
        self.assertEqual(set(order[:4]), {"W1", "W2", "W3", "W4"})

    def _starting_out_pool(self, starting_name: str):
        """The Hollow Knight shape ("how to get double jump"): W1 is the exact word match, found
        first by the word search. One more note, found only by meaning, is the best meaning match
        of all; the word match is only the sixth best by meaning. Whether the cap lets that note
        past W1 is the whole question, and what the note is called decides it."""
        words = [self._card(i, f"W{i}") for i in range(1, 11)]
        meaning_only = self._card(99, starting_name)
        # Meaning order: the extra note, four weak word hits (W7 to W10), then W1, then the rest.
        sims = {99: 0.99, 7: 0.98, 8: 0.97, 9: 0.96, 10: 0.95, 1: 0.94}
        for i in range(2, 7):
            sims[i] = 0.80 - 0.01 * i
        return words, meaning_only, {sid: self._unit(s) for sid, s in sims.items()}

    def test_an_ordinary_meaning_found_note_does_pass_the_exact_word_match(self):
        """The control for the next two: the shape really is one the plain cap gets wrong."""
        words, meaning_only, vectors = self._starting_out_pool("Movement abilities overview")
        order = self._order(words, meaning_only, vectors, question="how to get double jump")
        self.assertEqual(order[0], "Movement abilities overview")

    def test_a_starting_out_note_is_not_lifted_past_an_exact_word_match(self):
        words, meaning_only, vectors = self._starting_out_pool("Starting out in Hollow Knight")
        order = self._order(words, meaning_only, vectors, question="how to get double jump")
        self.assertEqual(order[0], "W1")

    def test_a_starting_out_note_is_lifted_when_the_question_asks_how_to_start(self):
        words, meaning_only, vectors = self._starting_out_pool("Starting out in Hollow Knight")
        order = self._order(
            words, meaning_only, vectors, question="how do i get started in hollow knight"
        )
        self.assertEqual(order[0], "Starting out in Hollow Knight")

    def test_a_starting_out_note_keeps_its_old_place_with_the_switch_off(self):
        words, meaning_only, vectors = self._starting_out_pool("Starting out in Hollow Knight")
        order = self._order(
            words, meaning_only, vectors, cap=False, question="how do i get started in hollow knight"
        )
        self.assertEqual(order[0], "W1")

    def test_both_switches_on_the_starting_note_goes_last_and_an_ordinary_one_is_still_lifted(self):
        words, starting, vectors = self._starting_out_pool("Starting out in Hollow Knight")
        ordinary = self._card(98, "Movement abilities overview")
        vectors[98] = self._unit(0.985)
        with mock.patch.object(kb_service, "DEMOTE_STARTING_OUT_NOTES", True):
            order = self._fuse(
                words, vectors, top_k=12, recall_cards=[starting, ordinary],
                question="how to get double jump",
            )
        self.assertEqual(order[0], "Movement abilities overview")
        self.assertEqual(order[-1], "Starting out in Hollow Knight")

    # --- Version (e), plan 104 lane R1 second try: only the meaning search's first pick is lifted ---

    def _only_first_pick(self, words, vectors, **kwargs):
        return self._fuse(words, vectors, cap=False, first_pick=True, top_k=len(words) + 3, **kwargs)

    def test_the_first_pick_ships_switched_off(self):
        self.assertFalse(kb_service.CROWDING_FIRST_PICK_ON)

    def test_with_only_the_first_pick_on_a_note_only_meaning_found_is_lifted(self):
        words, meaning_only, vectors = self._crowded_pool()
        order = self._only_first_pick(words, vectors, recall_cards=[meaning_only])
        self.assertLess(order.index("M"), order.index("W9"))

    def test_with_only_the_first_pick_on_the_second_best_meaning_note_is_not_lifted(self):
        """M is the meaning search's best match and M2 its second best: the stray word hit W9 still
        beats M2 (it did before), while M passes it. This is the shape of the seven losses."""
        words, meaning_only, vectors = self._crowded_pool()
        second = self._card(98, "M2")
        vectors[98] = self._unit(0.985)
        order = self._only_first_pick(words, vectors, recall_cards=[meaning_only, second])
        self.assertLess(order.index("M"), order.index("W9"))
        self.assertLess(order.index("W9"), order.index("M2"))
        # The cap on the same pool lifts both, which is what pushed the right note out of the three.
        capped = self._fuse(
            words, vectors, cap=True, top_k=13, recall_cards=[meaning_only, second]
        )
        self.assertLess(capped.index("M2"), capped.index("W9"))

    def _word_found_first_pick_pool(self):
        """Ten word hits. W9, found by the word search but only in 9th place, is the meaning
        search's best match; W1 to W4 follow it by meaning."""
        words = [self._card(i, f"W{i}") for i in range(1, 11)]
        sims = {9: 0.995, 1: 0.99, 2: 0.98, 3: 0.97, 4: 0.96}
        for i in (5, 6, 7, 8, 10):
            sims[i] = 0.80 - 0.01 * i
        return words, {sid: self._unit(sim) for sid, sim in sims.items()}

    def test_the_first_pick_counts_when_the_word_search_found_it_but_ranked_it_low(self):
        words, vectors = self._word_found_first_pick_pool()
        before = self._fuse(words, vectors, cap=False, top_k=10)
        after = self._only_first_pick(words, vectors)
        self.assertGreater(before.index("W9"), before.index("W3"))
        self.assertLess(after.index("W9"), after.index("W3"))
        self.assertEqual(after[0], "W1")  # an exact first-place word match still comes first

    def test_a_word_hit_the_word_search_ranked_high_is_untouched_by_the_first_pick(self):
        """The first pick's place is a ceiling, never a demotion: a first pick already in 2nd place
        stays in 2nd place."""
        words = [self._card(i, f"W{i}") for i in range(1, 11)]
        vectors = {i: self._unit(0.9 - 0.01 * i) for i in range(1, 11)}
        vectors[2] = self._unit(0.99)
        self.assertEqual(
            self._only_first_pick(words, vectors), self._fuse(words, vectors, cap=False, top_k=10)
        )

    def test_a_starting_out_note_that_is_the_first_pick_is_not_lifted_and_nobody_takes_its_place(self):
        words, meaning_only, vectors = self._starting_out_pool("Starting out in Hollow Knight")
        order = self._only_first_pick(
            words, vectors, recall_cards=[meaning_only], question="how to get double jump"
        )
        self.assertEqual(order[0], "W1")
        self.assertEqual(
            order, self._fuse(words, vectors, cap=False, top_k=11, recall_cards=[meaning_only])
        )

    def test_a_starting_out_first_pick_is_lifted_when_the_question_asks_how_to_start(self):
        words, meaning_only, vectors = self._starting_out_pool("Starting out in Hollow Knight")
        order = self._only_first_pick(
            words, vectors, recall_cards=[meaning_only],
            question="how do i get started in hollow knight",
        )
        self.assertEqual(order[0], "Starting out in Hollow Knight")

    def test_a_kind_pulled_note_is_never_the_first_pick(self):
        words, meaning_only, vectors = self._crowded_pool()
        kind_pulled = self._card(100, "K")
        vectors[100] = self._unit(0.999)
        pool = words + [meaning_only, kind_pulled]
        pick = kb_service._meaning_first_pick_index(
            pool, len(words), [1.0, 0.0], vectors, {99}, ""
        )
        self.assertEqual(pool[pick].name, "M")

    def test_with_the_first_pick_switch_off_naming_the_meaning_found_notes_changes_nothing(self):
        words, meaning_only, vectors = self._crowded_pool()
        orders = [
            self._fuse(
                words, vectors, cap=False, top_k=11, recall_cards=[meaning_only],
                meaning_found_ids=found,
            )
            for found in (None, set(), {99})
        ]
        self.assertEqual(orders[0], orders[1])
        self.assertEqual(orders[0], orders[2])


class RrfLastSeatTests(unittest.TestCase):
    """Plan 107 lane KB, the fifth try at the crowding fix. The blend is left alone; afterwards the
    note closest to the question in meaning may take the LAST seat that attaches, and every seat
    before it stays as it was (``CROWDING_LAST_SEAT_ON``).

    The pool every test starts from: six word hits, W1 (the word search's best match, score 10) to
    W6, and one note M that only the meaning search finds. M is the closest by meaning (0.90), W3
    in the third seat is 0.70, and the blend on its own orders them W1, W2, W3, M, W4, W5, W6.
    """

    QUESTION = "how do i hold my breath longer"
    CLOSENESS = {1: 0.80, 2: 0.78, 3: 0.70, 4: 0.60, 5: 0.55, 6: 0.50, 99: 0.90}
    SCORES = (10.0, 6.0, 5.0, 4.5, 3.0, 2.0)

    @staticmethod
    def _hit(section_id: int, name: str, score: float, kind: str = "area") -> KnowledgeCard:
        from dataclasses import replace

        return replace(RrfCrowdingTests._card(section_id, name), bm25_score=score, section_type=kind)

    def _words(self, scores=SCORES) -> list[KnowledgeCard]:
        return [self._hit(i, f"W{i}", scores[i - 1]) for i in range(1, 7)]

    def _give(self, *, m=None, words=None, closeness=None, ordered=None, question=QUESTION, top_k=3):
        """The step itself on the blend's order (W1, W2, W3, M, W4, W5, W6 unless ``ordered`` is given)."""
        words = words or self._words()
        m = m or self._hit(99, "M", 0.0)
        ordered = ordered or (words[:3] + [m] + words[3:])
        closeness = dict(self.CLOSENESS) if closeness is None else closeness
        given = kb_service._give_the_last_seat_to_the_best_meaning_match(
            ordered, closeness, words, question, top_k
        )
        return [c.name for c in given]

    UNCHANGED = ["W1", "W2", "W3", "M", "W4", "W5", "W6"]
    SEATED = ["W1", "W2", "M", "W3", "W4", "W5", "W6"]

    def _blend(self, *, on, top_k=3, question=QUESTION, **kwargs):
        """The whole blend on the starting pool, with the switch on or off."""
        vectors = {sid: RrfCrowdingTests._unit(value) for sid, value in self.CLOSENESS.items()}
        with mock.patch.object(kb_service, "CROWDING_LAST_SEAT_ON", on):
            fused = _fuse_cards_by_rrf(
                self._words(), [1.0, 0.0], vectors, top_k=top_k, question=question,
                recall_cards=[self._hit(99, "M", 0.0)], **kwargs,
            )
        return [c.name for c in fused]

    # --- what the step does ---

    def test_the_best_match_by_meaning_takes_the_last_seat_and_its_holder_moves_one_back(self):
        self.assertEqual(self._give(), self.SEATED)

    def test_through_the_blend_the_crowded_out_note_attaches_third(self):
        self.assertEqual(self._blend(on=False), ["W1", "W2", "W3"])
        self.assertEqual(self._blend(on=True), ["W1", "W2", "M"])

    def test_in_expert_mode_the_seat_is_the_fifth(self):
        words = self._words()
        ordered = words[:5] + [self._hit(99, "M", 0.0), words[5]]
        self.assertEqual(
            self._give(words=words, ordered=ordered, top_k=5), ["W1", "W2", "W3", "W4", "M", "W5", "W6"]
        )

    def test_the_first_place_is_never_given_away(self):
        for top_k in (1, 2, 3, 5):
            with self.subTest(top_k=top_k):
                self.assertEqual(self._give(top_k=top_k)[0], "W1")
        self.assertEqual(self._give(top_k=1), self.UNCHANGED)

    def test_no_seat_before_the_last_changes_on_any_pool(self):
        """The guarantee the bar asks for ("an exact word match still comes first"), on 300 random
        pools: with the switch on, every seat before the last holds the note it held with the
        switch off, and at most the last seat's note differs."""
        import random

        rng = random.Random(107)
        for _ in range(300):
            words = [
                self._hit(i, f"W{i}", round(rng.uniform(1.0, 12.0), 2))
                for i in range(1, rng.randint(4, 12) + 1)
            ]
            words.sort(key=lambda c: -c.bm25_score)
            recalled = [self._hit(100 + j, f"M{j}", 0.0) for j in range(rng.randint(0, 3))]
            vectors = {
                c.section_id: RrfCrowdingTests._unit(rng.uniform(0.3, 0.99)) for c in words + recalled
            }
            top_k = rng.choice((1, 3, 5))
            orders = []
            for on in (False, True):
                with mock.patch.object(kb_service, "CROWDING_LAST_SEAT_ON", on):
                    fused = _fuse_cards_by_rrf(
                        words, [1.0, 0.0], vectors, top_k=top_k, recall_cards=recalled,
                        question=self.QUESTION,
                    )
                orders.append([c.name for c in fused])
            off, on = orders
            self.assertEqual(on[: top_k - 1], off[: top_k - 1])
            self.assertEqual(len(on), len(off))
            self.assertLessEqual(len(set(on) - set(off)), 1)

    # --- when the best match is not seated ---

    def test_a_best_match_that_already_attaches_is_left_where_it_is(self):
        words = self._words()
        ordered = [words[0], self._hit(99, "M", 0.0)] + words[1:]
        self.assertEqual(
            self._give(words=words, ordered=ordered), ["W1", "M", "W2", "W3", "W4", "W5", "W6"]
        )

    def test_a_best_match_only_a_little_closer_than_the_holder_is_not_seated(self):
        self.assertEqual(kb_service.LAST_SEAT_MEANING_LEAD, 0.05)
        self.assertEqual(self._give(closeness={**self.CLOSENESS, 3: 0.86}), self.UNCHANGED)
        self.assertEqual(self._give(closeness={**self.CLOSENESS, 3: 0.84}), self.SEATED)

    def test_a_best_match_below_the_trusted_level_is_not_seated(self):
        weak = {1: 0.50, 2: 0.48, 3: 0.40, 4: 0.38, 5: 0.36, 6: 0.34}
        self.assertEqual(self._give(closeness={**weak, 99: 0.64}), self.UNCHANGED)
        self.assertEqual(self._give(closeness={**weak, 99: 0.66}), self.SEATED)

    def test_the_trusted_level_is_the_one_the_no_close_match_line_uses(self):
        from backend.knowledge import kb_not_in_notes_notice as notice

        self.assertEqual(kb_service.LAST_SEAT_TRUSTED_MEANING, notice._THIN_MATCH_MEANING_CEILING)

    def test_a_tip_is_never_seated(self):
        self.assertEqual(self._give(m=self._hit(99, "M", 0.0, kind="tip")), self.UNCHANGED)

    def test_a_starting_out_note_is_seated_only_when_the_question_asks_how_to_start(self):
        m = self._hit(99, "Starting out in Hollow Knight", 0.0)
        self.assertEqual(self._give(m=m)[2], "W3")
        self.assertEqual(
            self._give(m=m, question="how do i get started in hollow knight")[2],
            "Starting out in Hollow Knight",
        )

    def test_a_game_mode_note_is_seated_only_when_the_question_names_a_mode(self):
        m = self._hit(99, "M", 0.0, kind="versus")
        self.assertEqual(self._give(m=m), self.UNCHANGED)
        self.assertEqual(self._give(m=m, question="versus tips for the last stretch"), self.SEATED)

    def test_a_best_match_the_game_mode_rule_held_back_is_not_seated_and_nobody_takes_its_place(self):
        words = self._words()
        self.assertEqual(self._give(words=words, ordered=list(words)), [c.name for c in words])

    def test_a_tie_for_best_goes_to_the_earlier_note(self):
        self.assertEqual(self._give(closeness={**self.CLOSENESS, 1: 0.90}), self.UNCHANGED)

    # --- a strong word match is never unseated ---

    def test_the_word_searchs_best_match_is_never_unseated(self):
        """The shape of the three asks the first version lost: the best word match sits third
        because its meaning place is poor, and a broader note is closer by meaning."""
        words = self._words()
        ordered = [words[1], words[2], words[0], self._hit(99, "M", 0.0)] + words[3:]
        closeness = {**self.CLOSENESS, 1: 0.60}
        self.assertEqual(
            self._give(words=words, ordered=ordered, closeness=closeness),
            ["W2", "W3", "W1", "M", "W4", "W5", "W6"],
        )

    def test_a_word_hit_scoring_nearly_as_high_as_the_best_keeps_its_seat(self):
        self.assertEqual(kb_service.LAST_SEAT_STRONG_WORD_SHARE, 0.8)
        near_tie = self._words((10.0, 9.0, 8.5, 4.5, 3.0, 2.0))
        well_behind = self._words((10.0, 9.0, 7.9, 4.5, 3.0, 2.0))
        self.assertEqual(self._give(words=near_tie), self.UNCHANGED)
        self.assertEqual(self._give(words=well_behind), self.SEATED)

    def test_a_stray_word_hit_is_unseated_even_when_it_is_near_an_equally_weak_best(self):
        """The Lung capacity shape: every word hit is a stray (2.79, 2.5, 2.29), so "nearly as
        high as the best" says nothing; under the plugin's stricter word bar it is not strong."""
        self.assertEqual(kb_service.IMPLICIT_ROUTE_RELEVANCE_FLOOR, 4.0)
        self.assertEqual(self._give(words=self._words((2.79, 2.5, 2.29, 2.0, 1.5, 1.2))), self.SEATED)

    def test_a_note_whose_title_the_question_spells_out_keeps_its_seat(self):
        words = self._words()
        words[2] = self._hit(3, "Pipe bomb", 5.0)
        given = self._give(words=words, question="pipe bombs or a molotov for a horde")
        self.assertEqual(given[2], "Pipe bomb")
        self.assertEqual(self._give(words=words)[2], "M")

    def test_a_holder_with_no_meaning_index_keeps_its_seat(self):
        closeness = {sid: value for sid, value in self.CLOSENESS.items() if sid != 3}
        self.assertEqual(self._give(closeness=closeness), self.UNCHANGED)

    # --- a game's name typed into the question ---

    def test_with_a_typed_game_name_closeness_is_read_without_the_name(self):
        """With the name left in, a note that repeats the game's name (H) looks closest; without it
        the real match (M) does. The blend's own order still comes from the question as typed."""
        words = self._words()
        hub, m = self._hit(98, "H", 0.0), self._hit(99, "M", 0.0)
        vectors = {
            1: [0.80, 0.60], 2: [0.78, 0.626], 3: [0.70, 0.714], 4: [0.60, 0.80],
            5: [0.55, 0.835], 6: [0.50, 0.866], 98: [0.954, 0.30], 99: [0.30, 0.954],
        }

        def attached(**kwargs):
            with mock.patch.object(kb_service, "CROWDING_LAST_SEAT_ON", True):
                fused = _fuse_cards_by_rrf(
                    words, [1.0, 0.0], vectors, top_k=3, recall_cards=[hub, m],
                    question=self.QUESTION, **kwargs,
                )
            return [c.name for c in fused]

        self.assertEqual(attached(), ["W1", "W2", "H"])
        self.assertEqual(attached(vector_without_game_name=[0.0, 1.0]), ["W1", "W2", "M"])

    # --- the switch ---

    def test_switched_off_the_step_is_never_run_and_the_second_vector_is_never_read(self):
        with mock.patch.object(
            kb_service, "_give_the_last_seat_to_the_best_meaning_match", side_effect=AssertionError
        ):
            plain = self._blend(on=False, top_k=7)
            with_vector = self._blend(on=False, top_k=7, vector_without_game_name=[0.0, 1.0])
        self.assertEqual(plain, self.UNCHANGED)
        self.assertEqual(with_vector, self.UNCHANGED)

    def test_the_last_seat_ships_switched_on(self):
        """Measured 2026-11-20 on the 932-note library against the same search with the switch
        off: the search test gains 3 questions and loses none (the meaning-only thirty go from 18
        to 19), the plugin's own search gains 15 asks and loses none, the first note changes on
        no question and "No close match" shows on no new one. That is the landing rule, so it
        ships on, and the two older switches stay off. A change to this line is a change to what
        a player sees: re-measure both measurements first."""
        self.assertTrue(kb_service.CROWDING_LAST_SEAT_ON)
        self.assertFalse(kb_service.CROWDING_CAP_ON)
        self.assertFalse(kb_service.CROWDING_FIRST_PICK_ON)
