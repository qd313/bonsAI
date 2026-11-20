"""Title: Which levels use a community copy (Python half) -- plan 107, lane M1

Purpose: The Pull Models list tags a community copy and dims it when the licence setting would pass it over. It can
only be right if the screen's idea of "would this level use it" is the back end's. tests/contracts/community-copy-levels.json
holds the two family lists model_policy.py reads and one list of names with the answer at each level. This half checks
the back end against it; the screen's half is src/features/models/pull-box/communityCopyLevelsContract.test.ts.
Used for: model_policy.py (_FOSS_FAMILY_PREFIXES, _OPEN_WEIGHT_FAMILY_PREFIXES, filter_model_list).
Solves: A family added to one side only would make the list dim a copy the answer then uses, or the other way round.
Does not: Draw anything.
"""

import json
import unittest
from pathlib import Path

from backend.ollama import model_policy
from backend.ollama.model_policy import filter_model_list

CONTRACT = json.loads((Path(__file__).resolve().parent / "contracts" / "community-copy-levels.json").read_text(encoding="utf-8"))
LEVELS = ("open_source_only", "open_weight", "non_foss")


class CommunityCopyLevelsContract(unittest.TestCase):
    def test_the_family_lists_are_the_contracts(self):
        self.assertEqual(list(model_policy._FOSS_FAMILY_PREFIXES), CONTRACT["foss_families"])
        self.assertEqual(list(model_policy._OPEN_WEIGHT_FAMILY_PREFIXES), CONTRACT["open_weight_families"])

    def test_every_name_is_used_at_the_levels_the_contract_says(self):
        for case in CONTRACT["cases"]:
            for level, expected in zip(LEVELS, case["passes"]):
                got = filter_model_list([case["name"]], level, level == "non_foss") == [case["name"]]
                self.assertEqual(got, expected, f"{case['name']} at {level}")


if __name__ == "__main__":
    unittest.main()
