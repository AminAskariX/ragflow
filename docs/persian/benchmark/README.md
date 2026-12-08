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
