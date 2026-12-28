"""Title: Every boss of the shipped library is decided: may a list show him, or not

Purpose: A list of bosses may show their names, except the last or final boss, a secret one and one whose being
there is a surprise. That is decided by hand, title by title, so a new boss note fails here until somebody has.
Used for: backend/spoilers/boss_list_titles.py.
Solves: A newly added final boss would otherwise be shown, or not, with nobody having looked.
Does not: Test the answer (test_boss_list_answer.py).
"""

from __future__ import annotations

import shutil
import sqlite3
import tempfile
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402

from backend.knowledge.knowledge_base_schema import resolve_corpus_db_path  # noqa: E402
from backend.spoilers.boss_list_titles import COVERED, SHOWN, names_a_list_may_show  # noqa: E402


class EveryBossTitleIsDecided(unittest.TestCase):
    def test_every_shipped_boss_title_is_on_one_of_the_two_lists(self) -> None:
        root = tempfile.mkdtemp(prefix="boss-titles-")
        self.addCleanup(shutil.rmtree, root, ignore_errors=True)
        conn = sqlite3.connect(resolve_corpus_db_path(build_real_library(root)))
        try:
            shipped = {name for (name,) in conn.execute("SELECT name FROM sections WHERE section_type = 'boss'")}
        finally:
            conn.close()

        self.assertEqual(sorted(shipped - set(SHOWN) - set(COVERED)), [], "decide these")
        self.assertEqual(sorted((set(SHOWN) | set(COVERED)) - shipped), [], "no longer in the library")
        self.assertEqual(sorted(set(SHOWN) & set(COVERED)), [])

    def test_the_names_a_list_may_show(self) -> None:
        shown = names_a_list_may_show(
            ["Hornet in Greenpath", "Theseus and Asterius", "Wheatley", "Bowser: the three fights",
             "Magnus von Grapple (Chapter 2 boss)", "Magnus von Grapple 2.0 (Chapter 7 boss)", "A boss of next year",
             "Lord Crump (third fight)", "Khan Maykr"]
        )

        self.assertLessEqual({"Hornet in Greenpath", "Hornet", "Theseus", "Asterius", "Magnus von Grapple"}, shown)
        for name in ("Wheatley", "Bowser", "Bowser: the three fights", "Magnus von Grapple 2.0", "A boss of next year",
                     "Lord Crump", "Crump", "Khan Maykr"):
            self.assertNotIn(name, shown)


if __name__ == "__main__":
    unittest.main()
