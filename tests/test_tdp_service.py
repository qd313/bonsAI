"""TDP cap reads from the amdgpu hwmon folder."""

import os
import tempfile
import unittest
from unittest.mock import MagicMock

from py_modules.backend.power import tdp_service


class TdpReadTests(unittest.TestCase):
    def test_read_current_tdp_watts_converts_microwatts(self):
        logger = MagicMock()
        with tempfile.TemporaryDirectory() as tmp:
            hwmon = os.path.join(tmp, "hwmon0")
            os.makedirs(hwmon)
            with open(os.path.join(hwmon, "power1_cap"), "w", encoding="utf-8") as f:
                f.write("8000000")

            original = tdp_service.find_amdgpu_hwmon
            tdp_service.find_amdgpu_hwmon = lambda: hwmon
            try:
                self.assertEqual(tdp_service.read_current_tdp_watts(logger), 8)
            finally:
                tdp_service.find_amdgpu_hwmon = original

    def test_read_current_tdp_watts_returns_none_without_hwmon(self):
        logger = MagicMock()
        original = tdp_service.find_amdgpu_hwmon
        tdp_service.find_amdgpu_hwmon = lambda: None
        try:
            self.assertIsNone(tdp_service.read_current_tdp_watts(logger))
        finally:
            tdp_service.find_amdgpu_hwmon = original


if __name__ == "__main__":
    unittest.main()
