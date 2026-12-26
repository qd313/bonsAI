"""Title: Knowledge base: stacked context, suggested chips, the coverage summary

Purpose: Pin how the notes block is stacked with the troubleshooting block inside its byte budget, which chips the library suggests for a covered and an uncovered game, and what the coverage summary and the no-close-match line say for a running game and for a game named in the question.
Used for: backend/knowledge/knowledge_base_service.py (stack_context_blocks(), suggest_chip_candidates(), summarize_kb_coverage()) and the seed library built by tests/knowledge_base_service_support.py.
Solves: A person sees these results as the chips under the question box and the line over the notes; the file keeps them in one place instead of in the middle of a 3,800-line file.
Does not: Cover the order or size of the chip pool in full (tests/test_knowledge_base_chip_order.py and tests/test_knowledge_base_chip_pool_size.py do), or the ranking of notes.
"""

from backend.knowledge.knowledge_base_service import (
    kb_coverage_to_transparency,
    resolve_title_from_question,
    retrieve_knowledge_context,
    session_rag_chip_candidates_to_rpc,
    stack_context_blocks,
    suggest_chip_candidates,
    summarize_kb_coverage,
    _COMPAT_CHIP_TEMPLATES,
    _curtail_section_to_chip,
)
from backend.knowledge.kb_not_in_notes_notice import should_show_no_close_match_notice
from knowledge_base_service_support import (
    SeedLibraryTestCase,
    SEED_DB,
)


class ContextChipsAndCoverageTests(SeedLibraryTestCase):
  def test_stack_context_proton_first(self):
    stacked = stack_context_blocks(
      proton_text="--- Proton logs ---\nline1",
      knowledge_text="--- Local knowledge base ---\ncard1",
      max_total_bytes=10_000,
    )
    self.assertLess(stacked.text.index("Proton"), stacked.text.index("Local knowledge"))
    self.assertTrue(stacked.proton_attached)
    self.assertTrue(stacked.knowledge_attached)

  def test_stack_context_skips_empty_blocks(self):
    stacked = stack_context_blocks(
      proton_text="",
      knowledge_text="--- Local knowledge base ---\ncard1",
      max_total_bytes=10_000,
    )
    self.assertTrue(stacked.text.startswith("--- Local knowledge base ---"))
    self.assertFalse(stacked.proton_attached)
    self.assertTrue(stacked.knowledge_attached)

  def test_stack_context_byte_budget(self):
    stacked = stack_context_blocks(
      proton_text="P" * 5000,
      knowledge_text="K" * 5000,
      max_total_bytes=6000,
    )
    self.assertLessEqual(len(stacked.text.encode("utf-8")), 6200)

  def test_stack_context_reports_a_starved_knowledge_block(self):
    """Proton logs take budget first, so the KB block can be truncated or dropped outright.

    Transparency is built from these flags, so a starved block must not be reportable as
    attached — that was the bug: kb_attached=True with sources cited for text the model
    never received.
    """
    stacked = stack_context_blocks(
      proton_text="P" * 5900,
      knowledge_text="--- Local knowledge base ---\n" + "K" * 5000,
      max_total_bytes=6000,
    )
    self.assertTrue(stacked.proton_attached)
    self.assertFalse(stacked.knowledge_attached)

  def test_stack_context_drops_knowledge_entirely_when_no_budget_remains(self):
    stacked = stack_context_blocks(
      proton_text="P" * 6000,
      knowledge_text="--- Local knowledge base ---\ncard1",
      max_total_bytes=6000,
    )
    self.assertTrue(stacked.proton_attached)
    self.assertFalse(stacked.knowledge_attached)
    self.assertNotIn("Local knowledge", stacked.text)

  def test_suggest_chip_candidates_kb_off(self):
    settings = {
      "use_local_knowledge_base": False,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(
      settings,
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    self.assertFalse(result.ok)
    self.assertEqual(result.reason, "kb_off")
    self.assertEqual(result.candidates, [])

  def test_summarize_kb_coverage_kb_off(self):
    summary = summarize_kb_coverage(
      {"use_local_knowledge_base": False},
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    self.assertEqual(summary.status, "kb_off")
    self.assertEqual(kb_coverage_to_transparency(summary)["kb_coverage_status"], "kb_off")

  def test_summarize_kb_coverage_sections_for_covered_game(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    summary = summarize_kb_coverage(
      settings,
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    self.assertEqual(summary.status, "sections")
    self.assertGreater(summary.section_count, 0)

  def test_summarize_kb_coverage_missing_corpus(self):
    summary = summarize_kb_coverage(
      {"use_local_knowledge_base": True, "rag_corpus_path": "/nonexistent/path"},
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    self.assertEqual(summary.status, "corpus_missing")

  def test_summarize_kb_coverage_no_app_running(self):
    """Desktop context (nothing running) is distinct from a running game the corpus can't match.

    Before this status existed both cases collapsed onto "app_unresolved", which made Show
    details claim a running game could not be matched even when no game was running at all.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    summary = summarize_kb_coverage(settings, app_id="", app_name="")
    self.assertEqual(summary.status, "no_app")

  def test_summarize_kb_coverage_counts_a_question_named_game_as_covered(self):
    """Roadmap: "Neither honesty line can appear when the game is only named in the question".

    With nothing running, "black mesa how do i tame a horse" resolves a text title
    (D19), but the coverage summary used to run before that resolution and never saw
    it -- it read the empty app_id/app_name as "no_app" (desktop, nothing to check), the
    same status a genuinely idle Deck gets. Threading the resolved title through fixes
    that: the game named in the question now counts as covered, same as a running one.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    title = resolve_title_from_question(settings, "black mesa how do i tame a horse")
    self.assertEqual(title, "Black Mesa")
    summary = summarize_kb_coverage(
      settings, app_id="", app_name="", text_resolved_title=title
    )
    self.assertEqual(summary.status, "sections")
    self.assertGreater(summary.section_count, 0)

  def test_summarize_kb_coverage_running_game_is_unaffected_by_a_stray_text_title(self):
    """A running game's AppID always wins in `_resolve_game_id`; passing a text title too

    (which should not happen in practice -- game_ai_request.py only resolves one when
    nothing is running) must change nothing.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    plain = summarize_kb_coverage(
      settings, app_id="2321470", app_name="Deep Rock Galactic: Survivor"
    )
    with_stray_title = summarize_kb_coverage(
      settings,
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      text_resolved_title="Portal 2",
    )
    self.assertEqual(plain.status, with_stray_title.status)
    self.assertEqual(plain.section_count, with_stray_title.section_count)

  def test_question_named_game_wrong_note_now_gets_the_no_close_match_line(self):
    """The wrong-subject example from the same roadmap entry, followed all the way to the

    honesty-line check: "how do i tame a horse" has nothing to do with Black Mesa, a note
    still attaches (through meaning search alone, no keyword support), and that combination
    is exactly what `should_show_no_close_match_notice` is for -- but only once the coverage
    status reads "sections" instead of the pre-fix "no_app".
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    title = resolve_title_from_question(settings, "black mesa how do i tame a horse")
    coverage = summarize_kb_coverage(
      settings, app_id="", app_name="", text_resolved_title=title
    )
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i tame a horse",
      app_id="",
      app_name="",
      text_resolved_title=title,
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertTrue(
      should_show_no_close_match_notice(
        ask_mode="strategy",
        kb_attached=result.attached,
        kb_coverage_status=coverage.status,
        kb_domain="strategy",
        kb_best_meaning=result.best_meaning,
        kb_top_card_keyword_score=result.top_card_keyword_score,
      )
    )

  def test_question_named_game_right_note_gets_no_honesty_line(self):
    """Same plumbing, a real Black Mesa topic: no line, because the keyword half backs it up."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    title = resolve_title_from_question(settings, "black mesa how do i beat the gonarch")
    coverage = summarize_kb_coverage(
      settings, app_id="", app_name="", text_resolved_title=title
    )
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i beat the gonarch",
      app_id="",
      app_name="",
      text_resolved_title=title,
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Gonarch", result.text_block)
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

  def test_summarize_kb_coverage_app_unresolved_when_game_running_but_unmatched(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    summary = summarize_kb_coverage(
      settings,
      app_id="999999999",
      app_name="Some Game Not In The Corpus",
    )
    self.assertEqual(summary.status, "app_unresolved")

  def test_suggest_chip_candidates_missing_corpus(self):
    result = suggest_chip_candidates(
      {"use_local_knowledge_base": True, "rag_corpus_path": "/nonexistent/path"},
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    self.assertFalse(result.ok)
    self.assertEqual(result.reason, "corpus_missing")

  def test_suggest_chip_candidates_appid_hit(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(
      settings,
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    self.assertTrue(result.ok)
    texts = [c.text for c in result.candidates]
    self.assertTrue(any("Dreadnought" in t for t in texts))
    dreadnought = next(c for c in result.candidates if "Dreadnought" in c.text)
    self.assertEqual(dreadnought.category, "strategy")
    self.assertEqual(dreadnought.prefer_ask_mode, "strategy")
    self.assertTrue(any("Proton" in t for t in texts))

  def test_suggest_chip_candidates_exact_pool_for_a_covered_game(self):
    """Pin the whole candidate list, so any pool regression fails rather than degrades quietly.

    Before this policy the same corpus produced 29 candidates, 25 of them the template
    "Any known TOPIC issues for this game?" built from raw corpus topic slugs (steam_machine,
    bpm, desktop_mode, gaming_mode, wine, windows_steam, steamvr). Asserting the exact list
    catches a reintroduced fallback, a lifted cap, a reordering, or a new template - a
    "no slugs present" assertion could not, since the offending code path is now gone.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(
      settings,
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    self.assertTrue(result.ok)
    self.assertEqual(
      [c.text for c in result.candidates],
      [
        "How do I beat Glyphid Dreadnought?",
        "Tips for Hollow Bough in this game?",
        "How do I deal with Exploder?",
        "How do I use Red Sugar?",
        "What should I know about Mining and the run timer?",
        "How do I beat Dreadnought Twins?",
        "How do I deal with Praetorian?",
        "How do I use Nitra?",
        "What should I know about Classes?",
        "How do I deal with Acid Spitter?",
        "Any known Proton issues for this game?",
        "Any Steam Input issues for this game?",
      ],
    )
    self.assertEqual(
      [c.domain for c in result.candidates],
      ["strategy"] * 10 + ["compat", "compat"],
    )

  def test_chip_pool_draws_one_kind_at_a_time_rather_than_flooding(self):
    """Measured 2026-08-19: after the Phase 4 cards, Ocarina of Time's six chips were six
    "How do I beat X?" and its items and enemies were unreachable.

    Two things were wrong with that, and only one is cosmetic: the pool stopped representing
    the corpus, and a carousel a player is merely browsing offered six boss names at once.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
      "spoiler_tier": "open",
    }
    result = suggest_chip_candidates(
      settings,
      app_id="",
      app_name="The Legend of Zelda: Ocarina of Time",
    )
    self.assertTrue(result.ok)
    strategy = [c.text for c in result.candidates if c.domain == "strategy"]
    # At six chips this was exactly two; at ten the count depends on the kinds, so the row now
    # protects the thing that mattered: bosses never take half the pool.
    self.assertLess(sum(1 for t in strategy if t.startswith("How do I beat ")), len(strategy) / 2)
    # One of each other kind the title has, before any kind gets a second turn. This is a story game, so
    # its enemies and places get their chip only with Hide less (test_chip_names_story_games.py).
    self.assertIn("How do I deal with ReDead and Gibdo?", strategy)
    self.assertIn("How do I use Bottles?", strategy)
    self.assertIn("How do I get through Shadow Temple invisible floors?", strategy)

  def test_chip_pool_still_fills_from_one_kind_when_a_title_has_only_one(self):
    """The direction interleaving must not cost anything: the pool is still full (ten).

    Left 4 Dead 2 was the lopsided title -- seventeen cards filed as `mechanic` against two
    bosses and one area -- so a per-kind cap would have shrunk its pool. Round-robin keeps
    drawing from whatever is left once the other kinds run dry, so the count holds either way.

    **The pool composition assertion was relaxed on 2026-08-29 and the reason matters.** It used
    to pin "exactly three of the six say *What should I know about*", which was true only because
    the six special infected and a throwable were mis-filed as `mechanic`. Re-typing them under
    Phase 5 fixed the data, so that number is now 1, and re-pinning it at 1 would just be the same
    mistake against newer data. What the row actually protects is the count, plus the fact that
    interleaving reaches more than one kind -- so that is what is asserted.
    """
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(settings, app_id="550", app_name="Left 4 Dead 2")
    strategy = [c.text for c in result.candidates if c.domain == "strategy"]
    self.assertEqual(len(strategy), 10)
    openers = {t.split(" ")[0] + " " + t.split(" ")[1] for t in strategy}
    self.assertGreaterEqual(
      len(openers), 3, "interleaving should reach several kinds, got: %r" % (strategy,)
    )

  def test_enemy_and_item_cards_get_their_own_chip_wording(self):
    """"What should I know about Exploder?" is the fallback template, and it reads as though
    the corpus does not know what kind of thing it is holding."""
    self.assertEqual(_curtail_section_to_chip("enemy", "Exploder"), "How do I deal with Exploder?")
    self.assertEqual(_curtail_section_to_chip("item", "Bottles"), "How do I use Bottles?")
    self.assertEqual(
      _curtail_section_to_chip("mechanic", "Epona"), "What should I know about Epona?"
    )

  def test_starting_out_card_names_the_game_not_the_note(self):
    """D65: the chip says "How do I get started in <game>?" -- the game's own title, not

    the note's own name, which can be a shortened form ("Starting out in Melee" for "Super
    Smash Bros. Melee", per the real seed data)."""
    self.assertEqual(
      _curtail_section_to_chip(
        "starting_out", "Starting out in Melee", game_title="Super Smash Bros. Melee"
      ),
      "How do I get started in Super Smash Bros. Melee?",
    )

  def test_starting_out_card_falls_back_to_its_own_name_with_no_game_title(self):
    """A defensive fallback for a caller that has not looked the game title up -- every real
    row is named "Starting out in <game>", so stripping that prefix still reads right."""
    self.assertEqual(
      _curtail_section_to_chip("starting_out", "Starting out in Black Mesa"),
      "How do I get started in Black Mesa?",
    )

  def test_suggest_chip_candidates_caps_generic_compat_chips(self):
    """Generic compat chips are bounded so they cannot crowd out entity-named ones."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(
      settings,
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
    )
    compat = [c for c in result.candidates if c.domain == "compat"]
    strategy = [c for c in result.candidates if c.domain == "strategy"]
    self.assertLessEqual(len(compat), 2)
    self.assertTrue(strategy, "expected at least one entity-named candidate")
    # Entity-named candidates come first, because the composer walks the pool in order.
    self.assertEqual(result.candidates[: len(strategy)], strategy)

  def test_suggest_chip_candidates_uncovered_game_falls_back_to_static_seeds(self):
    """A game with no corpus sections returns ok False rather than generic-only chips."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(
      settings,
      app_id="999999999",
      app_name="Some Game Not In The Corpus",
    )
    self.assertFalse(result.ok)
    self.assertIn(result.reason, ("app_unresolved", "no_sections"))
    self.assertEqual(result.candidates, [])

  def test_suggest_chip_candidates_every_chip_is_corpus_grounded_or_curated(self):
    """The stated rule: a returned chip either names a corpus entity or is a curated topic."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(
      settings,
      app_id="",
      app_name="The Legend of Zelda: Ocarina of Time",
    )
    self.assertTrue(result.ok)
    curated = set(_COMPAT_CHIP_TEMPLATES.values())
    for candidate in result.candidates:
      if candidate.domain == "compat":
        self.assertIn(candidate.text, curated)
      else:
        self.assertEqual(candidate.domain, "strategy")
        self.assertEqual(candidate.prefer_ask_mode, "strategy")

  def test_suggest_chip_candidates_rpc_shape(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = suggest_chip_candidates(
      settings,
      app_id="",
      app_name="The Legend of Zelda: Ocarina of Time",
    )
    payload = session_rag_chip_candidates_to_rpc(result)
    self.assertTrue(payload["ok"])
    self.assertGreaterEqual(len(payload["candidates"]), 1)
    self.assertIn("text", payload["candidates"][0])
    self.assertIn("category", payload["candidates"][0])
