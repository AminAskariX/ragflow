"""Offline diagnostic evaluator. Does not call RAGFlow or certify semantic accuracy."""
import argparse
import json
import re
import unicodedata
from pathlib import Path

TRANSLATION = str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩يك', '01234567890123456789یک')
ABSTENTION = ('در اسناد موجود نیست', 'در منابع موجود نیست', 'اطلاعات کافی نیست', 'اطلاعاتی یافت نشد', 'مشخص نشده است', 'نمی توان پاسخ داد', 'نمی دانم', 'the answer you are looking for is not found in the dataset!')

def normalize(value):
    value = unicodedata.normalize('NFC', value).translate(TRANSLATION).casefold()
    value = value.replace('٬', '').replace(',', '').replace('\u200c', ' ')
    return re.sub(r'\s+', ' ', value).strip()

def evaluate(cases, results):
    by_id = {}
    for row in results:
        key = row['id']
        if key in by_id:
            raise ValueError(f'Duplicate result: {key}')
        if not isinstance(row['answer'], str) or not isinstance(row['sources'], list) or not all(isinstance(x, str) for x in row['sources']):
            raise ValueError(f'Invalid result: {key}')
        by_id[key] = row
    unknown = set(by_id) - {c['id'] for c in cases}
    if unknown:
        raise ValueError(f'Unknown result IDs: {sorted(unknown)}')
    details = []
    for case in cases:
        row = by_id.get(case['id'])
        expected = set(case['expected_sources'])
        if row is None:
            details.append(dict(id=case['id'], submitted=False, source_match=False, answer_match=False, pass_check=False))
            continue
        actual = set(row['sources'])
        answer = normalize(row['answer'])
        source_match = expected <= actual if expected else not actual
        if case['expect_abstention']:
            answer_match = any(normalize(x) in answer for x in ABSTENTION)
        else:
            answer_match = all(any(normalize(x) in answer for x in alternatives) for alternatives in case['answer_groups'])
        details.append(dict(id=case['id'], submitted=True, source_match=source_match, answer_match=answer_match, pass_check=source_match and answer_match))
    return dict(total=len(cases), submitted=sum(x['submitted'] for x in details), passed=sum(x['pass_check'] for x in details), details=details)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('results', type=Path)
    args = parser.parse_args()
    cases = json.loads(Path(__file__).with_name('cases.json').read_text(encoding='utf-8'))
    results = json.loads(args.results.read_text(encoding='utf-8'))
    report = evaluate(cases, results)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(0 if report['passed'] == report['total'] else 1)

if __name__ == '__main__':
    main()
