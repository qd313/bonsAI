"""Title: The names classed open source by their whole tag (Python half) -- plan 118, package 34

Purpose: A few models are open source although their family is not on the open-source list (mistral:7b, two
DeepSeek sizes, moondream). The back end and the Pull Models screen each keep their own list of those names.
tests/contracts/community-copy-levels.json holds the one list both must equal; this half checks the back end's.
The screen's half is src/features/models/pull-box/openLicenceExactTagsContract.test.ts.
Used for: model_policy.py (_OPEN_LICENCE_EXACT_TAGS).
Solves: The shared file named three of the seven, so a name added or dropped on one side only passed both test
runs, and the screen could call a model unknown while Ask used it.
Does not: Check the answer at each licence level (test_community_copy_levels_contract.py does, for every case
in the same file) or that a licence is really what the list says.
"""

import json
import unittest
from pathlib import Path

from backend.ollama import model_policy

CONTRACT = json.loads((Path(__file__).resolve().parent / "contracts" / "community-copy-levels.json").read_text(encoding="utf-8"))


class OpenLicenceExactTagsContract(unittest.TestCase):
    def test_the_list_is_the_contracts(self):
        self.assertEqual(sorted(model_policy._OPEN_LICENCE_EXACT_TAGS), sorted(CONTRACT["open_licence_exact_tags"]))

    def test_every_name_on_the_list_is_a_case_that_open_source_only_uses(self):
        used = {case["name"] for case in CONTRACT["cases"] if case["passes"][0]}
        self.assertEqual(sorted(set(CONTRACT["open_licence_exact_tags"]) - used), [])


if __name__ == "__main__":
    unittest.main()
