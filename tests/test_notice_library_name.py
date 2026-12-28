"""The licence file calls the library by the name the plugin shows: "Knowledge base"."""

import unittest
from pathlib import Path

NOTICE = Path(__file__).resolve().parents[1] / "NOTICE"


class NoticeLibraryName(unittest.TestCase):
    def test_the_library_section_uses_the_current_name(self):
        text = NOTICE.read_text(encoding="utf-8")
        self.assertIn("\nKnowledge base — separate licence\n", text)
        self.assertNotIn("knowledge library", text.lower())


if __name__ == "__main__":
    unittest.main()
