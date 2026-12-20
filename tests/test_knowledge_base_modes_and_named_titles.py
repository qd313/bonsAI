"""Title: Knowledge base: ask modes, expert mode, and a game named in the question

Purpose: Pin that game notes do not depend on the ask mode, that Speed, Strategy and Expert attach the right number of cards, that a title named in the question reaches the library with no game running, that a running game beats a named one, and how aliases and punctuation resolve a title.
Used for: backend/knowledge/knowledge_base_service.py (retrieve_knowledge_context(), resolve_title_from_question()).
Solves: The routes a question can take had no home of their own; here they read in one place.
Does not: Cover the spelling widening or the card kinds (tests/test_knowledge_base_aliases_type_recall_cards.py does).
"""

from unittest import mock
from backend.knowledge.knowledge_base_service import (
    resolve_title_from_question,
    retrieve_knowledge_context,
    should_retrieve_knowledge,
    summarize_kb_coverage,
)
from backend.knowledge.kb_not_in_notes_notice import should_show_no_close_match_notice
from knowledge_base_service_support import (
    SeedLibraryTestCase,
    SEED_DB,
)


class AskModesAndNamedTitleTests(SeedLibraryTestCase):
  def test_thank_you_very_much_attaches_nothing(self):
    """Precision test carried over from wave two's tip lane -- must keep passing unchanged.

    No topic matches, no keyword hit, so this never reaches the meaning floor at all; it is
    pinned here so a future change to either gate cannot quietly start attaching something.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="speed",
      question="thank you very much",
      app_id="",
      app_name="",
      domain="compat",
      pc_ip="",
    )
    self.assertFalse(result.attached)
    self.assertEqual(result.text_block, "")

  def test_compat_meaning_floor_stands_down_without_an_embed_model(self):
    """No embed model means no meaning score to floor -- keyword attachment is unaffected."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=False,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.corpus_has_usable_compat_vectors",
      return_value=True,
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="expert",
        question="why is my game crashing proton issue",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "keyword")

  def test_game_knowledge_is_not_gated_on_ask_mode(self):
    """D17. The same question about the same running game, in each mode.

    Strategy cards used to require Strategy mode, so Speed and Expert got nothing at all --
    Expert being the mode somebody stuck on a hard fight is most likely to be in.
    """
    for mode in ("speed", "strategy", "expert"):
      with self.subTest(ask_mode=mode):
        should_run, domain = should_retrieve_knowledge(
          use_local_knowledge_base=True,
          ask_mode=mode,
          question="how do I beat the tank",
          app_id="550",
          app_name="Left 4 Dead 2",
        )
        self.assertTrue(should_run)
        self.assertEqual(domain, "strategy")

  def test_ask_mode_still_decides_how_many_cards(self):
    """D17 changed whether the corpus is consulted, not how much of it is attached."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    counts = {}
    for mode in ("speed", "expert"):
      result = retrieve_knowledge_context(
        settings,
        ask_mode=mode,
        question="proton crash shader deck steam input storage",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="",
      )
      counts[mode] = len([ln for ln in result.text_block.splitlines() if ln.startswith("[Tip:")])
    self.assertEqual(counts["speed"], 1)
    self.assertGreater(counts["expert"], counts["speed"])

  def test_expert_mode_is_on_the_explicit_route_like_strategy(self):
    """Expert declares the Ask is about the game just as plainly as Strategy does.

    The two mode-keyed knobs disagreed: `_budget_for_mode` gave Expert the largest card budget
    while the route flag put it on IMPLICIT_ROUTE_RELEVANCE_FLOOR, so the mode picked for
    maximum depth hid the most corpus. Measured on device 2026-08-17 and reproduced on the
    seed corpus: DRG Survivor, "what class should i pick" -- Strategy 2 cards, Expert 1.

    Keyword-only on purpose: this is about the relevance floor, not the vector recall pass.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    counts = {}
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=False,
    ):
      for mode in ("speed", "strategy", "expert"):
        result = retrieve_knowledge_context(
          settings,
          ask_mode=mode,
          question="what class should i pick",
          app_id="2321470",
          app_name="Deep Rock Galactic: Survivor",
          domain="strategy",
          pc_ip="",
        )
        counts[mode] = [
          ln for ln in result.text_block.splitlines() if ln.startswith("[Deep Rock")
        ]
    self.assertEqual(len(counts["expert"]), len(counts["strategy"]))
    self.assertGreater(len(counts["expert"]), len(counts["speed"]))
    # The card that died at the implicit floor.
    self.assertTrue(any("Upgrades and overclocks" in ln for ln in counts["expert"]))

  def test_expert_mode_gets_the_vector_recall_pass_too(self):
    """The floor and the recall gate read one flag, so widening it widens both."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.corpus_has_usable_section_vectors",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.embed_texts",
      return_value=[[1.0, 0.0] + [0.0] * 766],
    ), mock.patch(
      "backend.knowledge.knowledge_base_service._load_section_vectors",
      return_value={3: [1.0, 0.0] + [0.0] * 766},
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="expert",
        question="how do i kill the big armoured bug boss",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "hybrid")
    self.assertIn("Dreadnought", result.text_block)

  def test_troubleshooting_still_wins_over_an_open_game(self):
    """A crash question asked mid-game is a crash question, not a boss question."""
    should_run, domain = should_retrieve_knowledge(
      use_local_knowledge_base=True,
      ask_mode="speed",
      question="proton crash on launch",
      app_id="550",
      app_name="Left 4 Dead 2",
    )
    self.assertTrue(should_run)
    self.assertEqual(domain, "compat")

  def test_question_naming_a_title_reaches_the_corpus_with_no_game_running(self):
    """D19 / KB-NEWTITLE-01, which was specified and never built.

    Measured on Deck 2026-08-17: `hl2 ravenholm` and `drg survivor what class` returned
    gate=False in every mode, so the whole strategy corpus was unreachable from the couch.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    for question, expected_card in (
      ("hl2 ravenholm", "Ravenholm"),
      ("how do gels work in portal 2", "Gels"),
      ("what is the best way to beat volvagia in oot", "Volvagia"),
    ):
      with self.subTest(question=question):
        title = resolve_title_from_question(settings, question)
        self.assertTrue(title)
        should, domain = should_retrieve_knowledge(
          use_local_knowledge_base=True,
          ask_mode="speed",
          question=question,
          app_id="",
          app_name="",
          text_resolved_title=title,
        )
        self.assertTrue(should)
        self.assertEqual(domain, "strategy")
        result = retrieve_knowledge_context(
          settings,
          ask_mode="strategy",
          question=question,
          app_id="",
          app_name="",
          text_resolved_title=title,
          domain=domain,
          pc_ip="",
        )
        self.assertTrue(result.attached)
        self.assertIn(expected_card, result.text_block)
        self.assertTrue(result.notes.startswith("text:"))

  def test_a_real_question_with_a_contraction_still_finds_its_note(self):
    """The point of the contraction-ending fix, proven end to end: a natural question with
    two contractions in it must still attach the right card -- the fix must not cost a real
    match while it removes the stray short word. Proven by breaking the fix: reverting
    ``_CONTRACTION_ENDING_RE`` to a no-op still passes this one (the boss name alone is
    enough to match, and a section-type rescue backs it up), which is why the other new
    test pins the stray-word mechanism directly rather than relying on this test alone.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="what's the trick to beating volvagia in oot, it's a lava boss right",
      app_id="",
      app_name="The Legend of Zelda: Ocarina of Time",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Volvagia", result.text_block)

  def test_a_running_game_always_beats_a_title_named_in_the_question(self):
    """The failure this must never cause: answering about a game the user is not playing."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do gels work in portal 2",
      app_id="1145360",
      app_name="Hades",
      text_resolved_title="",
      domain="strategy",
      pc_ip="",
    )
    self.assertNotIn("Gels", result.text_block)

  def test_correctly_spelled_hades_boss_attaches_with_no_no_close_match_line(self):
    """Roadmap: "A Hades boss's note is spelled wrong" -- the card was titled "Megara"

    when the boss is Megaera. Asking about "Megaera" (spelled right) still found the card
    through meaning search, but the keyword half never matched the misspelled title, and that
    missing keyword support is exactly what makes `should_show_no_close_match_notice` tell a
    person the plugin is guessing -- when it attached the right note all along. Once the title
    itself reads "Megaera", the keyword half matches too and the false notice cannot fire.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i beat Megaera",
      app_id="1145360",
      app_name="Hades",
      text_resolved_title="",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Megaera", result.text_block)
    self.assertGreater(
      result.top_card_keyword_score,
      0.0,
      "the keyword half must rank the card now that the title is spelled the way a person asks",
    )

    coverage = summarize_kb_coverage(settings, app_id="1145360", app_name="Hades")
    self.assertEqual(coverage.status, "sections")
    self.assertFalse(
      should_show_no_close_match_notice(
        ask_mode="strategy",
        kb_attached=result.attached,
        kb_coverage_status=coverage.status,
        kb_domain="strategy",
        kb_best_meaning=result.best_meaning,
        kb_top_card_keyword_score=result.top_card_keyword_score,
      )
    )

  def test_troubleshooting_still_wins_over_a_title_named_in_the_question(self):
    """"How do I fix proton for portal 2" is a troubleshooting question that names a title."""
    should, domain = should_retrieve_knowledge(
      use_local_knowledge_base=True,
      ask_mode="speed",
      question="how do i fix proton crashes for portal 2",
      app_id="",
      app_name="",
      text_resolved_title="Portal 2",
    )
    self.assertTrue(should)
    self.assertEqual(domain, "compat")

  def test_a_short_alias_inside_an_ordinary_word_does_not_resolve_a_title(self):
    """Word-boundary matching. `soh` must not fire inside "so here"."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    for question in ("so here is my problem", "i need a boot disk", "hooters"):
      with self.subTest(question=question):
        self.assertEqual(resolve_title_from_question(settings, question), "")

  def test_longest_alias_wins(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    self.assertEqual(
      resolve_title_from_question(settings, "co-op tips for portal 2 please"), "Portal 2"
    )

  def test_a_canonical_title_with_punctuation_still_resolves(self):
    """`normalize_alias` strips the colon, `lower(canonical_title)` keeps it, so Ocarina of
    Time matched neither table and fell through to the genre fallback."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i beat queen gohma",
      app_id="",
      app_name="",
      text_resolved_title="The Legend of Zelda: Ocarina of Time",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Queen Gohma", result.text_block)

  def test_no_running_game_means_no_strategy_route(self):
    should_run, domain = should_retrieve_knowledge(
      use_local_knowledge_base=True,
      ask_mode="expert",
      question="how do I beat the tank",
      app_id="",
      app_name="",
    )
    self.assertFalse(should_run)
    self.assertEqual(domain, "")

  def test_implicit_route_attaches_nothing_rather_than_a_generic_card(self):
    """The cost of D17 being permissive, contained.

    An explicit Strategy Ask with no hit still gets the genre card as a consolation. An
    ordinary Ask that merely happened while a game was open must not -- otherwise every
    Speed Ask on the Deck grows a boilerplate strategy block that answers nothing.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    off_topic = "what time do the shops close on a sunday"
    implicit = retrieve_knowledge_context(
      settings,
      ask_mode="speed",
      question=off_topic,
      app_id="550",
      app_name="Left 4 Dead 2",
      domain="strategy",
      pc_ip="",
    )
    self.assertFalse(implicit.attached)

    explicit = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question=off_topic,
      app_id="550",
      app_name="Left 4 Dead 2",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(explicit.attached)
