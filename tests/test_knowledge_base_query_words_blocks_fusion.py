"""Title: Knowledge base: question words, the notes block, and the blend of word and meaning search

Purpose: Pin how a question is turned into search words, how the notes block drops whole cards and shows its trust level, why a hybrid search is refused on an old library or a mismatched model, and how reciprocal rank fusion orders cards with and without vectors.
Used for: backend/knowledge/knowledge_base_service.py (_fts_match_query(), _expand_query(), _format_block(), _fuse_cards_by_rrf(), _attached_keyword_score()).
Solves: These are the small, mostly seed-free checks of the search's building blocks; they sat among the end-to-end tests and are now read together.
Does not: Run a whole question through retrieve_knowledge_context() end to end for the vector recall pass: tests/test_knowledge_base_hybrid_vector_recall.py does that.
"""

from unittest import mock
from backend.knowledge.knowledge_base_service import (
    EmbeddingDimensionMismatch,
    KnowledgeCard,
    _attached_keyword_score,
    retrieve_knowledge_context,
    _expand_query,
    _format_block,
    _fts_match_query,
    _fuse_cards_by_rrf,
)
from knowledge_base_service_support import (
    SeedLibraryTestCase,
    SEED_DB,
)


class QueryWordsBlocksAndFusionTests(SeedLibraryTestCase):
  @staticmethod
  def _card(section_id: int, name: str) -> KnowledgeCard:
    return KnowledgeCard(
      section_id, 2, "Game", "boss", name, f"card {name}", "", "", None, None, "fallback_no_source"
    )

  def test_rrf_promotes_a_card_the_vectors_favour(self):
    """A weak keyword hit that the vectors love climbs, without simply taking over.

    Rewritten from test_rerank_cards_by_vector_orders_by_similarity (R5), which asserted the
    cosine-only sort this replaces. Fusion is consensus, not override: D is 4th on keywords
    and 1st on vectors, so it lands 2nd overall rather than 1st.
    """
    cards = [self._card(i, n) for i, n in enumerate("ABCDE", start=1)]
    # Query [1, 0]; dot product orders the vector list D > A > B > C > E.
    vectors = {4: [1.0, 0.0], 1: [0.9, 0.0], 2: [0.8, 0.0], 3: [0.7, 0.0], 5: [0.6, 0.0]}
    fused = _fuse_cards_by_rrf(cards, [1.0, 0.0], vectors, top_k=5)
    self.assertEqual([c.name for c in fused], ["A", "D", "B", "C", "E"])

  def test_rrf_keeps_top_keyword_hit_when_its_vector_is_missing(self):
    """Direct regression on the cosine-only reranker, and on naive RRF.

    The old code appended vectorless cards after every vector-scored card, so the #1 keyword
    hit lost to a marginal cosine match purely for lacking a vector. Textbook RRF rebuilds
    that same exile by omission — a card absent from the vector list scores 0 from it, and on
    a 30-card shortlist even the worst vectored card then outranks the best keyword hit.
    Backfilling the missing rank is what keeps A on top here.
    """
    cards = [self._card(i, n) for i, n in enumerate("ABCDE", start=1)]
    # A is the best keyword hit and the only card whose vector never got baked.
    vectors = {2: [0.5, 0.0], 3: [0.6, 0.0], 4: [0.7, 0.0], 5: [0.8, 0.0]}
    fused = _fuse_cards_by_rrf(cards, [1.0, 0.0], vectors, top_k=5)
    self.assertEqual(fused[0].name, "A")

  def test_fts_query_drops_function_words(self):
    self.assertEqual(
      _fts_match_query("How do I beat King Dodongo"),
      '"beat" OR "King" OR "Dodongo"',
    )

  def test_fts_query_is_empty_when_only_function_words(self):
    """No match beats a junk match.

    Every one of these terms appears in nearly every card, so an OR over them used to return
    eight seed cards scoring 1.9-5.2 — above several genuine compat hits. Returning "" sends
    the caller to the genre/compat fallback instead.
    """
    self.assertEqual(_fts_match_query("the a of and to it is"), "")
    self.assertEqual(_fts_match_query("how do i"), "")

  def test_fts_query_keeps_weak_but_meaningful_words(self):
    """The stopword list is function words only, and stays that way.

    "best" reads like filler in "the best thing to do", and like the whole question in "best
    build for this boss". A term wrongly added to the list fails invisibly — it just quietly
    stops matching — so the list is not grown to catch marginal queries. The relevance floor
    and the vector half of fusion handle those.
    """
    self.assertEqual(
      _fts_match_query("what is the best thing to do here"),
      '"best" OR "thing" OR "here"',
    )

  def test_fts_query_contraction_leaves_no_stray_short_word(self):
    """A contraction must not leave a bare "s" / "t" / etc. behind as its own search word.

    ``\\w+`` alone splits "there's" into "there" + a lone "s", and "can't" into "can" + a
    lone "t" -- single-letter terms that then match almost any card by coincidence (found on
    the release corpus: 9 of 18 false per-game-tip candidates were nothing but this, see
    ``GAME_TIP_REROUTE_FLOOR``'s comment). Every stopword here ("there", "a", "that", "me",
    "i", "can") is dropped as filler either way -- the only thing this test pins is that no
    stray ending survives them. Proven by breaking the fix: reverting
    ``_CONTRACTION_ENDING_RE`` to a no-op regex makes this fail with a bare '"s"' in the
    result.
    """
    result = _fts_match_query("there's a boss that keeps beating me, i can't win")
    self.assertEqual(result, '"boss" OR "keeps" OR "beating" OR "win"')
    self.assertNotIn('"s"', result)
    self.assertNotIn('"t"', result)

  def test_expand_query_drops_app_name_once_the_game_is_resolved(self):
    # Already scoped by game_id, so the title is pure BM25 noise that favours cards
    # repeating it.
    self.assertEqual(
      _expand_query("How do I beat King Dodongo", "Ocarina of Time", game_resolved=True),
      "How do I beat King Dodongo",
    )

  def test_expand_query_prepends_app_name_when_the_game_is_unresolved(self):
    # Prepended, not appended: past the token cap it was silently discarded.
    self.assertEqual(
      _expand_query("How do I beat King Dodongo", "Ocarina of Time", game_resolved=False),
      "Ocarina of Time How do I beat King Dodongo",
    )

  def _tiered_card(self, section_id: int, name: str, tier: str, body: str = "body") -> KnowledgeCard:
    return KnowledgeCard(
      section_id, 2, "Game", "boss", name, body, "https://example.test/x", "CC BY-SA", None, None, tier
    )

  def test_block_trust_tier_is_the_lowest_present(self):
    """A block states one tier for everything in it, so it must be the weakest claim.

    Was cards[0].trust_tier, so one wiki_verified card at the front labelled two
    fallback_no_source cards behind it as verified.
    """
    cards = [
      self._tiered_card(1, "A", "wiki_verified"),
      self._tiered_card(2, "B", "fallback_no_source"),
      self._tiered_card(3, "C", "wiki_no_patch"),
    ]
    _text, trust, _sources = _format_block(
      cards, fallback_text=None, domain="strategy", max_bytes=10_000
    )
    self.assertEqual(trust, "fallback_no_source")

  def test_block_drops_whole_cards_and_keeps_the_end_sentinel(self):
    """Byte-slicing cut the last card mid-sentence and took the sentinel with it."""
    cards = [self._tiered_card(i, f"Card{i}", "wiki_verified", body="X" * 400) for i in range(1, 6)]
    text, _trust, sources = _format_block(
      cards, fallback_text=None, domain="strategy", max_bytes=1_200
    )
    self.assertTrue(text.endswith("--- End local knowledge base ---"))
    self.assertLessEqual(len(text.encode("utf-8")), 1_200)
    # Whole cards only: every card named in the block is present in full.
    for i in range(1, 6):
      if f"Card{i}" in text:
        self.assertIn("X" * 400, text)
    # Sources describe surviving cards only.
    self.assertLess(len(sources), len(cards))
    self.assertEqual(len(sources), text.count("[Game / boss:"))
    self.assertIn("omitted to fit budget", text)

  def test_block_returns_nothing_when_not_even_one_card_fits(self):
    cards = [self._tiered_card(1, "Huge", "wiki_verified", body="X" * 5_000)]
    text, _trust, sources = _format_block(
      cards, fallback_text=None, domain="strategy", max_bytes=200
    )
    self.assertEqual(text, "")
    self.assertEqual(sources, [])

  def test_v2_corpus_refuses_hybrid_and_says_why(self):
    """A pre-v3 corpus baked bare documents; querying it with a prefixed vector is garbage.

    Nothing in the file distinguishes the two — same model, same dimension — so the manifest's
    embedding_variant is the only signal, and its absence has to fail closed.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    v2_manifest = {"version": "1", "embedding_model": "nomic-embed-text"}  # no embedding_variant
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service._load_corpus_manifest",
      return_value=v2_manifest,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.corpus_has_usable_section_vectors",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service.embed_texts",
      side_effect=AssertionError("must not embed against an incompatible corpus"),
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

  def test_mismatched_embedding_model_refuses_hybrid(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    other_model = {
      "version": "1",
      "embedding_variant": "nomic-prefixed-v1",
      "embedding_model": "bge-m3",
    }
    with mock.patch(
      "backend.knowledge.knowledge_base_service.nomic_embed_available",
      return_value=True,
    ), mock.patch(
      "backend.knowledge.knowledge_base_service._load_corpus_manifest",
      return_value=other_model,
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
    self.assertEqual(result.retrieval_method, "keyword_embed_unavailable")

  def test_query_embedding_carries_the_search_query_prefix(self):
    """Runtime must prefix queries the same way the builder prefixed documents."""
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
      retrieve_knowledge_context(
        settings,
        ask_mode="strategy",
        question="Glyphid Dreadnought weak point",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="127.0.0.1:11434",
      )
    sent = embed.call_args[0][1]
    self.assertEqual(len(sent), 1)
    self.assertTrue(sent[0].startswith("search_query: "))

  def test_relevance_floor_leaves_a_junk_compat_ask_unattached(self):
    """Off-topic Asks used to attach a card anyway, and the prompt cites what it attaches.

    Compat has no genre fallback, so the floor is visible end to end here: every candidate is
    below it, _compat_fallback finds nothing either, and the block is not built.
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
        ask_mode="speed",
        question="how do i cook pasta for dinner tonight",
        app_id="",
        app_name="",
        domain="compat",
        pc_ip="127.0.0.1:11434",
      )
    self.assertFalse(result.attached)
    self.assertEqual(result.text_block, "")

  def test_followup_header_swamps_the_query_it_is_prepended_to(self):
    """Why game_ai_request retrieves on question_for_retrieval, not question_for_model.

    The header is byte-for-byte identical on every follow-up, and it is long. Prepended to the
    question and passed through the token cap, it displaces the user's own words — so every
    follow-up Ask in the product searched the same boilerplate. This pins the mechanism; that
    the two call sites now pass lane.text is covered on device (testing.md KB rows).
    """
    from backend.prompts.ollama_prompts import build_reply_followup_context_block

    question = "what about the second phase"
    header = build_reply_followup_context_block("shorter", "How do I beat King Dodongo?", "Roll.")

    polluted = _fts_match_query(f"{header}\n{question}")
    clean = _fts_match_query(question)

    self.assertIn("REPLY", polluted)
    self.assertNotIn("phase", polluted)  # the actual question never reaches the index
    self.assertEqual(clean, '"about" OR "second" OR "phase"')

  def test_rrf_without_any_vectors_preserves_keyword_order(self):
    cards = [self._card(i, n) for i, n in enumerate("ABCDE", start=1)]
    fused = _fuse_cards_by_rrf(cards, [1.0, 0.0], {}, top_k=5)
    self.assertEqual([c.name for c in fused], ["A", "B", "C", "D", "E"])

  def test_rrf_dimension_mismatch_raises_rather_than_truncating(self):
    cards = [
      KnowledgeCard(1, 2, "Game", "boss", "A", "c", "", "", None, None, "fallback_no_source"),
    ]
    with self.assertRaises(EmbeddingDimensionMismatch):
      _fuse_cards_by_rrf(cards, [1.0, 0.0, 0.0], {1: [1.0, 0.0]}, top_k=1)

  def test_attached_keyword_score_reads_the_best_attached_card_not_just_the_first(self):
    """Roadmap: "The 'no close match' line reads wrong next to a note the reply used."

    Hollow Knight boss question, 2026-09-18: fusion put "Starting out in Hollow Knight" first
    with no keyword support at all, while the reply was built on "Broken Vessel", attached
    second with a real keyword hit. Reading only cards[0].bm25_score missed that second card
    entirely and printed "no close match" under a reply that plainly used a note. The strongest
    score among every attached card is what the check needs instead.
    """
    thin_first = self._tiered_card(1, "Starting out in Hollow Knight", "wiki_no_patch")
    thin_first.bm25_score = 0.0
    real_second = self._tiered_card(2, "Broken Vessel", "wiki_no_patch")
    real_second.bm25_score = 4.7
    self.assertEqual(_attached_keyword_score([thin_first, real_second]), 4.7)
    # Order does not matter -- the strongest score wins regardless of fusion position.
    self.assertEqual(_attached_keyword_score([real_second, thin_first]), 4.7)
    # Empty pool (the fallback-card path): 0.0, same as before this fix.
    self.assertEqual(_attached_keyword_score([]), 0.0)
