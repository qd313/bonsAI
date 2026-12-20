"""Title: Knowledge base: the hybrid search, speed mode, and the vector recall pass

Purpose: Pin when the meaning search runs (an embed model is present, the mode allows it, a game is running), what happens when it fails, how the vector recall pass finds a note no keyword matched, and how the pool margin and the strategy floor keep a junk question from attaching anything.
Used for: backend/knowledge/knowledge_base_service.py (retrieve_knowledge_context(), _vector_recall_sections(), _fuse_cards_by_rrf()) with the embed calls replaced by stand-ins.
Solves: The meaning-search behaviour was spread across a very long file; this file keeps the gates and floors that decide whether a note attaches by meaning together.
Does not: Call a real embedding model, or cover compat tips (tests/test_knowledge_base_compat_meaning_search.py does).
"""

from unittest import mock
from backend.knowledge.knowledge_base_service import (
    retrieve_knowledge_context,
    _get_connection,
    _load_section_vectors,
    STRATEGY_MEANING_FLOOR,
    _vector_recall_sections,
    VECTOR_RECALL_FLOOR,
    VECTOR_RECALL_MARGIN_MIN_POOL,
    VECTOR_RECALL_POOL_MARGIN,
)
from backend.knowledge.ollama_embed_service import OllamaEmbedError
from knowledge_base_service_support import (
    SeedLibraryTestCase,
    SEED_DB,
)


class HybridAndVectorRecallTests(SeedLibraryTestCase):
  def test_hybrid_retrieval_uses_keyword_when_nomic_missing(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=False,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.corpus_has_usable_section_vectors",
      return_value=True,
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="Glyphid Dreadnought weak point",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "keyword")

  def _retrieve_dreadnought_weakpoint(self, settings_extra=None, game_running=False):
    """Both tests below ask retrieve_knowledge_context the same Glyphid Dreadnought question
    against the same mocked section vectors; only the settings passed in and what each one
    asserts afterward differ."""
    from backend.ollama import ollama_keep_alive_rule

    ollama_keep_alive_rule.note_game_running(game_running)  # never leave it to another test's Ask
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    if settings_extra:
      settings.update(settings_extra)
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.corpus_has_usable_section_vectors",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.embed_texts",
      return_value=[[1.0, 0.0] + [0.0] * 766],
    ) as embed, mock.patch(
      "backend.knowledge.knowledge_base_service._load_section_vectors",
      return_value={
        3: [1.0, 0.0] + [0.0] * 766,
        4: [0.0, 1.0] + [0.0] * 766,
      },
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="Glyphid Dreadnought weak point",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    return result, embed

  def test_hybrid_retrieval_reranks_when_nomic_available(self):
    result, _embed = self._retrieve_dreadnought_weakpoint()
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "hybrid")
    self.assertIn("Dreadnought", result.text_block)

  def test_hybrid_retrieval_keeps_the_embed_model_loaded_like_the_answer_model(self):
    """KB-SPEED-02: the note-search model was evicting after 5 minutes (Ollama's own default)
    while the answer model stayed loaded for the "Keep models loaded" duration, because
    embed_texts was never told what that duration was. retrieve_knowledge_context must pass
    the same setting through so both models share one keep-alive."""
    _result, embed = self._retrieve_dreadnought_weakpoint({"ollama_keep_alive": "240m"})
    embed.assert_called_once()
    self.assertEqual(embed.call_args.kwargs.get("keep_alive"), "240m")

  def test_note_search_model_follows_the_short_hold_while_a_game_runs_on_the_deck(self):
    """Plan 89 S4: Ollama keeps a model for the LAST request that touched it, so the note-search
    lookup must not re-arm the long Unload delay right after a shortened answer."""
    from backend.ollama import ollama_keep_alive_rule as rule

    self.addCleanup(rule.note_game_running, False)
    _result, embed = self._retrieve_dreadnought_weakpoint({"ollama_keep_alive": "240m"}, game_running=True)
    self.assertEqual(embed.call_args.kwargs.get("keep_alive"), "1m")
    _result, embed = self._retrieve_dreadnought_weakpoint({"ollama_keep_alive": "240m"})
    self.assertEqual(embed.call_args.kwargs.get("keep_alive"), "240m")

  def test_speed_mode_never_pays_for_the_meaning_search(self):
    """D62 #2: Speed does the cheap keyword lookup and nothing else.

    Same setup as test_hybrid_retrieval_reranks_when_nomic_available (nomic installed,
    vectors on disk, keyword half finds a hit) but asked in Speed mode. Before this fix, the
    decision to embed never looked at ask_mode, so Speed paid the same embed round trip as
    Strategy whenever the keyword half found anything at all -- measured on the Deck as
    ~1 second added to two of three Speed questions (KB-RECALL-01).
    """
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
    ) as embed:
      result = retrieve_knowledge_context(
        settings,
        ask_mode="speed",
        question="Glyphid Dreadnought weak point",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    embed.assert_not_called()
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "keyword")
    self.assertIn("Dreadnought", result.text_block)
    self.assertEqual(result.timing_ms.get("embed_ms"), 0)

  def test_hybrid_embed_failure_falls_back_to_keyword_embed_unavailable(self):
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
      side_effect=OllamaEmbedError("timeout"),
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="Glyphid Dreadnought weak point",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "keyword_embed_unavailable")

  def test_vector_recall_finds_a_card_no_keyword_matched(self):
    """The bug this pass exists for: BM25 returns nothing, the right card is in the corpus.

    Measured on Deck 2026-08-17 -- "how do i kill the big armoured bug boss" returned 0
    candidates with the Glyphid Dreadnought card present, because vectors were only ever
    loaded for cards FTS had already found.
    """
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
      return_value={
        3: [1.0, 0.0] + [0.0] * 766,
        4: [0.0, 1.0] + [0.0] * 766,
      },
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="how do i kill the big armoured bug boss",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "hybrid")
    self.assertIn("Dreadnought", result.text_block)
    self.assertNotIn("Hollow Bough", result.text_block)

  def test_vector_recall_leaves_an_under_floor_card_alone(self):
    """A card the keyword half never found has to clear VECTOR_RECALL_FLOOR to be attached."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    under_floor = VECTOR_RECALL_FLOOR - 0.05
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
      return_value={118: [under_floor, 0.0] + [0.0] * 766},
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="which character is best for a beginner",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertNotIn("Classes", result.text_block)

  def test_vector_recall_does_not_run_on_the_implicit_route(self):
    """An Ask that never declared itself to be about the game pays no embed round trip.

    D17 routes every Ask made while a covered game runs. Spending ~800ms on Deck to attach a
    strategy card to "what is the weather tomorrow" is the trade
    IMPLICIT_ROUTE_RELEVANCE_FLOOR already refused for keyword hits.
    """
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
    ) as embed:
      result = retrieve_knowledge_context(
        settings,
        ask_mode="speed",
        # Not the "armoured bug boss" phrasing: the spelling fix means that one now has keyword
        # hits, and this test needs a question the keyword half cannot answer at all.
        question="which character is best for a beginner",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    embed.assert_not_called()
    self.assertNotEqual(result.retrieval_method, "hybrid")
    self.assertFalse(result.attached)

  def test_vector_recall_stays_inside_the_resolved_game(self):
    """Recall is per-game for the same reason the keyword search is: wrong-game advice."""
    self._require_seed_vectors("section")
    conn = _get_connection(str(SEED_DB))
    dreadnought_vector = _load_section_vectors(conn, [3])[3]
    cards, vectors = _vector_recall_sections(
      conn,
      game_id=2,
      query_vector=dreadnought_vector,
      top_k=3,
      min_similarity=VECTOR_RECALL_FLOOR,
      exclude_ids=set(),
    )
    self.assertTrue(cards)
    self.assertEqual(cards[0].name, "Glyphid Dreadnought")
    self.assertEqual({c.game_id for c in cards}, {2})
    self.assertGreaterEqual(len(vectors), len(cards))

  def test_vector_recall_skips_a_card_the_keyword_half_already_found(self):
    self._require_seed_vectors("section")
    conn = _get_connection(str(SEED_DB))
    dreadnought_vector = _load_section_vectors(conn, [3])[3]
    cards, _ = _vector_recall_sections(
      conn,
      game_id=2,
      query_vector=dreadnought_vector,
      top_k=3,
      min_similarity=VECTOR_RECALL_FLOOR,
      exclude_ids={3},
    )
    self.assertNotIn(3, [c.section_id for c in cards])

  def test_pool_margin_blocks_a_question_that_singles_nothing_out(self):
    """Junk direction of the second signal: above the floor is no longer enough alone.

    Measured 2026-08-28 (docs/audit/kb-second-signal-2026-08-28.md): "please repeat that"
    scores 0.5308 against Glyphid Dreadnought -- clearing VECTOR_RECALL_FLOOR -- but beats
    DRG's pool average by only 0.0312, because a junk question is roughly equidistant from
    everything the game knows. A flat pool at a middling score must attach nothing, while
    the vectors still come back so fusion can re-rank whatever the keyword half found.
    """
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ]
    self.assertGreaterEqual(len(ids), VECTOR_RECALL_MARGIN_MIN_POOL)
    flat = VECTOR_RECALL_FLOOR + 0.01  # above the floor, identical for every card
    with mock.patch(
      "backend.knowledge.knowledge_base_service._load_section_vectors",
      return_value={sid: [flat, 0.0] + [0.0] * 766 for sid in ids},
    ):
      cards, vectors = _vector_recall_sections(
        conn,
        game_id=2,
        query_vector=[1.0, 0.0] + [0.0] * 766,
        top_k=3,
        min_similarity=VECTOR_RECALL_FLOOR,
        exclude_ids=set(),
      )
    self.assertEqual(cards, [])
    self.assertEqual(len(vectors), len(ids))

  def test_pool_margin_lets_a_card_that_stands_out_through(self):
    """Genuine direction: a paraphrase singles one card out even at a modest absolute score."""
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ]
    standout = ids[0]
    vectors = {sid: [0.40, 0.0] + [0.0] * 766 for sid in ids}
    vectors[standout] = [VECTOR_RECALL_FLOOR + 0.01, 0.0] + [0.0] * 766
    with mock.patch(
      "backend.knowledge.knowledge_base_service._load_section_vectors",
      return_value=vectors,
    ):
      cards, _ = _vector_recall_sections(
        conn,
        game_id=2,
        query_vector=[1.0, 0.0] + [0.0] * 766,
        top_k=3,
        min_similarity=VECTOR_RECALL_FLOOR,
        exclude_ids=set(),
      )
    self.assertEqual([c.section_id for c in cards], [standout])

  def test_pool_margin_absolute_branch_admits_a_uniformly_strong_pool(self):
    """A broad question naming its own game is close to ALL of that game's cards.

    "how to play state of emergency" has a pool margin of 0.0280 -- *below* every measured
    junk margin -- yet is genuine, and its top score (0.5751) is far above anything junk
    reaches (max 0.5326). The absolute branch (floor + VECTOR_RECALL_POOL_MARGIN) exists
    for exactly this case; without it the margin branch alone would cost a tune case.
    """
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ]
    strong = VECTOR_RECALL_FLOOR + VECTOR_RECALL_POOL_MARGIN + 0.01
    with mock.patch(
      "backend.knowledge.knowledge_base_service._load_section_vectors",
      return_value={sid: [strong, 0.0] + [0.0] * 766 for sid in ids},
    ):
      cards, _ = _vector_recall_sections(
        conn,
        game_id=2,
        query_vector=[1.0, 0.0] + [0.0] * 766,
        top_k=3,
        min_similarity=VECTOR_RECALL_FLOOR,
        exclude_ids=set(),
      )
    self.assertEqual(len(cards), 3)

  def test_pool_margin_gate_skips_a_small_pool(self):
    """Below VECTOR_RECALL_MARGIN_MIN_POOL vectored sections, the floor alone decides.

    "Relative to the pool" is not a meaningful statistic over 1-3 cards (with one card the
    margin is identically zero and the gate would block every recall), so a partly-embedded
    or minimal corpus keeps the pre-signal behaviour.
    """
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ][: VECTOR_RECALL_MARGIN_MIN_POOL - 1]
    flat = VECTOR_RECALL_FLOOR + 0.01
    with mock.patch(
      "backend.knowledge.knowledge_base_service._load_section_vectors",
      return_value={sid: [flat, 0.0] + [0.0] * 766 for sid in ids},
    ):
      cards, _ = _vector_recall_sections(
        conn,
        game_id=2,
        query_vector=[1.0, 0.0] + [0.0] * 766,
        top_k=3,
        min_similarity=VECTOR_RECALL_FLOOR,
        exclude_ids=set(),
      )
    self.assertEqual(len(cards), len(ids))

  def test_second_signal_keeps_a_junk_ask_unattached_end_to_end(self):
    """D28's regression direction through the full retrieval path.

    "please repeat that" has no keyword hits on the seed corpus, so before the second
    signal the vector recall pass was the only supplier of cards for it (Glyphid
    Dreadnought at 0.5308 on the Deck, 2026-08-23). With a flat above-floor pool the
    recall pass must now stay silent, so no game card reaches the block.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ]
    flat = VECTOR_RECALL_FLOOR + 0.01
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
      return_value={sid: [flat, 0.0] + [0.0] * 766 for sid in ids},
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="please repeat that",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertNotIn("Dreadnought", result.text_block)
    self.assertNotIn("Praetorian", result.text_block)
    self.assertNotIn("Nitra", result.text_block)

  def test_strategy_meaning_floor_sits_inside_the_calibrated_safe_zone(self):
    """Regression pin for the calibration written into STRATEGY_MEANING_FLOOR's comment: it
    must stay inside the measured safe zone -- above the strongest wrong-attached tuning row
    (0.5183) and below the weakest right-attached one (0.5277) -- or the zero-regression
    guarantee documented there no longer holds."""
    self.assertGreater(STRATEGY_MEANING_FLOOR, 0.5183)
    self.assertLess(STRATEGY_MEANING_FLOOR, 0.5277)

  def test_strategy_meaning_floor_blocks_a_below_floor_pool_end_to_end(self):
    """D87: a real keyword hit is still dropped when nothing in the game's whole vectored note
    set clears the meaning floor -- "attach nothing" beats attaching the only card that shares
    a word with the question, the notes-side twin of the tips test above.

    Every DRG Survivor section is mocked to the same low cosine (0.3, well under
    STRATEGY_MEANING_FLOOR), so the pool-margin gate inside _vector_recall_sections also finds
    nothing stands out -- the keyword hit on "Dreadnought" is the only reason anything would
    attach without this floor.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ]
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
      return_value={sid: [0.3, 0.0] + [0.0] * 766 for sid in ids},
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="Glyphid Dreadnought weak point",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertFalse(result.attached)
    self.assertEqual(result.text_block, "")
    self.assertTrue(result.notes.startswith("routed_nothing_fit"))

  def test_strategy_meaning_floor_leaves_a_confident_pool_alone(self):
    """The floor reads the pool's best score: one card clearing it keeps the whole game's
    vector pool from being blanked out, even when every sibling card scores low."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ]
    vectors = {sid: [0.3, 0.0] + [0.0] * 766 for sid in ids}
    vectors[3] = [0.9, 0.0] + [0.0] * 766  # Glyphid Dreadnought -- clearly above the floor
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
      return_value=vectors,
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="Glyphid Dreadnought weak point",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "hybrid")
    self.assertIn("Dreadnought", result.text_block)
