"""Compare Persian retrieval variants using paired cases, not aggregate scores."""
import argparse
import json
from pathlib import Path
from statistics import mean

from run_retrieval import DOCUMENTS, query_variant, score_case

ROOT = Path(__file__).resolve().parent
MODES = ("arabic", "spacing")
SETTINGS = ("k", "threshold", "keyword_weight", "model_note")
METRICS = ("recall", "reciprocal_rank", "all_sources")


def checked_rows(report, cases, mode):
    if not isinstance(report, dict) or report.get("orthography") != mode:
        raise ValueError(f"Expected {mode} retrieval report")
    k = report.get("k")
    if type(k) is not int or not 1 <= k <= 30:
        raise ValueError("Invalid retrieval depth")
    rows = report.get("results")
    if not isinstance(rows, list) or len(rows) != len(cases):
        raise ValueError("Report must contain every benchmark case exactly once")
    by_id = {}
    for row in rows:
        if not isinstance(row, dict) or not isinstance(row.get("id"), str):
            raise ValueError("Invalid case row")
        if row["id"] in by_id:
            raise ValueError("Duplicate case ID")
        by_id[row["id"]] = row
    if set(by_id) != {case["id"] for case in cases}:
        raise ValueError("Report case IDs do not match benchmark")
    result = {}
    for case in cases:
        row = by_id[case["id"]]
        changed = query_variant(case["question"], mode) != case["question"]
        ranked = row.get("ranked_sources")
        if (row.get("query_changed") is not changed or
                not isinstance(ranked, list) or len(ranked) > k or
                not all(isinstance(s, str) and s in DOCUMENTS for s in ranked)):
            raise ValueError(f"Invalid sources or query flag for {case['id']}")
        # Recompute metrics from source ranks rather than trusting cached scores.
        result[case["id"]] = {**score_case(case, ranked), "query_changed": changed}
    return result


def group_summary(rows):
    if not rows:
        return {"count": 0, "baseline": None, "variant": None, "delta": None}
    baseline = {m: mean(row["baseline"][m] for row in rows) for m in METRICS}
    variant = {m: mean(row["variant"][m] for row in rows) for m in METRICS}
    return {"count": len(rows), "baseline": baseline, "variant": variant,
            "delta": {m: variant[m] - baseline[m] for m in METRICS}}


def compare(baseline, variant, cases):
    if not isinstance(variant, dict) or variant.get("orthography") not in MODES:
        raise ValueError("Variant must be arabic or spacing")
    mode = variant["orthography"]
    original = checked_rows(baseline, cases, "original")
    alternate = checked_rows(variant, cases, mode)
    if any(key not in baseline or key not in variant or
           baseline[key] != variant[key] for key in SETTINGS):
        raise ValueError("Reports must use identical recorded retrieval settings")
    pairs = []
    for case in cases:
        ident = case["id"]
        left, right = original[ident], alternate[ident]
        if not left["scored"]:
            continue
        pairs.append({"id": ident, "query_changed": right["query_changed"],
                      "baseline": {m: left[m] for m in METRICS},
                      "variant": {m: right[m] for m in METRICS},
                      "ranked_sources_changed": left["ranked_sources"] != right["ranked_sources"]})
    changed = [p for p in pairs if p["query_changed"]]
    controls = [p for p in pairs if not p["query_changed"]]
    return {"orthography": mode, "settings": {k: baseline[k] for k in SETTINGS},
            "changed_queries": group_summary(changed),
            "unchanged_controls": group_summary(controls),
            "excluded_unanswerable": len(cases) - len(pairs), "pairs": pairs,
            "limitation": "Paired retrieval only. Confirm identical dataset, parser, models and index externally. Controls may vary between runs. Not semantic, OCR, or statistical certification."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("variant", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        cases = json.loads((ROOT / "cases.json").read_text(encoding="utf-8"))
        result = compare(json.loads(args.baseline.read_text(encoding="utf-8")),
                         json.loads(args.variant.read_text(encoding="utf-8")), cases)
        with args.output.open("x", encoding="utf-8") as file:
            json.dump(result, file, ensure_ascii=False, indent=2)
            file.write("\n")
    except (OSError, ValueError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
