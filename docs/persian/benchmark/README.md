# Persian retrieval benchmark / آزمون بازیابی فارسی

These four synthetic documents and thirteen questions contain no real personal or commercial data. Import the documents into a dedicated RAGFlow dataset, then run each question with fixed parser, embedding, retrieval and generation settings. Record the model versions and settings with the results. This benchmark does not establish OCR support.

Save a JSON array with one result per question:
```json
[{"id":"q01","answer":"هزینه ۸۵٬۰۰۰ تومان است.","sources":["01-delivery"]}]
```

Source IDs are the filenames without extensions. Run:
```sh
cd docs/persian/benchmark
python -m unittest -v
python evaluate.py results.json
```

The evaluator checks normalized phrase presence and expected citations. It cannot certify semantic correctness; manually review negation, hallucinations and additional sources, especially the two abstention cases. No live RAGFlow results are included.

## راهنمای فارسی

چهار سند ساختگی را در مجموعه داده مستقل وارد کنید و هر ۱۳ پرسش فایل cases.json را با تنظیمات ثابت اجرا کنید. شناسه منابع باید نام فایل بدون پسوند باشد. پاسخ و منابع را با ساختار بالا ذخیره کنید و ارزیاب را اجرا کنید. اعداد فارسی و عربی، نیم‌فاصله و نویسه‌های ی و ک برای مقایسه عادی‌سازی می‌شوند؛ این عادی‌سازی صرفاً در ابزار آزمون انجام می‌شود و رفتار موتور بازیابی را تغییر نمی‌دهد.

تطبیق عبارت به‌تنهایی معیار صحت معنایی نیست. پاسخ‌های فاقد شواهد و منابع اضافی را دستی بازبینی کنید. هیچ مدل یا سرویس واقعی در این مجموعه آزمون اجرا نشده است.

م. امین عسکری | [AminAskariX.ir](https://AminAskariX.ir)

**PERSIAN ROOTS. DIGITAL FUTURE.**

ریشه‌های ایرانی، آینده دیجیتال.

## Live source retrieval / بازیابی واقعی منابع

Import and parse the four synthetic Markdown documents in a **dedicated** dataset. Copy their RAGFlow document IDs into a local JSON object mapping `01-delivery`, `02-returns`, `03-events`, `04-tech` to four distinct IDs. Set `RAGFLOW_API_KEY` in your environment (never commit it). The runner uses the documented POST /api/v1/retrieval endpoint and restricts every request to these document IDs. It does not create, edit or delete datasets.

```sh
python -m unittest -v
python run_retrieval.py --base-url http://127.0.0.1:9380 --dataset-id YOUR_TEST_DATASET --documents document-ids.json --model-note "parser and embedding model/version" --output retrieval-report.json
```

The report records recall@k, first relevant chunk reciprocal rank, and the proportion of answerable questions retrieving all expected documents. The two unanswerable questions are recorded but excluded from retrieval scores; generation abstention must be evaluated separately. No document text, API token, or raw document ID is written to the report. HTTPS is required for non-loopback hosts and redirects are refused. No live run is claimed until a configured RAGFlow instance is available.

برای آزمون واقعی، چهار سند نمونه را در مجموعه داده آزمایشی مستقل بارگذاری و پردازش کنید، شناسه‌ها را در فایل محلی ثبت کنید و فرمان بالا را با کلید API در متغیر محیطی اجرا کنید. گزارش، کیفیت بازیابی منابع را می‌سنجد؛ نه صحت پاسخ تولیدشده یا OCR. برای بررسی OCR، همین آزمون را روی نسخه اسکن‌شده جداگانه تکرار کنید و استخراج متن را نیز مستقل ارزیابی کنید.

## Orthography robustness / پایداری در برابر شکل نوشتاری

Repeat the same 13 questions with the same model, dataset and settings. Add `--orthography arabic` to replace Persian yeh/kaf and Persian numerals with Arabic forms, or `--orthography spacing` to replace ZWNJ with spaces. Use separate output filenames for each run. The default `original` retains the source question unchanged, including any pre-existing Arabic letters. The report records the selected mode and which queries changed; compare corresponding case IDs and report changed-question results separately. ASCII identifiers, source expectations and answer criteria remain unchanged. Identical queries are retained as controls, so aggregate differences alone do not measure robustness of changed queries.

برای مقایسه رفتار بازیابی در برابر «ی/ي»، «ک/ك» و نیم‌فاصله، سه اجرای مستقل با گزینه‌های بالا و تنظیمات کاملاً یکسان انجام دهید. نتیجه پرسش‌های تغییرکرده را به‌صورت موردبه‌مورد مقایسه کنید. این ابزار فقط پرسش آزمایشی را تغییر می‌دهد؛ متن سند، مدل و شناسه‌ها دست‌نخورده باقی می‌مانند. هیچ نتیجه اجرای زنده‌ای هنوز ثبت نشده است.

## Paired variant analysis / مقایسه موردبه‌مورد

After collecting independent original, Arabic-form and spacing reports on the same dedicated dataset with unchanged retrieval settings, run:

```sh
python compare_retrieval.py retrieval-original.json retrieval-arabic.json --output comparison-arabic.json
python compare_retrieval.py retrieval-original.json retrieval-spacing.json --output comparison-spacing.json
```

The comparator matches case IDs, checks source scope, query-change flags and recorded retrieval settings, then recomputes recall, reciprocal rank and all-source coverage from ranked sources. It separates genuinely changed questions from unchanged controls, excludes unanswerable cases, and reports paired differences (variant minus baseline). An empty group is reported as null rather than zero. It rejects missing/duplicate cases and will not overwrite an existing report. Use the same parsed dataset and index snapshot, embedding/reranker and model versions for both runs; the comparator cannot independently verify that provenance. Repeated live runs are recommended when results are nondeterministic.

پس از اجرای مستقل سه حالت با داده و تنظیمات ثابت، با فرمان‌های بالا نتیجه‌ها را مقایسه کنید. تفاوت معیارها به‌صورت «حالت جایگزین منهای حالت اصلی» محاسبه می‌شود. پرسش‌هایی که واقعاً تغییر کرده‌اند از پرسش‌های کنترل جدا می‌شوند؛ گروه بدون نمونه با مقدار null نمایش داده می‌شود. این ابزار آزمون کیفیت بازیابی است و صحت معنایی پاسخ، OCR یا معناداری آماری را تأیید نمی‌کند.
