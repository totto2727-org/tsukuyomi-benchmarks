import unittest
from pathlib import Path
from unittest.mock import patch

import source_tokens as st


class CounterTest(unittest.TestCase):
    def setUp(self):
        self.report = {
            "expected_checksums": st.EXPECTED.copy(),
            "runtime": [
                {"id": target, "workloads": {
                    key: {"verified": True, "checksum": value}
                    for key, value in st.EXPECTED.items()
                }}
                for target in ("tsukuyomi-native-c", "go-native", "blood-native")
            ],
        }

    def test_shared_and_missing(self):
        with patch.object(st, "sources", side_effect=lambda name, tasks:
                          [] if name == "Blood" else ["x" * len(tasks), "shared"]):
            data = st.compare(self.report, self)

        self.assertEqual(data["Go"]["union"], {"tokens": 10, "ratio": 1})
        self.assertIsNone(data["Blood"]["union"])
        self.assertIsNone(data["Ultra"]["union"])
        self.assertIn("N/A", st.markdown(data))

    encode_ordinary = staticmethod(list)

    def test_gate(self):
        a, b, c, d = st.EXPECTED
        tky, go, _ = self.report["runtime"]
        tky["workloads"][a]["verified"] = False
        go["workloads"][b]["checksum"] = "wrong"
        del go["workloads"][c]
        self.report["expected_checksums"][d] = "wrong"
        data = st.compare(self.report, self)
        self.assertTrue(all(cell is None for row in data.values() for cell in row.values()))

    def test_helpers(self):
        self.assertEqual(len(st.sources("TS Effect", [4])), 5)
        self.assertNotIn("main:", st.sources("TS Effect", [4])[0])
        self.assertEqual(st.sources("Go", [1, 2])[0].count("const ("), 1)
        self.assertNotIn("Slab", st.sources("tky", [3])[0])

    def test_tokenizer(self):
        with self.assertRaises(ValueError):
            st.tokenizer(Path(__file__))
        enc = st.tokenizer(Path("_build/dict/cl100k_base.tiktoken"))
        self.assertEqual(enc.encode_ordinary("hello world"), [15339, 1917])
        key = next(iter(st.EXPECTED))
        for row in self.report["runtime"]:
            row["workloads"] = {key: row["workloads"][key]}
        data = st.compare(self.report, enc)
        self.assertGreater(data["Go"][key]["ratio"], 0)
        self.assertIsNone(data["Go"]["union"])
