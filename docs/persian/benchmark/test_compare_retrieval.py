import copy
import unittest

from compare_retrieval import compare
from run_retrieval import query_variant


CASES = [
    {"id": "q1", "question": "کد چیست؟", "expected_sources": ["04-tech"]},
    {"id": "q2", "question": "API?", "expected_sources": ["04-tech"]},
    {"id": "q3", "question": "نام چیست؟", "expected_sources": []},
]


def report(mode, rankings):
    return {"orthography": mode, "k": 3, "threshold": 0.2,
            "keyword_weight": 0.7, "model_note": "fixed model",
            "results": [
                {"id": case["id"], "ranked_sources": ranked,
                 "query_changed": query_variant(case["question"], mode) != case["question"],
                 "recall": 999}
                for case, ranked in zip(CASES, rankings)
            ]}


class CompareRetrievalTests(unittest.TestCase):
    def setUp(self):
        self.base = report("original", [["04-tech"], ["04-tech"], []])
        self.variant = report("arabic", [["01-delivery", "04-tech"], [], []])

    def test_paired_groups_and_recomputed_metrics(self):
        result = compare(self.base, self.variant, CASES)
        self.assertEqual(result["changed_queries"]["count"], 1)
        self.assertEqual(result["changed_queries"]["delta"]["reciprocal_rank"], -0.5)
        self.assertEqual(result["changed_queries"]["delta"]["recall"], 0)
        self.assertEqual(result["unchanged_controls"]["delta"]["recall"], -1)
        self.assertEqual(result["excluded_unanswerable"], 1)
        self.assertEqual(result["pairs"][0]["baseline"]["recall"], 1)

    def test_no_changed_queries_is_not_zero_effect(self):
        variant = report("spacing", [["04-tech"], ["04-tech"], []])
        result = compare(self.base, variant, CASES)
        self.assertEqual(result["changed_queries"]["count"], 0)
        self.assertIsNone(result["changed_queries"]["delta"])

    def test_incompatible_settings_rejected(self):
        self.variant["threshold"] = 0.3
        with self.assertRaises(ValueError):
            compare(self.base, self.variant, CASES)

    def test_invalid_rows_rejected(self):
        for mutation in ("duplicate", "missing", "unknown", "flag", "depth"):
            with self.subTest(mutation=mutation):
                report_copy = copy.deepcopy(self.variant)
                rows = report_copy["results"]
                if mutation == "duplicate":
                    rows[1]["id"] = rows[0]["id"]
                elif mutation == "missing":
                    rows.pop()
                elif mutation == "unknown":
                    rows[0]["ranked_sources"] = ["other-dataset"]
                elif mutation == "flag":
                    rows[0]["query_changed"] = False
                else:
                    rows[0]["ranked_sources"] = ["04-tech"] * 4
                with self.assertRaises(ValueError):
                    compare(self.base, report_copy, CASES)

    def test_reordered_cases_pair_by_id(self):
        self.variant["results"].reverse()
        result = compare(self.base, self.variant, CASES)
        self.assertEqual([p["id"] for p in result["pairs"]], ["q1", "q2"])


if __name__ == "__main__":
    unittest.main()
