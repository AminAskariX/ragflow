# Persian localization contribution guide

- Keep English keys and variable tokens such as `{{count}}`, `{knowledge}` and API identifiers intact.
- Prefer Persian ی and ک, use ZWNJ appropriately, and avoid changing identifiers and URLs.
- Use dataset = مجموعه داده, agent = عامل, chunk = قطعه, retrieval = بازیابی, rerank = بازرتبه‌بندی, embedding = بردارسازی.
- Localize presentation; never send Persian calendar strings to Gregorian API contracts.
- Add positive and negative tests; review Persian and English views, keyboard and mixed-direction text.
- Run the independent check script and upstream web type check/build where available.
- Report actual coverage and limitations, not a claim of full translation.

## فارسی

در اصلاح ترجمه‌ها کلیدهای اصلی و متغیرها حفظ شوند. تاریخ نمایشی شمسی است اما مقدار تبادل داده باید مطابق API باقی بماند. متن کاربر، کد و ایمیل جهت مستقل دارند. قبل از PR، ترجمه و رابط واقعی را در هر دو زبان و پوسته بررسی کنید.
