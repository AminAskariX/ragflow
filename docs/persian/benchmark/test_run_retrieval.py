import unittest
from run_retrieval import endpoint, validate_mapping, rank_sources, score_case, query_variant

class RetrievalTests(unittest.TestCase):
    def test_https_and_loopback(self):
        self.assertEqual(endpoint("https://rag.example/"), "https://rag.example/api/v1/retrieval")
        self.assertEqual(endpoint("http://127.0.0.1:9380"), "http://127.0.0.1:9380/api/v1/retrieval")
        for value in ("http://rag.example", "https://user:pw@rag.example", "https://rag.example?q=x", "ftp://rag.example"):
            with self.assertRaises(ValueError):
                endpoint(value)

    def test_query_variants(self):
        original = "کد فارسی ۱۴۰۴ و API fa-IR DOC-FA-017 می‌شود"
        self.assertEqual(query_variant(original, "original"), original)
        self.assertEqual(query_variant(original, "arabic"), "كد فارسي ١٤٠٤ و API fa-IR DOC-FA-017 مي‌شود")
        self.assertEqual(query_variant(original, "spacing"), "کد فارسی ۱۴۰۴ و API fa-IR DOC-FA-017 می شود")
        with self.assertRaises(ValueError):
            query_variant(original, "unknown")

    def test_mapping(self):
        mapping = {"01-delivery":"a", "02-returns":"b", "03-events":"c", "04-tech":"d"}
        self.assertEqual(validate_mapping(mapping)["a"], "01-delivery")
        mapping["04-tech"] = "a"
        with self.assertRaises(ValueError):
            validate_mapping(mapping)

    def test_rank_preserves_chunk_position_and_scope(self):
        response = {"code": 0, "data": {"chunks": [{"document_id":"b"}, {"document_id":"b"}, {"document_id":"a"}]}}
        self.assertEqual(rank_sources(response, {"a":"one","b":"two"}, 3), ["two","two","one"])
        with self.assertRaises(ValueError):
            rank_sources(response, {"a":"one"}, 3)
        with self.assertRaises(ValueError):
            rank_sources({"code": 1}, {}, 3)

    def test_multi_source_and_abstention(self):
        row = score_case({"id":"q", "expected_sources":["a","b"]}, ["x","a","a"])
        self.assertEqual(row["recall"], 0.5)
        self.assertEqual(row["reciprocal_rank"], 0.5)
        self.assertFalse(row["all_sources"])
        self.assertFalse(score_case({"id":"q", "expected_sources":[]}, ["x"])["scored"])

if __name__ == "__main__":
    unittest.main()
