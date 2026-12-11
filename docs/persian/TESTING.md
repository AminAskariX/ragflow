# Testing Persian localization / آزمون فارسی‌سازی

The independent locale check executes the real TypeScript dictionaries with Node 24, compares leaf keys and interpolation tokens, rejects Arabic yeh/kaf in authored Persian strings, and validates Nowruz at the Tehran midnight boundary. It reports actual coverage, not semantic translation quality.

```bash
node web/scripts/check-persian.mjs --require-complete
node --test web/scripts/persian-translation-batch.test.mjs
cd web
npm ci
npx jest --runInBand src/utils/__tests__/date.test.ts src/utils/__tests__/persian-locale.test.ts
npm run type-check
npm run build
```

The fork's CI also attempts the locked frontend installation, date tests, type check and production build. These checks do not replace end-to-end testing against a running server.

## چک‌لیست بازبینی واقعی

| حوزه | معیار پذیرش |
| --- | --- |
| ورود و تغییر زبان | فارسی، انگلیسی و حفظ انتخاب بعد از بازخوانی |
| نوار کناری و منوها | ترتیب منطقی RTL، بدون هم‌پوشانی، فوکوس قابل مشاهده |
| گفتگو | پیام فارسی با ایمیل، URL، Markdown و قطعه کد LTR |
| تقویم | نوروز، اسفند کبیسه، تغییر ماه، انتخاب روز، تایپ تاریخ فارسی/عربی/لاتین، رد تاریخ نامعتبر، Enter/blur، و تاریخ API بدون تغییر |
| اسناد | بارگذاری PDF متنی فارسی و متن UTF-8؛ بررسی استخراج و قطعه‌بندی |
| بازیابی | پرسش‌های فارسی با پاسخ مستند و استناد قابل بررسی |
| فونت | بارگذاری محلی وزیرمتن بدون CDN، مجوز همراه خروجی، نمایش وزن‌های مختلف، بازگشت به فونت زبان دیگر |
| پوسته و صفحه | روشن، تیره و عرض‌های ۳۶۰، ۷۶۸ و ۱۴۴۰ پیکسل |

برای سنجش OCR، سند اسکن‌شده فارسی و نسخه متن‌دار همان سند را جدا آزمایش کنید. از مجموعه ساختگی و بدون اطلاعات شخصی استفاده کنید. نتیجه مدل بردارسازی و بازرتبه‌بندی وابسته به مدل انتخابی است. صرفاً RTL یا ترجمه رابط، کیفیت مدل را ثابت نمی‌کند.

موارد انجام‌نشده را موفق اعلام نکنید. برای هر آزمون، کامیت، محیط، مدل، ورودی، انتظار و خروجی واقعی ثبت شود.

## Typed Jalali civil dates

Test editable standard date fields with `۱۴۰۳/۱۲/۳۰` (valid), `۱۴۰۴/۱۲/۳۰` (invalid), `1404-1-1`, and Arabic-Indic digits. Invalid input must not emit a new date. Valid input is committed on blur or Enter, and the callback receives a Gregorian JavaScript `Date` in browser local civil time. Custom formats and legacy month/year-only pickers are unchanged by default. For a field whose consumer accepts Jalali periods, set `calendarSystem="persian"`; the callback returns the first local Gregorian Date of the selected Jalali period. Verify consumer semantics before enabling. Standard editable date-time fields also accept local Jalali civil time (e.g. `۱۴۰۳/۱۲/۳۰ ۲۳:۵۹:۵۹`). Invalid clock values and nonexistent local times are rejected. Test under at least Asia/Tehran and UTC browser timezones.

## Persian filter matching and shared UI regressions

Check Arabic/Persian yeh and kaf, Persian/Arabic/Latin digits, diacritics and ZWNJ when searching filter options. Selecting an option must send its exact original ID, not its normalized comparison value. Direction tests cover Tabs and RadioGroup defaults and explicit overrides, plus pagination labels and callbacks. Date input component tests exercise typed dates with calendar and time popups mocked; they are not browser visual acceptance tests.

## Source inventory and clock input

After `npm ci` in `web`, run `node --test scripts/audit-persian-ui.test.mjs` and `node scripts/audit-persian-ui.mjs > persian-ui-audit.json`. The report lists visible JSX literal candidates, DatePicker usage and raw date formatting calls with source positions. It is a heuristic review inventory, not proof of missing translations or complete coverage. CI uploads it as an artifact.

Test typed `۲۳:۰۵:۰۹`, 12-hour AM/PM, invalid hours/minutes, disabled clock options, and numeric callbacks. Browser visual acceptance remains necessary.

## Shared UI accessibility

Review the localized navigation, dialog/sheet close controls, command menu, carousel/sidebar labels, transfer-list search, document/table checkbox labels and download document-type labels. Explicit consumer-provided accessible labels must take precedence. Test Persian and English, keyboard focus, and screen-reader labels. Do not mirror application-specific physical layout or carousel behavior solely because of an RTL locale.

The 59 Tehran-timezone tests are a repeat of a subset of the main suite, not 59 additional unique cases. See run 48735918482 for the confirmed 85 main tests, 8 Python tests and regression report (64 upstream diagnostics, 60 candidate, zero added).

## Real browser component smoke fixture

From `web`, install the locked dependencies with `npm ci`, then run `node scripts/persian-browser/run.mjs` with Node 24 and a local Chromium-family browser. Set `CHROME_BIN` if it is not on PATH. The runner starts Vite on loopback and uses an isolated temporary Chromium profile via DevTools. It checks actual loaded local font, RTL/LTR switching, normalized locale persistence, editable Jalali date and Gregorian callback, native technical-input direction, and horizontal overflow in a representative component fixture. It captures six screenshots (360, 768 and 1440 px, light/dark) plus JSON and logs in `web/persian-browser-report`. This is a dev-only component fixture, not a production route or authenticated end-to-end test. Manually inspect screenshots and test full application pages against a running backend before release.

The isolated browser harness uses `scripts/persian-browser/vite.config.mjs` (MPA, no main-app HTML injection). It validates the fixture HTML before navigation and records CDP JavaScript exceptions and browser log events in `browser-events.json`. Do not interpret the previous 404 screenshot as a successful visual acceptance. The InputSelect native date/datetime inputs retain Gregorian editing and raw option IDs; search normalization changes display filtering only.
