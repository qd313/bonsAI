"""Title: Knowledge base: troubleshooting tips found by meaning, and the meaning scores

Purpose: Pin how recall cards compete with keyword hits, how troubleshooting tips are routed by topic and recalled by meaning, how the compat meaning floor treats a junk question, and how the best meaning score is measured with and without the game's name in the question.
Used for: backend/knowledge/knowledge_base_service.py (retrieve_knowledge_context() on the compat route, _best_meaning_score(), _question_without_game_name(), the compat floor).
Solves: A thank-you or an off-topic ask must attach nothing, and a real tip must still attach by meaning; the checks for both sit together here.
Does not: Cover strategy notes (tests/test_knowledge_base_hybrid_vector_recall.py does) or the answer text.
"""

from contextlib import contextmanager
from unittest import mock
from backend.knowledge.knowledge_base_service import (
    KnowledgeCard,
    _best_meaning_score,
    _question_without_game_name,
    retrieve_knowledge_context,
    _expand_query,
    _fuse_cards_by_rrf,
    _compat_tips_for_topics,
    _get_connection,
    _search_compat_patterns,
    COMPAT_TOPIC_RECALL_K,
)
from backend.knowledge import knowledge_base_service as kb_service
from backend.knowledge.compat_topic_router import match_compat_corpus_topics
from backend.knowledge.ollama_embed_service import OllamaEmbedError
from knowledge_base_service_support import (
    SeedLibraryTestCase,
    SEED_DB,
)


@contextmanager
def _hybrid_hooked(embed_texts_kwargs, section_vectors):
    """The four mock.patch calls that turn retrieve_knowledge_context onto the hybrid path with
    a fixed vector pool -- shared by the two best-meaning-without-game-name tests below (each
    only varies how embed_texts responds and what the vector pool looks like)."""
    with mock.patch(
        "backend.knowledge.knowledge_base_service.nomic_embed_available",
        return_value=True,
    ), mock.patch(
        "backend.knowledge.knowledge_base_service.corpus_has_usable_section_vectors",
        return_value=True,
    ), mock.patch(
        "backend.knowledge.knowledge_base_service.embed_texts",
        **embed_texts_kwargs,
    ), mock.patch(
        "backend.knowledge.knowledge_base_service._load_section_vectors",
        return_value=section_vectors,
    ):
        yield


class CompatMeaningSearchTests(SeedLibraryTestCase):
  def test_rrf_lets_a_recall_card_compete_without_unseating_the_top_keyword_hit(self):
    keyword = [
      KnowledgeCard(1, 1, "G", "boss", "Keyword first", "c", "", "", None, None, "fallback"),
      KnowledgeCard(2, 1, "G", "boss", "Keyword second", "c", "", "", None, None, "fallback"),
    ]
    recall = [KnowledgeCard(3, 1, "G", "boss", "Vector only", "c", "", "", None, None, "fallback")]
    vectors = {
      3: [1.0, 0.0],
      1: [0.7, 0.7],
      2: [0.0, 1.0],
    }
    fused = _fuse_cards_by_rrf(keyword, [1.0, 0.0], vectors, top_k=5, recall_cards=recall)
    self.assertEqual([c.name for c in fused], ["Keyword first", "Vector only", "Keyword second"])

  def test_rrf_does_not_duplicate_a_recall_card_the_keyword_list_already_had(self):
    keyword = [KnowledgeCard(1, 1, "G", "boss", "Shared", "c", "", "", None, None, "fallback")]
    recall = [KnowledgeCard(1, 1, "G", "boss", "Shared", "c", "", "", None, None, "fallback")]
    fused = _fuse_cards_by_rrf(keyword, [1.0, 0.0], {1: [1.0, 0.0]}, top_k=5, recall_cards=recall)
    self.assertEqual([c.section_id for c in fused], [1])

  def test_rrf_ranks_recall_cards_by_vector_when_keyword_found_nothing(self):
    recall = [
      KnowledgeCard(1, 1, "G", "boss", "Weaker", "c", "", "", None, None, "fallback"),
      KnowledgeCard(2, 1, "G", "boss", "Stronger", "c", "", "", None, None, "fallback"),
    ]
    vectors = {1: [0.6, 0.8], 2: [1.0, 0.0]}
    fused = _fuse_cards_by_rrf([], [1.0, 0.0], vectors, top_k=5, recall_cards=recall)
    self.assertEqual([c.name for c in fused], ["Stronger", "Weaker"])

  def test_compat_hybrid_reranks_when_nomic_available(self):
    # Expert mode (top_k=5), not speed (top_k=1), on purpose. Under the cosine-only
    # reranker a single mocked vector took the top slot outright, because vectorless cards
    # were exiled behind every scored one — so a top_k=1 assertion was really asserting
    # that exile. Fusion instead lets the vector-favoured tip climb from keyword rank 6
    # into the shortlist while the two strongest keyword hits keep their places, which is
    # the behaviour worth pinning.
    result = self._retrieve_proton_compat_with_meaning_scores(
      {
        1: [1.0, 0.0] + [0.0] * 766,
        2: [0.0, 1.0] + [0.0] * 766,
      },
    )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "hybrid")
    self.assertIn("Proton", result.text_block)
    topics = [line for line in result.text_block.splitlines() if line.startswith("[Tip:")]
    self.assertEqual(len(topics), 5)
    # Strongest keyword hits survive fusion rather than being displaced by the vectors.
    self.assertTrue(topics[0].startswith("[Tip: crash]"))

  def test_speed_mode_never_pays_for_the_meaning_search_compat(self):
    """D62 #2, compat domain half. Both nomic_ready branches must gate on ask_mode alike."""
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
    ) as embed:
      result = retrieve_knowledge_context(
        settings,
        ask_mode="speed",
        question="why is my game crashing proton issue",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="127.0.0.1:11434",
      )
    embed.assert_not_called()
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "keyword")

  def test_routed_topic_tip_wins_over_a_keyword_match_on_another_topic(self):
    """D22, and the bug it fixes.

    Measured on Deck 2026-08-17: this sentence routes to steam_input, then retrieval threw the
    topic away and returned the gamescope tip "If game ignores resolution, set in-game
    resolution to match gamescope target" -- a lexical match on *ignores*, beating ten
    steam_input tips that were in the corpus.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="speed",
      question="the game only responds to the touchpad and ignores the sticks",
      app_id="",
      app_name="",
      domain="compat",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    tips = [ln for ln in result.text_block.splitlines() if ln.startswith("[Tip:")]
    self.assertTrue(tips)
    self.assertIn("steam_input", tips[0])
    self.assertNotIn("gamescope", tips[0])

  def test_topic_recall_reaches_tips_that_share_no_word_with_the_question(self):
    """Why a ranking preference alone could not fix this.

    Measured 2026-08-18: for three of the four KB-ROUTER-01 sentences the on-topic tips were
    not ranked low, they were absent -- 0 of 8 storage tips reached the keyword candidate list.
    You cannot promote a card that was never a candidate.
    """
    conn = _get_connection(str(SEED_DB))
    question = "I'm out of room and want my installs on the memory card instead"
    by_keyword = _search_compat_patterns(conn, query=_expand_query(question, ""), top_k=30)
    self.assertNotIn("storage", [c.name for c in by_keyword])

    recalled = _compat_tips_for_topics(
      conn,
      topics=match_compat_corpus_topics(question),
      exclude_ids=set(),
      top_k=COMPAT_TOPIC_RECALL_K,
    )
    self.assertTrue(recalled)
    self.assertEqual({c.name for c in recalled}, {"storage"})

  def test_topic_preference_is_not_a_filter(self):
    """D22 chose preference over filter, so a clearly better match elsewhere still surfaces.

    This question routes to proton *and* crash, but says "windows" outright, and the
    windows_steam tips keep their place. If this ever returns proton-only, the weight has been
    raised into filter territory and D22 no longer holds.

    Needs compat vectors: this asserts the cosine-ordered result. The test directly below is
    the same claim for a corpus built without an embed model, and that one always runs.
    """
    self._require_seed_vectors("compat")
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="expert",
      question="my windows game shuts itself the moment the loading screen appears",
      app_id="",
      app_name="",
      domain="compat",
      pc_ip="",
    )
    topics = [ln for ln in result.text_block.splitlines() if ln.startswith("[Tip:")]
    self.assertTrue(any("windows_steam" in ln for ln in topics))

  def test_topic_preference_does_not_need_an_embed_model(self):
    """A Deck without nomic installed still gets the routing fix, just without cosine order."""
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
        ask_mode="speed",
        question="my playstation 2 games run at half speed on the handheld",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="",
      )
    tips = [ln for ln in result.text_block.splitlines() if ln.startswith("[Tip:")]
    self.assertTrue(tips)
    self.assertIn("emudeck", tips[0])

  def test_compat_keyword_when_nomic_missing(self):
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
        ask_mode="speed",
        question="proton shader cache deck",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "keyword")

  def test_compat_embed_failure_falls_back(self):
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
      side_effect=OllamaEmbedError("timeout"),
    ):
      # Expert, not Speed: since D62 #2, Speed never attempts the embed at all (its own
      # test is test_speed_mode_never_pays_for_the_meaning_search_compat), so this needs a
      # declared mode to reach the embed-failure fallback path being pinned here.
      result = retrieve_knowledge_context(
        settings,
        ask_mode="expert",
        question="proton crash deck sleep",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "keyword_embed_unavailable")

  def test_best_meaning_score_reads_the_max_across_the_pool(self):
    """The D87 floor reads the strongest match in the whole pool, not any one card's rank."""
    vectors = {1: [1.0, 0.0], 2: [0.0, 1.0], 3: [0.6, 0.8]}
    self.assertAlmostEqual(_best_meaning_score(vectors, [1.0, 0.0]), 1.0)
    self.assertIsNone(_best_meaning_score({}, [1.0, 0.0]))

  def test_question_without_game_name_drops_both_words_of_a_two_word_title(self):
    """HONESTY-TEXT-GAME-01, part two: "Black Mesa" strips both "black" and "mesa", leaving
    the rest of the question -- filler words included -- in its original order."""
    self.assertEqual(
      _question_without_game_name("black mesa how do i tame a horse", "Black Mesa"),
      "how do i tame a horse",
    )

  def test_question_without_game_name_is_none_when_nothing_is_left(self):
    """A question that is only the game's own name has nothing left to measure a second
    time -- the caller in retrieve_knowledge_context reads "" as "skip this, leave it None"."""
    self.assertEqual(_question_without_game_name("Black Mesa", "Black Mesa"), "")

  def test_best_meaning_without_game_name_is_measured_separately_from_the_raw_question(self):
    """HONESTY-TEXT-GAME-01, part two (plan 56 lane K): when the game reached retrieval only
    because the question named it, retrieve_knowledge_context embeds the question a second
    time with the game's own name stripped out, against the same candidate pool -- so a game
    name repeated in every one of its own cards can no longer be the only reason the meaning
    score looks like a real match. Retrieval and which cards attach are untouched: only the
    reported score differs between the two calls, controlled here by which text was embedded."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    conn = _get_connection(str(SEED_DB))
    ids = [
      int(r[0])
      for r in conn.execute("SELECT section_id FROM sections WHERE game_id = 2")
    ]

    def _fake_embed(pc_ip, texts, **kwargs):
      # The raw call carries "galactic" (part of the resolved title); the stripped call does
      # not. Returning a different unit vector for each lets the two best-meaning scores be
      # told apart deterministically once dotted against the fixed pool below.
      text = texts[0].lower()
      if "galactic" in text:
        return [[1.0, 0.0] + [0.0] * 766]
      return [[0.0, 1.0] + [0.0] * 766]

    with _hybrid_hooked(
      {"side_effect": _fake_embed},
      {sid: [0.6, 0.8] + [0.0] * 766 for sid in ids},
    ):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="Deep Rock Galactic Survivor Dreadnought weak point",
        app_id="",
        app_name="",
        text_resolved_title="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertTrue(result.attached)
    self.assertAlmostEqual(result.best_meaning, 0.6)
    self.assertAlmostEqual(result.best_meaning_without_game_name, 0.8)

  def test_best_meaning_without_game_name_stays_none_without_a_text_resolved_title(self):
    """A running game never fills this field in -- the raw question already is the real
    question, there is nothing of the game's own name to strip out of it."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    with _hybrid_hooked(
      {"return_value": [[1.0, 0.0] + [0.0] * 766]},
      {3: [0.6, 0.8] + [0.0] * 766},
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
    self.assertIsNotNone(result.best_meaning)
    self.assertIsNone(result.best_meaning_without_game_name)

  def test_the_blend_is_told_the_question_and_which_notes_the_meaning_search_found(self):
    """Plan 104 lane R1, at the plugin's own entry point: the crowding cap and the "Starting out"
    rule are only as good as what retrieve_knowledge_context hands the blend. It must pass the
    question (so a "how do i start" question can lift the starting note) and name as
    meaning-found only the notes the vector pass added, not the ones the word search returned."""
    settings = {"use_local_knowledge_base": True, "rag_corpus_path": str(SEED_DB.parent)}
    game_two = _get_connection(str(SEED_DB)).execute(
      "SELECT section_id FROM sections WHERE game_id = 2"
    )
    ids = [row[0] for row in game_two]
    weak = [0.3, 0.0] + [0.0] * 766
    vectors = dict.fromkeys(ids, weak)
    vectors[3] = [0.9, 0.0] + [0.0] * 766  # Glyphid Dreadnought, a word hit
    other = next(sid for sid in ids if sid != 3)
    vectors[other] = [0.95, 0.0] + [0.0] * 766  # a note only the meaning search can have found
    seen: dict = {}
    real = kb_service._fuse_cards_by_rrf

    def _spy(cards, query_vector, vectors_by_id, **kwargs):
      seen.update(kwargs)
      seen["word_ids"] = {c.section_id for c in cards}
      return real(cards, query_vector, vectors_by_id, **kwargs)

    question = "Glyphid Dreadnought weak point"
    with _hybrid_hooked({"return_value": [[1.0, 0.0] + [0.0] * 766]}, vectors), mock.patch.object(
      kb_service, "_fuse_cards_by_rrf", side_effect=_spy
    ):
      retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question=question,
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    self.assertEqual(seen["question"], question)
    self.assertIn(3, seen["word_ids"])
    self.assertIn(other, seen["meaning_found_ids"])
    self.assertFalse(seen["meaning_found_ids"] & seen["word_ids"])

  def test_a_typed_game_name_hands_the_blend_the_question_vector_without_it(self):
    """Plan 107 lane KB: the last-seat step reads closeness without a typed game name, so
    retrieve_knowledge_context hands the blend the second vector it already makes for the "No close
    match" line, and hands it nothing when the game came from the running app."""
    settings = {"use_local_knowledge_base": True, "rag_corpus_path": str(SEED_DB.parent)}
    game_two = _get_connection(str(SEED_DB)).execute(
      "SELECT section_id FROM sections WHERE game_id = 2"
    )
    vectors = {int(row[0]): [0.6, 0.8] + [0.0] * 766 for row in game_two}
    handed: list = []
    real = kb_service._fuse_cards_by_rrf

    def _spy(cards, query_vector, vectors_by_id, **kwargs):
      handed.append(kwargs.get("vector_without_game_name"))
      return real(cards, query_vector, vectors_by_id, **kwargs)

    def _embed(pc_ip, texts, **kwargs):
      # The question as typed carries "galactic"; with the game's name left out it does not.
      named = "galactic" in texts[0].lower()
      return [([1.0, 0.0] if named else [0.0, 1.0]) + [0.0] * 766]

    with _hybrid_hooked({"side_effect": _embed}, vectors), mock.patch.object(
      kb_service, "_fuse_cards_by_rrf", side_effect=_spy
    ):
      for app_id, typed_title in (("", "Deep Rock Galactic: Survivor"), ("2321470", "")):
        retrieve_knowledge_context(
          settings,
          ask_mode="strategy",
          question="Deep Rock Galactic Survivor Dreadnought weak point",
          app_id=app_id,
          app_name="",
          text_resolved_title=typed_title,
          domain="strategy",
          pc_ip="127.0.0.1:11434",
        )
    self.assertEqual(handed[0][:2], [0.0, 1.0])
    self.assertIsNone(handed[1])

  def _retrieve_proton_compat_with_meaning_scores(self, compat_vectors):
    """Ask the seed corpus's troubleshooting tips "why is my game crashing proton issue" (five
    real tips in its keyword pool, per test_compat_hybrid_reranks_when_nomic_available) in
    Expert mode, with the meaning search mocked: the question embeds to [1.0, 0.0, ...], so a
    tip's meaning score is just the first component of the vector given for it here."""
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
      return_value=compat_vectors,
    ):
      return retrieve_knowledge_context(
        settings,
        ask_mode="expert",
        question="why is my game crashing proton issue",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="127.0.0.1:11434",
      )

  def test_compat_meaning_floor_blocks_a_below_floor_pool_end_to_end(self):
    """D87: a keyword/topic pool whose best meaning score never clears the floor attaches
    nothing at all -- not the weakest tip in the pool, and not the compat fallback either.

    Every mocked vector is orthogonal to the query, so the best meaning score in the pool is
    0.0, well under COMPAT_MEANING_FLOOR.
    """
    result = self._retrieve_proton_compat_with_meaning_scores(
      {1: [0.0, 1.0] + [0.0] * 766, 2: [0.0, 1.0] + [0.0] * 766},
    )
    self.assertFalse(result.attached)
    self.assertEqual(result.text_block, "")
    self.assertTrue(result.notes.startswith("routed_nothing_fit"))

  def test_compat_meaning_floor_leaves_a_confident_pool_alone(self):
    """The floor reads the pool's best score, so one strong card keeps the whole pool attached
    even when other candidates in it score near zero."""
    result = self._retrieve_proton_compat_with_meaning_scores(
      {1: [1.0, 0.0] + [0.0] * 766, 2: [0.0, 1.0] + [0.0] * 766},
    )
    self.assertTrue(result.attached)
    self.assertEqual(result.retrieval_method, "hybrid")

  def test_compat_meaning_floor_rejects_a_score_at_the_old_junk_ceiling(self):
    """The floor must sit ABOVE the junk ceiling it was measured from, not on it.

    Found 2026-09-25: COMPAT_MEANING_FLOOR was set to the same rounded number the junk
    ceiling was measured at (0.5044), and the rejection check is strict less-than, so a pool
    whose best score lands exactly on that old number was not "below the cut-off" and still
    attached. Pinned here at that exact value so a future rounding of the floor back down to
    the ceiling it is measured from fails this test rather than shipping quietly.
    """
    # The meaning score is this vector's first component: 0.5044, the old junk ceiling this
    # floor used to sit exactly on.
    result = self._retrieve_proton_compat_with_meaning_scores({1: [0.5044, 0.0] + [0.0] * 766})
    self.assertFalse(result.attached)
    self.assertTrue(result.notes.startswith("routed_nothing_fit"))
