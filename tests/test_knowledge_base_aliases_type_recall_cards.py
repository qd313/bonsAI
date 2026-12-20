"""Title: Knowledge base: spelling, kind words, session titles, structured cards, kill switch

Purpose: Pin that a British spelling reaches a US-spelled note, that asking for a kind (a boss, an item) reaches a card of that kind, that a session title does not borrow another game's notes, that structured cards keep their labelled lines, that a game with no notes gets none of another game's, and that the kill switch leaves keyword search working.
Used for: backend/knowledge/knowledge_base_service.py (retrieve_knowledge_context(), _expand_query(), _fuse_cards_by_rrf()) and data/kb/strategy_seed.json.
Solves: These checks guard what a person would see as a wrong-game note or a missing one; they now sit in one file.
Does not: Cover ask modes or how the question is worded for the model.
"""

import json
from unittest import mock
from backend.knowledge.knowledge_base_schema import pack_embedding_vector, unpack_embedding_vector
from backend.knowledge.knowledge_base_service import (
    KnowledgeCard,
    retrieve_knowledge_context,
    _expand_query,
    _fuse_cards_by_rrf,
)
from knowledge_base_service_support import (
    SeedLibraryTestCase,
    REPO_ROOT,
    SEED_DB,
)


class AliasesTypeRecallAndStructuredCardTests(SeedLibraryTestCase):
  def test_a_british_spelling_reaches_a_us_spelled_card(self):
    """Measured 2026-08-18: `armor` found the Dreadnought card, `armour` found nothing.

    FTS5's porter stemmer normalises word endings, not spelling variants, and every card in the
    corpus is written in US English.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=False,
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="armour",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="",
      )
    self.assertIn("Dreadnought", result.text_block)

  def test_spelling_expansion_widens_and_never_replaces(self):
    """Both spellings go in, so a British question reaches a US-spelled card *and* the other way."""
    self.assertEqual(_expand_query("armoured plates", "", game_resolved=True), "armoured plates armored")
    self.assertEqual(_expand_query("customise controls", "", game_resolved=True), "customise controls customize")

  def test_spelling_expansion_leaves_ordinary_words_alone(self):
    """The -our rule must not turn "our" into "or", or "hours" into "hors"."""
    for phrase in ("our team", "four hours", "the flour", "rise and shine", "one sentence"):
      with self.subTest(phrase=phrase):
        self.assertEqual(_expand_query(phrase, "", game_resolved=True), phrase)

  def test_asking_for_the_boss_by_kind_reaches_a_card_typed_as_a_boss(self):
    """A card's type is not in the FTS index, so "how do i beat the boss" found nothing.

    The player who cannot name the boss is the player who needs the card most.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i beat the boss",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Dreadnought", result.text_block)

  def test_type_recall_does_not_displace_a_card_the_question_named(self):
    """The preference is flat and small: naming a card still beats asking for its kind."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i beat queen gohma",
      app_id="",
      app_name="The Legend of Zelda: Ocarina of Time",
      domain="strategy",
      pc_ip="",
    )
    first_card = next(ln for ln in result.text_block.splitlines() if ln.startswith("["))
    self.assertIn("Queen Gohma", first_card)

  def test_type_recall_does_not_outrank_a_keyword_match_of_the_same_kind(self):
    """Measured 2026-08-19, once Ocarina of Time went from three boss cards to six.

    `_sections_of_type` takes the game's first TYPE_RECALL_K cards of the kind by section_id,
    which is authoring order and carries no relevance. Preferring them unconditionally promoted
    that arbitrary slice over a real match: "how do i beat the water temple boss" returned Queen
    Gohma, Volvagia and Twinrova and dropped Morpha, whose card opens "The Water Temple boss".
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    for question, expected in (
      ("how do i beat the water temple boss", "Morpha"),
      ("the forest temple boss keeps flying away", "Phantom Ganon"),
    ):
      with self.subTest(question=question):
        result = retrieve_knowledge_context(
          settings,
          ask_mode="strategy",
          question=question,
          app_id="",
          app_name="The Legend of Zelda: Ocarina of Time",
          domain="strategy",
          pc_ip="",
        )
        first_card = next(ln for ln in result.text_block.splitlines() if ln.startswith("["))
        self.assertIn(expected, first_card)

  def test_type_recall_still_rescues_a_kind_the_keyword_half_missed(self):
    """The direction the feature exists for, and the one this narrowing must not break.

    "how do i beat the boss" on DRG Survivor has no keyword hit typed `boss` -- the word matches
    a mechanic and an area card incidentally -- so the recalled boss cards keep the preference.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i beat the boss",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
      pc_ip="",
    )
    first_card = next(ln for ln in result.text_block.splitlines() if ln.startswith("["))
    self.assertIn("boss:", first_card)

  def test_type_recall_does_not_run_on_the_implicit_route(self):
    """A bare "boss" in a passing Ask is weak evidence the Ask is about the game."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="speed",
      question="how do i beat the boss",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
      pc_ip="",
    )
    self.assertFalse(result.attached)

  def test_a_stardew_valley_session_does_not_inherit_ocarina_of_times_cards(self):
    """413150 is Stardew Valley's real Steam AppID. The seed had it on Ocarina of Time, which
    has none -- so a Stardew player asking about farming got Zelda cards, and, worse, Zelda's
    progression fencing. Measured 2026-08-21 before the fix: three Ocarina of Time cards came
    back for "how do i make more money on my farm".
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i make more money on my farm",
      app_id="413150",
      app_name="Stardew Valley",
      domain="strategy",
      pc_ip="",
    )
    self.assertNotIn("Ocarina of Time", result.text_block)

  def test_ocarina_of_time_still_resolves_from_the_session_title(self):
    """The direction the fix must not cost anything. Both the emulator's canonical title and
    the Ship of Harkinian shortcut name reach the same cards, through the alias table."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    for app_name in ("The Legend of Zelda: Ocarina of Time", "Ship of Harkinian"):
      with self.subTest(app_name=app_name):
        result = retrieve_knowledge_context(
          settings,
          ask_mode="strategy",
          question="how do i beat volvagia",
          app_id="",
          app_name=app_name,
          domain="strategy",
          pc_ip="",
        )
        self.assertTrue(result.attached)
        self.assertIn("Volvagia", result.text_block)

  def test_structured_enemy_cards_are_reachable_for_the_sample_titles(self):
    """Phase 4 track 2. Measured 2026-08-19: 0 of 18 questions reached a new card before the
    cards existed, 16 after -- these are the two shapes that carried it.

    Named outright and described by what it does; the named case is the one a player types
    mid-run, the described case is what the vector half is for.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    for question, expected in (
      ("how do i deal with the exploders", "Exploder"),
      ("the flying ones keep getting me", "Mactera"),
      ("what is red sugar for", "Red Sugar"),
    ):
      with self.subTest(question=question):
        result = retrieve_knowledge_context(
          settings,
          ask_mode="strategy",
          question=question,
          app_id="2321470",
          app_name="Deep Rock Galactic: Survivor",
          domain="strategy",
          pc_ip="",
        )
        self.assertTrue(result.attached)
        self.assertIn(expected, result.text_block)

  def test_structured_cards_keep_their_labelled_lines_in_the_block(self):
    """The labels are the whole point of the format -- the prompt clause that turns them into
    bullets fires on their presence in the block, so losing them here silently disables it."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i deal with the exploders",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
      pc_ip="",
    )
    self.assertIn("Summary:", result.text_block)
    self.assertIn("Weak points:", result.text_block)

  def test_an_item_question_reaches_an_item_card_not_a_mechanic_card(self):
    """Ocarina of Time's items were the half of the corpus a player asks about most and the
    half that did not exist. `Adult dungeon order` was answering "what should i keep in my
    bottles" before the cards landed."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="what should i keep in my bottles",
      app_id="",
      app_name="The Legend of Zelda: Ocarina of Time",
      domain="strategy",
      pc_ip="",
    )
    first_card = next(ln for ln in result.text_block.splitlines() if ln.startswith("["))
    self.assertIn("item: Bottles", first_card)

  def test_a_structured_card_uses_known_labels_on_every_line(self):
    """Guards the authoring format across the whole corpus rather than the new rows only.

    A card that opens `Weakpoints:` or `Weaknesses:` reads fine to a human and is invisible to
    the prompt clause in `ollama_prompts.py`, which matches the exact strings.

    A card counts as structured when its **first** line carries an allowed label, and then
    every line must. Prose cards are left alone entirely -- several of them legitimately open a
    line with a colon (`PCSX2:`, `DE edition:`), and no heuristic separates those from a
    mistyped label, so the format opts in rather than being inferred.
    """
    seed = json.loads((REPO_ROOT / "data" / "kb" / "strategy_seed.json").read_text(encoding="utf-8"))
    allowed = {"Summary:", "Weak points:", "Uses:", "Phases:", "Tips:"}
    structured = 0
    for section in seed["sections"]:
      lines = [ln for ln in str(section["card"]).split("\n") if ln.strip()]
      if not lines or not any(lines[0].startswith(label) for label in allowed):
        continue
      structured += 1
      for line in lines:
        with self.subTest(section=section["name"], line=line[:40]):
          self.assertTrue(
            any(line.startswith(label) for label in allowed),
            f"{section['name']!r} is a structured card but this line has no known label: {line[:60]!r}",
          )
    # Fails loudly if the seed ever loses the structured cards, which would make the loop above
    # pass by iterating over nothing. Exact on purpose, so it catches a drop as well as a gain --
    # the cost is that adding structured cards edits this line, which is a deliberate checkpoint.
    # 16 (Phase 4 track 2, two sample titles) -> 22 on 2026-08-29, when State of Emergency gained
    # six cards written from the maintainer's own answers to the corpus gap sheet.
    self.assertEqual(structured, 22)

  def test_fusion_never_lists_the_same_card_twice(self):
    """Two recall paths can surface one card -- a boss card is typed *and* a cosine match."""
    keyword = [KnowledgeCard(1, 1, "G", "boss", "A", "c", "", "", None, None, "fallback")]
    duplicated = [
      KnowledgeCard(2, 1, "G", "boss", "B", "c", "", "", None, None, "fallback"),
      KnowledgeCard(2, 1, "G", "boss", "B", "c", "", "", None, None, "fallback"),
      KnowledgeCard(1, 1, "G", "boss", "A", "c", "", "", None, None, "fallback"),
    ]
    fused = _fuse_cards_by_rrf(keyword, [1.0, 0.0], {}, top_k=10, recall_cards=duplicated)
    self.assertEqual(sorted(c.section_id for c in fused), [1, 2])

  def test_uncovered_game_does_not_get_another_games_cards(self):
    """Strategy search is scoped to the resolved game, or it does not run.

    "Tank" is a Left 4 Dead 2 section. Asked while playing something the corpus has never
    heard of, an unscoped search returned it as the best keyword match in the corpus --
    confidently answering a question about the wrong game. The genre fallback covers the
    unresolved case instead.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do I beat the tank",
      app_id="999999",
      app_name="A Game The Corpus Has Never Heard Of",
      domain="strategy",
      pc_ip="",
    )
    self.assertNotIn("Left 4 Dead 2", result.text_block)
    self.assertNotIn("Tank", result.text_block)

  def test_covered_game_still_gets_its_own_cards(self):
    """The scoping fix must not cost the case it was protecting."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do I beat the tank",
      app_id="550",
      app_name="Left 4 Dead 2",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Tank", result.text_block)

  def test_kill_switch_leaves_keyword_search_working_and_says_so(self):
    """Hybrid off is a diagnosis aid, not a way to turn the knowledge base off.

    ``embed_texts`` is patched to explode: if the switch were only advisory the call would
    happen anyway and the test would error rather than fail on the assertion.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
      "rag_hybrid_retrieval_enabled": False,
    }
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.corpus_has_usable_compat_vectors",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.embed_texts",
      side_effect=AssertionError("query must not be embedded while hybrid is off"),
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
    self.assertEqual(result.retrieval_method, "keyword_hybrid_disabled")

  def test_hybrid_stays_on_when_the_setting_was_never_saved(self):
    """An older settings.json has no such key. Missing must read as on, not off."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.corpus_has_usable_compat_vectors",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.embed_texts",
      return_value=[[1.0, 0.0] + [0.0] * 766],
    ), mock.patch(
      "backend.knowledge.knowledge_base_service._load_compat_vectors",
      return_value={1: [1.0, 0.0] + [0.0] * 766},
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
    self.assertEqual(result.retrieval_method, "hybrid")

  def test_vector_pack_unpack_roundtrip(self):
    vec = [0.1, -0.2, 0.3]
    blob = pack_embedding_vector(vec)
    unpacked = unpack_embedding_vector(blob)
    for a, b in zip(vec, unpacked):
      self.assertAlmostEqual(a, b, places=5)
