"""Run source-level Persian retrieval checks against an existing dedicated dataset."""
import argparse
import json
import os
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).parent
DOCUMENTS = {"01-delivery", "02-returns", "03-events", "04-tech"}

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def endpoint(base):
    url = urlsplit(base)
    if (url.scheme not in ("https", "http") or not url.hostname or
            url.username or url.password or url.query or url.fragment):
        raise ValueError("Provide a plain RAGFlow base URL without credentials or query")
    if url.scheme == "http" and url.hostname not in ("localhost", "127.0.0.1", "::1"):
        raise ValueError("Use HTTPS except for a local development server")
    return base.rstrip("/") + "/api/v1/retrieval"

def validate_mapping(mapping):
    if (not isinstance(mapping, dict) or set(mapping) != DOCUMENTS or
            not all(isinstance(v, str) and v.strip() for v in mapping.values()) or
            len(set(mapping.values())) != len(DOCUMENTS)):
        raise ValueError("Map all four benchmark source names to distinct document IDs")
    return {value: key for key, value in mapping.items()}

def rank_sources(payload, inverse, k):
    if not isinstance(payload, dict) or payload.get("code") != 0:
        raise ValueError("Retrieval API returned an unsuccessful result")
    data = payload.get("data")
    if not isinstance(data, dict) or not isinstance(data.get("chunks"), list):
        raise ValueError("Retrieval response has no chunks list")
    sources = []
    for chunk in data["chunks"][:k]:
        if not isinstance(chunk, dict) or chunk.get("document_id") not in inverse:
            raise ValueError("Unexpected document ID outside benchmark dataset mapping")
        sources.append(inverse[chunk["document_id"]])
    return sources

def score_case(case, ranked):
    expected = set(case["expected_sources"])
    if not expected:
        # Retrieval can return distractors; abstention belongs to generation.
        return {"id": case["id"], "ranked_sources": ranked, "scored": False}
    found = expected.intersection(ranked)
    first = next((i for i, source in enumerate(ranked, 1) if source in expected), None)
    return {"id": case["id"], "ranked_sources": ranked, "scored": True,
            "recall": len(found) / len(expected), "all_sources": found == expected,
            "reciprocal_rank": 1 / first if first else 0}

def query_variant(question, mode):
    """Change spelling representation only; preserve ASCII identifiers."""
    if mode == "original":
        return question
    if mode == "arabic":
        return question.translate(str.maketrans("یک۰۱۲۳۴۵۶۷۸۹", "يك٠١٢٣٤٥٦٧٨٩"))
    if mode == "spacing":
        return question.replace("\u200c", " ")
    raise ValueError("Unknown orthography mode")

def retrieve(url, key, dataset_id, ids, question, k, threshold, keyword_weight, timeout):
    body = {"question": question, "dataset_ids": [dataset_id], "document_ids": ids,
            "page": 1, "page_size": k, "similarity_threshold": threshold,
            "keywords_similarity_weight": keyword_weight,
            "include_knowledge_compilation": False, "highlight": False}
    req = Request(url, data=json.dumps(body).encode("utf-8"), method="POST",
                  headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    try:
        with build_opener(NoRedirect()).open(req, timeout=timeout) as response:
            # Bound memory; never record full chunk content or API tokens.
            raw = response.read(8 * 1024 * 1024 + 1)
            if len(raw) > 8 * 1024 * 1024:
                raise ValueError("Retrieval response exceeds 8 MiB")
            return json.loads(raw)
    except HTTPError as exc:
        raise RuntimeError(f"Retrieval HTTP error {exc.code}") from None
    except URLError:
        raise RuntimeError("Unable to reach the configured RAGFlow endpoint") from None

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", required=True)
    parser.add_argument("--dataset-id", required=True)
    parser.add_argument("--documents", required=True, type=Path, help="JSON source-name to document-ID mapping")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--k", type=int, default=10)
    parser.add_argument("--threshold", type=float, default=0.2)
    parser.add_argument("--keyword-weight", type=float, default=0.7)
    parser.add_argument("--timeout", type=int, default=60)
    parser.add_argument("--model-note", required=True, help="Parser/embedding/reranker and model versions")
    parser.add_argument("--orthography", choices=("original", "arabic", "spacing"),
                        default="original", help="Run the same cases with an alternate Persian query representation")
    args = parser.parse_args()
    key = os.environ.get("RAGFLOW_API_KEY")
    if not key:
        parser.error("Set RAGFLOW_API_KEY in the environment")
    if not 1 <= args.k <= 30 or not 0 <= args.threshold <= 1 or not 0 <= args.keyword_weight <= 1 or not 1 <= args.timeout <= 300:
        parser.error("Invalid retrieval settings")
    if args.output.exists():
        parser.error("Output already exists; choose a fresh report filename")
    url = endpoint(args.base_url)
    inverse = validate_mapping(json.loads(args.documents.read_text(encoding="utf-8")))
    cases = json.loads((ROOT / "cases.json").read_text(encoding="utf-8"))
    rows = []
    for case in cases:
        question = query_variant(case["question"], args.orthography)
        payload = retrieve(url, key, args.dataset_id, list(inverse), question,
                           args.k, args.threshold, args.keyword_weight, args.timeout)
        row = score_case(case, rank_sources(payload, inverse, args.k))
        row["query_changed"] = question != case["question"]
        rows.append(row)
    scored = [row for row in rows if row["scored"]]
    report = {"k": args.k, "threshold": args.threshold, "keyword_weight": args.keyword_weight,
              "orthography": args.orthography, "changed_queries": sum(row["query_changed"] for row in rows),
              "model_note": args.model_note, "total": len(rows), "scored": len(scored),
              "mean_recall": sum(row["recall"] for row in scored) / len(scored),
              "mrr": sum(row["reciprocal_rank"] for row in scored) / len(scored),
              "all_sources_rate": sum(row["all_sources"] for row in scored) / len(scored),
              "results": rows, "limitation": "Retrieval only; not answer correctness, abstention, or OCR certification."}
    with args.output.open("x", encoding="utf-8") as file:
        json.dump(report, file, ensure_ascii=False, indent=2)
    print(f"Saved {len(rows)} retrieval cases to {args.output}")

if __name__ == "__main__":
    main()
