# Persian localization status / وضعیت فارسی‌سازی

Base upstream commit: e978d9a75751564a3cf1b88d28413ad94cd5cd72.

| Scope | Status |
| --- | --- |
| Persian i18next locale and language selector | Implemented, runtime integration pending full build |
| 1372 Persian translation entries | Core UI, skills, memories and selected configuration; untranslated keys intentionally fall back to English |
| Root direction and machine-text isolation | Initial implementation; layout and popover review pending |
| Jalali display in HomeCard and dataset creation/upload timestamps | Implemented, browser verification pending |
| Jalali calendar selection | Standard non-editable day picker; custom formats/month/year/input modes unchanged |
| Vazirmatn | Uses locally installed font if available, Tahoma/Segoe UI fallback; bundled licensed font pending |
| Persian documentation and original vector diagrams | Implemented |
| Complete translation, RTL screens, date filters, Persian document processing | Pending |
| End-to-end tests, upstream review | Pending; fork CI locale validation available; full frontend build workflow added |

Run `node web/scripts/check-persian.mjs` with Node 24 to obtain exact current coverage and validate placeholders and calendar boundaries. The script does not claim semantic accuracy. Never label this branch a complete Persian release before full coverage and runtime tests.

مبنای توسعه همان کامیت بالادست است؛ رشته‌های ناقص عمداً در فایل فارسی تعریف نمی‌شوند تا زبان انگلیسی جایگزین شود. هدف تکمیل و بازبینی مستقل همه صفحات است، نه صرفاً نمایش RTL.

See [testing guide](TESTING.md) for reproduction and manual acceptance scope.
