"""Title: Knowledge base: when it is asked, which notes attach, a game's own tips

Purpose: Pin the first decisions the notes search makes for a question: whether to look at all, whether a question about a game's launch settings is sent to that game's own tip, which notes are listed as attached and in what order after a thumbs-down, and what an older library without per-game tips still returns.
Used for: backend/knowledge/knowledge_base_service.py (should_retrieve_knowledge(), retrieve_knowledge_context()) and the seed library built by tests/knowledge_base_service_support.py.
Solves: These tests used to sit in one 3,800-line file; a change to the routing or the game-tip rules now has its own short file to read and run.
Does not: Cover chips, the coverage summary, meaning search or the ranking blend: those have their own files named test_knowledge_base_*.
"""

from unittest import mock
from backend.knowledge.knowledge_base_service import (
    retrieve_knowledge_context,
    should_retrieve_knowledge,
    _expand_query,
    _compat_tips_for_topics,
    _get_connection,
    _search_compat_patterns,
    _game_tip_query_terms,
    _reroute_to_game_tip_if_it_fits,
    _resolve_game_id,
    GAME_TIP_REROUTE_FLOOR,
)
from script_loader import load_script
from knowledge_base_service_support import (
    SeedLibraryTestCase,
    SEED_DB,
)


class RoutingAndGameTipTests(SeedLibraryTestCase):
  def test_should_retrieve_strategy_when_enabled(self):
    ok, domain = should_retrieve_knowledge(
      use_local_knowledge_base=True,
      ask_mode="strategy",
      question="How do I beat King Dodongo?",
      app_id="",
      app_name="The Legend of Zelda: Ocarina of Time",
    )
    self.assertTrue(ok)
    self.assertEqual(domain, "strategy")

  def test_should_retrieve_compat_on_troubleshooting(self):
    ok, domain = should_retrieve_knowledge(
      use_local_knowledge_base=True,
      ask_mode="speed",
      question="why is my game crashing proton issue",
      app_id="",
      app_name="",
    )
    self.assertTrue(ok)
    self.assertEqual(domain, "compat")

  def test_should_retrieve_compat_on_deck_sleep_proton(self):
    ok, domain = should_retrieve_knowledge(
      use_local_knowledge_base=True,
      ask_mode="speed",
      question="deck sleep resume proton black screen",
      app_id="",
      app_name="",
    )
    self.assertTrue(ok)
    self.assertEqual(domain, "compat")

  def test_should_not_retrieve_when_disabled(self):
    ok, domain = should_retrieve_knowledge(
      use_local_knowledge_base=False,
      ask_mode="strategy",
      question="boss help",
      app_id="",
      app_name="Zelda",
    )
    self.assertFalse(ok)
    self.assertEqual(domain, "")

  def test_per_game_tip_reroutes_a_speed_mode_question_the_topic_router_misses(self):
    """Plan 70 helper E2. Measured on the Deck 2026-09-26
    (workshop:test-evidence/plan70-R-R4-try2.json): "the text on screen looks blurry" never
    reaches Deep Rock Galactic: Survivor's own Render Scale tip, because Speed mode is not a
    declared-game Ask and neither the phrase gate nor the topic router recognise the word
    "blurry" alone -- so `should_retrieve_knowledge` hands this turn domain="strategy",
    exactly as it does here. The tip must still attach."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="speed",
      question="the text in this game looks blurry on my deck, how do i fix it",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Render Scale", result.text_block)

  def test_per_game_tip_reroutes_even_when_strategy_mode_locked_the_domain(self):
    """Same Deck bug, Strategy mode. `should_retrieve_knowledge` locks a declared-game Ask to
    domain="strategy" before it ever reads the question -- so a real troubleshooting question
    asked in Strategy mode reaches retrieval exactly as this test calls it, and the tip must
    still win out over that lock."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="the text on screen looks blurry on my deck",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("Render Scale", result.text_block)

  def test_per_game_tip_reroutes_a_launch_option_question_with_no_topic_match(self):
    """Same Deck evidence, Fallout 4: "what launch options should I use" matches no compat
    topic rule at all, so before this fix the maintainer's F4SE launch option never reached an
    answer and an unrelated strategy note (Stimpaks and chems) was attached instead."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="speed",
      question="how do i get mods working, what launch options should i use",
      app_id="377160",
      app_name="Fallout 4",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn('F4SE', result.text_block)

  def _dreadnought_result(self):
    """The "how do i beat the dreadnought" question for Deep Rock Galactic: Survivor, asked in
    Strategy mode against the seed corpus -- shared by the tests that read what it attaches."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    return retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="how do i beat the dreadnought",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
      pc_ip="",
    )

  def test_strategy_question_about_the_game_does_not_get_a_deck_tip(self):
    """The brief's own guard rail: a real strategy question about the same game that ships a
    per-game tip must stay clean. Deep Rock Galactic: Survivor's boss card attaches as usual;
    its unrelated Render Scale tip does not ride along."""
    result = self._dreadnought_result()
    self.assertTrue(result.attached)
    self.assertIn("Dreadnought", result.text_block)
    self.assertNotIn("Render Scale", result.text_block)

  def test_every_attached_card_is_listed_with_its_library_id_and_kind(self):
    """Plan 98 lane C: the ids ride beside the formatted block, one per card that fit the
    budget, in block order -- the screen needs them to send a thumbs-down to the right note.
    Read back from the library itself, so a wrong column would show here."""
    import sqlite3
    result = self._dreadnought_result()
    self.assertTrue(result.attached)
    self.assertEqual(len(result.attached_ids), len(result.sources))
    conn = sqlite3.connect(str(SEED_DB))
    try:
      for entry in result.attached_ids:
        self.assertEqual(entry["kind"], "note")
        row = conn.execute(
          "SELECT name FROM sections WHERE section_id = ?", (entry["section_id"],)
        ).fetchone()
        self.assertIsNotNone(row)
        self.assertEqual(row[0], entry["name"])
    finally:
      conn.close()

  def test_a_thumbs_down_moves_a_note_last_then_out_then_back(self):
    """Plan 98 lane C, at the level the Deck's check looks at: Deep Rock Galactic: Survivor, a
    Glyphid Dreadnought question. With nothing marked the notes attach as they always did; one
    down puts the first note last among the attached (and tags it lowered); three leave it out
    and the next candidate takes its place; undo puts it all back."""
    import tempfile
    from backend.knowledge import kb_demote_store

    settings = {"use_local_knowledge_base": True, "rag_corpus_path": str(SEED_DB.parent)}

    def attach():
      with mock.patch(
        "backend.knowledge.knowledge_base_service.nomic_embed_available", return_value=False
      ):
        return retrieve_knowledge_context(
          settings,
          ask_mode="strategy",
          question="how do i beat the glyphid dreadnought",
          app_id="2321470",
          app_name="Deep Rock Galactic: Survivor",
          domain="strategy",
          pc_ip="",
        )

    with tempfile.TemporaryDirectory() as folder, mock.patch.object(
      kb_demote_store, "_settings_dir", return_value=folder
    ):
      kb_demote_store.forget_cache()
      plain = attach()
      before = [e["section_id"] for e in plain.attached_ids]
      self.assertGreaterEqual(len(before), 2)
      self.assertFalse(any(e["demoted"] for e in plain.attached_ids))
      first = before[0]

      kb_demote_store.record_demote(first, "note", "wrong_tip")
      one = attach()
      self.assertEqual(one.attached_ids[-1]["section_id"], first)
      self.assertTrue(one.attached_ids[-1]["demoted"])
      self.assertEqual([e["section_id"] for e in one.attached_ids[:-1]], before[1:])

      kb_demote_store.record_demote(first, "note", "outdated")
      kb_demote_store.record_demote(first, "note", "wrong_edition")
      three = attach()
      after = [e["section_id"] for e in three.attached_ids]
      self.assertNotIn(first, after)
      self.assertEqual(len(after), len(before))
      self.assertNotIn("[Deep Rock Galactic: Survivor / boss: Glyphid Dreadnought]", three.text_block)
      for _ in range(3):
        kb_demote_store.record_demote(first, "note", "wrong_tip", undo=True)
      self.assertEqual([e["section_id"] for e in attach().attached_ids], before)

  def test_a_tip_turn_lists_its_tips_by_pattern_id(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="proton crash on launch after update",
      app_id="",
      app_name="",
      domain="compat",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertTrue(result.attached_ids)
    self.assertEqual({e["kind"] for e in result.attached_ids}, {"tip"})
    conn = _get_connection(str(SEED_DB))
    for entry in result.attached_ids:
      row = conn.execute(
        "SELECT topic FROM compat_patterns WHERE pattern_id = ?", (entry["section_id"],)
      ).fetchone()
      self.assertEqual(row["topic"], entry["name"])

  def test_a_different_games_own_tip_no_longer_attaches_to_this_game(self):
    """Plan 70 helper P. Measured on the release library, 2026-09-26: a Strategy question
    resolved to Fallout 4 also attached Deep Rock Galactic: Survivor's own Render Scale tip
    (pattern 162, app_id 2321470) alongside Fallout 4's own F4SE tip, because the general tip
    searches never looked at `compat_patterns.app_id` -- every per-game tip behaved like a
    shared one for every game. Proven by breaking: reverting the fix on this same question
    brings "Render Scale" back."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="my menu and HUD text is hard to read what launch options should i use",
      app_id="377160",
      app_name="Fallout 4",
      domain="strategy",
      pc_ip="",
    )
    self.assertTrue(result.attached)
    self.assertIn("F4SE", result.text_block)
    self.assertNotIn("Render Scale", result.text_block)

  def test_general_tip_searches_keep_a_games_own_tip_only_for_that_game(self):
    """Unit-level proof for both general tip searches' ``own_app_keys`` filter -- the keyword
    pass (`_search_compat_patterns`) and the topic-recall pass (`_compat_tips_for_topics`), the
    same guard on the same shape of leak (a topic match alone, no shared keyword needed, used to
    be enough for the topic-recall pass to hand back another game's tip). Deep Rock Galactic:
    Survivor's Render Scale tip (pattern 162) must appear only when DRG Survivor's own key is
    passed, never for a different game's key or for no game at all -- a general search with no
    game in context has no "own game" to prefer."""
    conn = _get_connection(str(SEED_DB))
    question = "my menu and HUD text is hard to read what launch options should i use"

    def _drg_tip_shows_up_for(search_fn, **extra_kwargs) -> dict:
      return {
        keys: 162 in {
          c.section_id for c in search_fn(own_app_keys=keys, **extra_kwargs)
        }
        for keys in ((), ("377160",), ("2321470",))
      }

    by_keyword = _drg_tip_shows_up_for(
      lambda **kw: _search_compat_patterns(conn, query=question, top_k=6, **kw)
    )
    by_topic = _drg_tip_shows_up_for(
      lambda **kw: _compat_tips_for_topics(
        conn, topics=["display"], exclude_ids=set(), top_k=50, **kw
      )
    )
    for label, result in (("keyword search", by_keyword), ("topic recall", by_topic)):
      self.assertEqual(
        result,
        {(): False, ("377160",): False, ("2321470",): True},
        f"{label} let the wrong game's tip through (or hid the right one): {result}",
      )

  def test_a_shared_tip_still_attaches_for_any_game(self):
    """The fix must not turn into a filter on shared tips too: a tip with no `app_id` (a plain
    Deck-wide tip) has to keep attaching no matter which game is running, or none at all."""
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    question = "my game keeps crashing right after launch on my deck"
    for app_id, app_name in (("377160", "Fallout 4"), ("2321470", "Deep Rock Galactic: Survivor"), ("", "")):
      result = retrieve_knowledge_context(
        settings,
        ask_mode="speed",
        question=question,
        app_id=app_id,
        app_name=app_name,
        domain="compat",
        pc_ip="",
      )
      self.assertTrue(result.attached, f"shared tip did not attach for app_id={app_id!r}")
      self.assertIn("free storage", result.text_block.lower())

  def test_a_library_from_before_per_game_tips_still_attaches_a_shared_tip(self):
    """Same missing-``app_id``-column shape as the sibling test just below, but through the
    general compat search functions this fix touches (`_search_compat_patterns` /
    `_compat_tips_for_topics`) rather than the per-game reroute path -- proves the new filter
    checks the column once and skips itself rather than raising `sqlite3.OperationalError`
    from inside the WHERE clause, which would otherwise empty a troubleshooting answer's tips
    on any library built before schema v4."""
    with self._old_library_without_app_id_column() as old_dir:
      result = retrieve_knowledge_context(
        {"use_local_knowledge_base": True, "rag_corpus_path": str(old_dir)},
        ask_mode="speed",
        question="my game keeps crashing right after launch on my deck",
        app_id="377160",
        app_name="Fallout 4",
        domain="compat",
        pc_ip="",
      )
      self.assertTrue(result.attached)
      self.assertIn("free storage", result.text_block.lower())

  def test_a_library_from_before_per_game_tips_still_attaches_strategy_notes(self):
    """A library built before schema v4 has no ``compat_patterns.app_id`` column, and the
    plugin never adds it to an installed one. The per-game tip reroute runs on every question,
    so the missing column used to empty the whole answer's notes -- strategy included. Found
    landing plan 70's E2 fix: three follow-up tests on the 2026-09-18 library lost every note."""
    with self._old_library_without_app_id_column() as old_dir:
      result = retrieve_knowledge_context(
        {"use_local_knowledge_base": True, "rag_corpus_path": str(old_dir)},
        ask_mode="strategy",
        question="how do i beat the dreadnought",
        app_id="2321470",
        app_name="Deep Rock Galactic: Survivor",
        domain="strategy",
        pc_ip="",
      )
      self.assertTrue(result.attached)
      self.assertIn("Dreadnought", result.text_block)

  def test_game_tip_reroute_ignores_orphan_apostrophe_fragments(self):
    """A bare "s" or "t" left over from splitting "there's" / "can't" on the apostrophe used
    to match almost any short tip by accident -- 9 of 18 false positives found while measuring
    GAME_TIP_REROUTE_FLOOR were nothing but this. "how do i beat the dreadnought" carries no
    apostrophe; this pins the fragment itself stays out of the query."""
    self.assertNotIn("s", _game_tip_query_terms("there's a boss that keeps beating me"))
    self.assertNotIn("t", _game_tip_query_terms("i can't get past this part"))

  def test_game_tip_reroute_ignores_generic_tip_boilerplate_verbs(self):
    """"fix", "get", "run" and "start" sit in nearly every tip's own template sentence
    ("starts the game", "runs on...", "fixes...") and inflated a strategy question's score on
    nothing but that one shared word -- see GAME_TIP_REROUTE_FLOOR's own measurement."""
    terms = _game_tip_query_terms("how do i fix this, get it running, and start over")
    for boilerplate_word in ("fix", "get", "running", "start"):
      self.assertNotIn(boilerplate_word, terms)

  def test_game_tip_reroute_stays_below_floor_for_every_measured_strategy_row(self):
    """The numbers behind GAME_TIP_REROUTE_FLOOR: every tune/holdout strategy-domain question
    in kb_eval_v2.json for a game that ships a per-game tip must score under the floor, or it
    would wrongly get a Deck tip attached to an ordinary strategy answer."""
    rows = load_script("kb_eval_fixture").load_eval_fixture()["queries"]
    game_names = {
      "2321470": "Deep Rock Galactic: Survivor",
      "377160": "Fallout 4",
      "1547000": "Grand Theft Auto: San Andreas",
    }
    conn = _get_connection(str(SEED_DB))
    checked = 0
    false_positives = []
    for row in rows:
      if row.get("domain") != "strategy":
        continue
      app_id = str(row.get("app_id") or "")
      shortcut = str(row.get("shortcut") or "").strip().lower()
      app_name = ""
      text_resolved = ""
      if app_id in game_names:
        app_name = game_names[app_id]
      elif not app_id and shortcut == "ocarina of time":
        text_resolved = "The Legend of Zelda: Ocarina of Time"
      else:
        continue
      game_id, _ = _resolve_game_id(
        conn, app_id=app_id, app_name=app_name, shortcut_name=row.get("shortcut", ""),
        text_resolved_title=text_resolved,
      )
      if game_id is None:
        continue
      checked += 1
      expanded = _expand_query(row["query"], app_name or text_resolved, game_resolved=True)
      reroute, _ = _reroute_to_game_tip_if_it_fits(conn, game_id=game_id, expanded_question=expanded)
      if reroute:
        false_positives.append((row["id"], row["query"]))
    self.assertGreater(checked, 0, "no fixture rows for the four per-game-tip games were found")
    self.assertEqual(
      false_positives, [],
      f"a strategy question wrongly reroutes to a Deck tip (floor={GAME_TIP_REROUTE_FLOOR}): {false_positives}",
    )

  def test_soh_alias_resolves_to_oot_cards(self):
    settings = {
      "use_local_knowledge_base": True,
      "rag_corpus_path": str(SEED_DB.parent),
    }
    result = retrieve_knowledge_context(
      settings,
      ask_mode="strategy",
      question="Queen Gohma boss weak point",
      app_id="",
      app_name="",
      shortcut_name="Ship of Harkinian",
      domain="strategy",
    )
    self.assertTrue(result.attached)
    self.assertIn("Queen Gohma", result.text_block)
    self.assertIn("alias:ship of harkinian", result.notes)

  def test_missing_corpus_graceful(self):
    result = retrieve_knowledge_context(
      {"rag_corpus_path": "/nonexistent/path"},
      ask_mode="strategy",
      question="help",
      app_id="2321470",
      app_name="Deep Rock Galactic: Survivor",
      domain="strategy",
    )
    self.assertFalse(result.attached)
    self.assertEqual(result.unavailable_reason, "corpus_missing")
