"""Title: The seed library and the shared base class for the knowledge-base service tests

Purpose: Build the small seed library once per test run (skipping cleanly when it cannot be built), hand every test in the knowledge-base service files the same set-up and tear-down, and offer a copy of the library in the shape an older version wrote.
Used for: tests/test_knowledge_base_*.py files that search the seed library, and tests/test_kb_game_tip_meaning.py, tests/test_kb_own_game_tip_label.py and tests/test_knowledge_base_remembers_question.py, which read SEED_DB and REPO_ROOT from here.
Solves: Seven test files need the same seed set-up; one copy here replaces seven, and the library is built once, not once per file.
Does not: Hold a test itself. Not discovered as a test file (no test_ prefix).
"""

import unittest
from contextlib import contextmanager
from pathlib import Path
from backend.knowledge.knowledge_base_schema import (
    corpus_has_usable_compat_vectors,
    corpus_has_usable_section_vectors,
)
from backend.knowledge.knowledge_base_service import close_connection, _get_connection
from corpus_build_support import run_seed_build_or_skip

REPO_ROOT = Path(__file__).resolve().parents[1]
# Under build/, not dist/: `npm run build` clears dist/, so the test corpus was being deleted
# and rebuilt (a ~40s Ollama round trip) after every plugin build.
SEED_DB = REPO_ROOT / "build" / "knowledge-base-test" / "corpus.db"


# The build takes about 20 seconds and the library is only read, never written, by the files
# that use it. So it is built once per Python process and every test class after the first
# reuses it. A skip or a failure is remembered too, so a machine with no embedding model does
# not retry the build once per class. A test that needs to change the library must work on its
# own copy (see _old_library_without_app_id_column), never on SEED_DB itself.
_seed_build_outcome: BaseException | None = None
_seed_build_done = False


def _ensure_seed_db() -> None:
    global _seed_build_done, _seed_build_outcome
    if not _seed_build_done:
        try:
            SEED_DB.parent.mkdir(parents=True, exist_ok=True)
            run_seed_build_or_skip(REPO_ROOT, SEED_DB.parent)
        except BaseException as error:
            _seed_build_outcome = error
        _seed_build_done = True
    if _seed_build_outcome is not None:
        raise _seed_build_outcome


class SeedLibraryTestCase(unittest.TestCase):
  @classmethod
  def setUpClass(cls):
    _ensure_seed_db()
    if not SEED_DB.is_file():
      raise unittest.SkipTest("seed corpus build failed")

  def setUp(self):
    if not SEED_DB.is_file():
      self.skipTest("seed corpus missing")

  def _require_seed_vectors(self, kind: str) -> None:
    """Skip when the seed corpus was built without embeddings.

    `build_rag_db.py --seed` needs a local Ollama with nomic-embed-text to populate
    `section_vectors` / `compat_pattern_vectors`; without one it prints "Skipping
    section_vectors embeddings" and writes the corpus anyway. That is correct behaviour --
    a Deck with no embed model still gets a working keyword corpus, and there are tests
    directly below asserting exactly that. But it left the vector tests reading rows that
    were never written, so they failed with a bare `KeyError: 3` on any machine without the
    model. Green on the maintainer's PC, red on every CI run since the gate began blocking.
    Skipping states the dependency instead of asserting on absent data.
    """
    conn = _get_connection(str(SEED_DB))
    has = (
      corpus_has_usable_section_vectors(conn)
      if kind == "section"
      else corpus_has_usable_compat_vectors(conn)
    )
    if not has:
      self.skipTest(
        f"seed corpus has no {kind} vectors -- build it with a local nomic-embed-text to run this"
      )

  def tearDown(self):
    close_connection(str(SEED_DB))

  @contextmanager
  def _old_library_without_app_id_column(self):
    """A copy of the seed corpus with ``compat_patterns.app_id`` dropped -- the shape of a
    library built before schema v4, which the plugin never migrates after the fact. Shared by
    every test proving a fix stays safe on one, so the copy-and-drop steps live in one place
    rather than being retyped per test."""
    import shutil
    import sqlite3
    import tempfile

    old_dir = Path(tempfile.mkdtemp())
    try:
      for item in SEED_DB.parent.iterdir():
        if item.is_file():
          shutil.copy2(item, old_dir / item.name)
      conn = sqlite3.connect(old_dir / SEED_DB.name)
      conn.execute("DROP INDEX IF EXISTS idx_compat_patterns_app_id")
      conn.execute("ALTER TABLE compat_patterns DROP COLUMN app_id")
      conn.commit()
      conn.close()
      yield old_dir
    finally:
      close_connection(str(old_dir / SEED_DB.name))
      shutil.rmtree(old_dir, ignore_errors=True)
