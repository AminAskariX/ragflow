# Persian localization status / وضعیت فارسی‌سازی

Base upstream commit: e978d9a75751564a3cf1b88d28413ad94cd5cd72.

| Scope | Status |
| --- | --- |
| Persian i18next locale and language selector | Implemented with fa-IR/fa-AF alias normalization; runtime integration pending full build |
| 3660/3660 locale keys | All keys in the pinned English locale represented; literal identifiers, two intentional empty source strings and technical contracts retained; semantic review and runtime CI pending |
| Root direction and machine-text isolation | Root RTL and shared Select/DropdownMenu direction implemented; browser layout review pending |
| Jalali display in HomeCard and dataset creation/upload timestamps | Implemented, browser verification pending |
| Jalali calendar selection | Standard day picker and standard editable date-only inputs; custom formats, editable date-time and month/year modes unchanged |
| Vazirmatn | Bundled original variable WOFF2 v33.003, SIL OFL 1.1, with local CSS and license in public assets; browser/build verification pending |
| Persian documentation and original vector diagrams | Implemented |
| Hardcoded UI strings, RTL screens, date filters, Persian document processing | Pending; synthetic retrieval benchmark and offline evaluator added |
| End-to-end tests, upstream review | Pending; fork CI locale validation available; locale validation, 16 date tests and production build passed on run 48108925866; 64 strict TypeScript diagnostics exactly match the pinned upstream baseline; current CI pending |

Run `node web/scripts/check-persian.mjs` with Node 24 to obtain exact current coverage and validate placeholders and calendar boundaries. The script does not claim semantic accuracy. Never label this branch a complete Persian release before full coverage and runtime tests.

مبنای توسعه همان کامیت بالادست است؛ همه کلیدهای فرهنگ لغات نسخه مرجع پوشش داده شده‌اند. برای کلیدهای جدید در نسخه‌های آینده، جایگزین انگلیسی حفظ می‌شود. هدف تکمیل و بازبینی مستقل همه صفحات است، نه صرفاً نمایش RTL.

See [testing guide](TESTING.md) for reproduction and manual acceptance scope.

## 2026-12-08 — localization update

- Added 178 verified-key translations in dataset configuration, metadata, ingestion progress, chat, retrieval, knowledge graph and sandbox management. Checked the new entries against their English interpolation tokens and Persian character rules before committing.
- Canonicalized Persian language aliases and kept document direction, active language and storage synchronized after a successful resource load.
- Added regression cases for the leap day of 1403, Nowruz 1404 and regional locale aliases. Expected calendar dates were independently checked using Intl; full Jest and web build execution remain unverified.
- Remaining work: detailed agent/flow and provider settings translations, hardcoded UI strings, RTL and portal layout, bundled licensed font, full CI and Persian retrieval/OCR evaluation.

## 2026-12-08 — connectors, agent tools and CI follow-up

- Added 529 Persian entries (209 in settings and 320 in flow), covering connector authentication, external services, branching, loops, exceptions, OCR controls, search providers, translation tools and document generation.
- Total authored Persian leaf strings: 2,079 of 3,660 English leaf strings (56.80% against the previous CI denominator). Latest full dictionary validation is pending.
- Previous CI run [48098306737](https://github.com/AminAskariX/ragflow/actions/runs/48098306737): dictionary validation passed (1,550/3,660; 42.35%); both date test suites passed, 16 tests total. Strict type check reported 65 diagnostics, including one in the modified calendar wrapper and 64 outside the tracked localization file paths. An independent baseline type check is still needed before attributing the latter to upstream.
- Separated Gregorian and Persian DayPicker locale contracts to address the calendar diagnostic. The new CI workflow attempts the production build after successful dependency installation even if strict type checking fails; the type-check failure remains visible and is not suppressed.
- New CI run [48099085874](https://github.com/AminAskariX/ragflow/actions/runs/48099085874) is pending completion. No release or upstream merge has been claimed.

## 2026-12-08 — knowledge compilation, settings and RTL primitives

- Added 273 entries (109 knowledge compilation, 3 LLM tools, 161 settings): wiki, graph, navigation, claims, account preferences, bot channels, model and OCR provider controls. All new entries checked for matching interpolation tokens and Persian character rules before committing.
- Total authored Persian leaf strings: 2,352 of 3,660 (64.26% against the previous CI denominator). Latest full validation pending.
- Run [48099085874](https://github.com/AminAskariX/ragflow/actions/runs/48099085874) verified 2,079 translations (56.80%), all 16 date tests and a successful production build. Strict type checking still returned 64 diagnostics; none in the tracked localization source paths at that revision. The earlier Persian calendar diagnostic is absent.
- Shared Radix Select and DropdownMenu now derive direction from active Persian language while preserving explicit direction overrides; submenu chevron and indentation use RTL-aware presentation. Browser interaction and accessibility checks are still required.
- Added a separate strict type-check job on the exact unmodified upstream base commit, with diagnostic artifact retention, to distinguish pre-existing errors from localization regressions. Its result has not yet been verified.

## 2026-12-08 — model providers, agent tools and upstream baseline

- Added 404 Persian entries: 202 in settings and 202 in flow, including inference instances, OCR backends, team settings, model capability fields, SQL and HTTP, conditions, financial tools, SMTP, iteration and version history. Product names and literal URL placeholders are intentionally preserved.
- Total authored locale leaf strings: 2,756 of 3,660 (75.30% against the previous CI denominator). Latest full validation pending; 904 keys remain.
- Run [48103745041](https://github.com/AminAskariX/ragflow/actions/runs/48103745041) confirmed 2,352 entries, 16 passing date tests and a successful production build. Compared all 64 unique TypeScript diagnostics from the fork to the pinned upstream baseline: exact match (file, line, column, diagnostic code and message); no added diagnostics at that revision. Strict type checking remains non-green because of upstream errors.
- Added an exact missing-key inventory for translation review: `node web/scripts/check-persian.mjs --missing`. The usual validation checks still run before this output. No browser/OCR acceptance or stable release is claimed.

## 2026-12-08 — agent execution and technical help

- Added 445 locale entries: 223 flow controls (webhooks, ingestion, execution, memory, operations), 123 technical help and validation entries (document parsing, retrieval, model controls and administration), and 99 connector guidance and authentication entries.
- Authored locale leaf strings: 3,201 of 3,660 (87.46% against the previous CI denominator); 459 remaining. New entries were checked for their source keys, interpolation tokens and Persian character rules before committing. Latest CI validation pending. Product identifiers remain literal where necessary.
- Run [48106286234](https://github.com/AminAskariX/ragflow/actions/runs/48106286234) confirmed all 2,756 earlier locale entries, 16 date tests and a successful production build. All 64 TypeScript diagnostics exactly matched the unmodified upstream base (no added or removed diagnostics).
- This iteration focused on translation. Calendar/date coverage expansion, bundled font, browser RTL tests and Persian retrieval/OCR evaluation remain outstanding.

## 2026-12-09 — complete locale inventory and retrieval benchmark

- Re-established GitHub connectivity and integrated the previously prepared supplemental work, including safe translation batch tooling, unit tests, four synthetic Persian documents, thirteen retrieval questions, offline evaluator and bilingual benchmark instructions. Delimiter translations were applied directly; the obsolete standalone batch file is not needed.
- Net locale coverage increased from 3,201 to 3,660 of 3,660 keys (+459). An exact literal-object parser (not code execution) confirmed source/target key parity, matching interpolation placeholders and Persian yeh/kaf rules. Removed one mistakenly extracted sample JSON key. Two intentional empty source help strings were preserved. Product names, identifiers and exact technical contracts are retained; the English no-answer sentence in default chat prompts is preserved to avoid changing that contract without runtime verification.
- Run [48108925866](https://github.com/AminAskariX/ragflow/actions/runs/48108925866) confirmed the prior 3,201-key revision, 16 date tests, production build and exact parity of 64 TypeScript diagnostics with the pinned upstream base.
- CI now enforces complete locale coverage and runs the translation batch tests and offline evaluator tests. The latest run has not yet been confirmed. See [benchmark guide](benchmark/README.md).
- Remaining: full semantic review, hardcoded UI, browser RTL and accessibility testing, bundled licensed font, expanded Jalali date/filter support, actual Persian retrieval/OCR evaluation and upstream contribution. No stable release or upstream merge claimed.

## 2026-12-09 — typed Jalali dates and self-hosted typography

- Run [48176962577](https://github.com/AminAskariX/ragflow/actions/runs/48176962577) verified full locale coverage (3,660/3,660, no missing keys), interpolation/calendar checks, translation batch tests, four evaluator tests, 16 date tests, and a production build. The 64 TypeScript diagnostics exactly matched the pinned upstream baseline.
- Added strict Persian civil-date parsing (Persian, Arabic-Indic and Latin numerals), invalid dates and leap-year rejection, round-trip conversion using Intl, and editable standard date-only inputs. Callbacks still emit Gregorian JS Date objects; commit is on blur/Enter. Custom formats, editable date-time, and month/year-only pickers are unchanged. Added 16 regression cases; their CI is pending.
- Bundled Vazirmatn v33.003 variable WOFF2 directly from its official release tag; the original Git blob identity matches `a501289a85595158570b0c2badcb4608b042e748`. The unmodified SIL OFL 1.1 license is included in source and public production assets. CSS uses local assets, no external CDN or additional npm dependency.
- Browser RTL/accessibility, visual verification of the bundled font, expanded date displays/filters, semantic review, and actual retrieval/OCR evaluation remain pending. The fork draft PR remains unmerged; the latest frontend build and tests must be confirmed before release.

## 2026-12-09 — file and connector dates, shared RTL and log localization

- Run [48177778544](https://github.com/AminAskariX/ragflow/actions/runs/48177778544) confirmed full 3,660-key coverage, batch and offline evaluator tests, 32 date tests, and a production build including the 111.15 kB local Vazirmatn WOFF2. All 64 TypeScript diagnostics at that revision exactly matched the unmodified upstream base.
- Localized displayed file/folder creation times, agent version timestamps, and connector sync log timestamps. Existing raw date values, sorting and API formats are preserved. Added RTL-aware direction for Tabs and RadioGroup (explicit overrides preserved), logical modal/metadata spacing, pagination arrow direction, and Persian display numerals without changing page values sent to callbacks.
- Moved 15 previously hardcoded log/pagination strings into both the English and Persian dictionaries. Current authored inventory: 3,675 entries, expected full parity; new CI validation pending. Backend error details remain unchanged. Normalized sync-log status comparisons to preserve legacy numeric-string and enum compatibility, addressing four pre-existing type diagnostics in that file.
- Added five connector-summary regression cases and wired them into CI. UI browser tests, custom calendar modes, wider date/filter coverage, semantic review, and live RAG/OCR evaluation are still outstanding. No stable release claimed.
- The fork draft [PR #1](https://github.com/AminAskariX/ragflow/pull/1) remains open. Posting a comment to upstream issue #8642 returned HTTP 403 (integration permissions) in the preceding iteration; no upstream comment or PR was submitted.

## 2026-12-09 — editable date-time, Persian filter search and component regressions

- Run [48179980653](https://github.com/AminAskariX/ragflow/actions/runs/48179980653) confirmed all 3,675 locale keys, 37 passing Jest tests (three suites), a production build, and the offline retrieval evaluator. TypeScript diagnostics fell from 64 on the upstream base to 60 on the fork; the four removed diagnostics were the legacy status comparisons in the connector summary. No new diagnostics at that revision.
- Added standard editable Jalali date-time input, strict local clock validation and round-trip rejection of nonexistent local times. Date-only edits retain the selected clock time, time changes avoid month-overflow mutation, and year bounds are respected. Custom formats and month/year-only modes retain their existing contract. Added ten parser cases and five date-input component cases (calendar and time popups mocked).
- Filter search now tolerates Arabic/Persian yeh and kaf, all three numeral forms, diacritics, whitespace and ZWNJ for comparison only. Filter selections preserve exact original IDs. Added five normalization tests and one filter submission test. RTL indentation and gaps use logical spacing.
- Added four direction/accessibility regression cases for Tabs, RadioGroup and pagination. All 25 new cases are registered in CI; the newest run is pending verification. Browser rendering and live RAG/OCR remain unverified. No upstream submission or stable release claimed.

## 2026-12-09 — period selectors, clock input and UI audit

- Run [48180741392](https://github.com/AminAskariX/ragflow/actions/runs/48180741392) confirmed 67 passing Jest tests in six suites, a successful production build (1m 52s), 3,675 translated keys, and no new TypeScript diagnostics (60 remaining versus 64 upstream).
- Added explicit opt-in Jalali month/year period selectors and typed period inputs. Existing Gregorian consumers remain unchanged by default; callbacks receive the first local Gregorian Date of the selected Jalali period. Added 11 parser/component cases. Consumer-by-consumer migration and browser checks remain pending.
- Added an AST-based review inventory for visible English JSX literals, DatePicker consumers and raw date formatting calls, with three independent tests. CI produces a JSON artifact; candidates require human review and do not imply missing translations.
- Fixed the shared time picker's broken regex-group extraction, added Persian numeric display and input, 12-hour clock parsing, translated labels, and disabled option handling. Added two locale keys in both en/fa (3,677 expected) and seven utility tests. Latest CI not yet verified.
- No live retrieval/OCR or browser acceptance claimed. Fork draft remains open; upstream write permissions remain restricted.

## 2026-12-09 — audit-driven localization and calendar type fixes

- Run [48181783816](https://github.com/AminAskariX/ragflow/actions/runs/48181783816) confirmed all 3,677 dictionary keys, 85 Jest tests in six suites, the AST audit and production build. It reported 62 TypeScript diagnostics, including two new redundant comparisons in DatePicker. Removed those two redundant narrowed checks in commit 6ab6963; new CI verification is pending.
- Reviewed the downloaded audit artifact: 308 visible-text/attribute candidates, 42 raw date-format calls and three DatePicker usages. These are review candidates, not untranslated-string counts. Google Scholar's year selector explicitly retains Gregorian publication years; the two metadata day/date-time pickers use the existing automatic Persian presentation while retaining wire format.
- Migrated display-only date calls in 19 files across administration, documents, agent history/logs, cards, memory, charts, team and metadata filters. Metadata filter identifiers, date serialization and export formats are unchanged. Locale changes are included in affected memo dependencies.
- Added 27 English/Persian keys for Box, Gmail and Google Drive OAuth setup dialogs, state labels and action buttons (3,704 expected total). Backend errors and remaining transient status/toast messages were not translated in this batch.
- Current branch changes are committed; the newest run is not yet available in the Actions results checked this turn. No browser or actual OCR/retrieval acceptance, upstream merge or stable release is claimed.

## 2026-12-09 — OAuth feedback and administrative presentation

- Localized 28 additional credential summaries, validation messages, asynchronous OAuth feedback and fallback errors for Box, Gmail and Google Drive. Server-supplied error messages, credential fields and protocol values remain unchanged. New feedback uses the current i18next language; already-displayed transient status text changes at the next event.
- Added six English/Persian keys and localized the API token dialog (loading, token label, delete accessibility, creation date) and task-executor chart (lag, pending, done/failed labels, Persian time digits and date tooltip). Token contents and numeric chart values are unchanged. Removed the task chart debug log.
- Counted 3,738 authored Persian dictionary leaves directly from the branch. Latest CI available during this review remains run 48181783816 (85 tests and production build passed, two new calendar diagnostics subsequently fixed in source); new commits require verification.
- Reviewed public GitHub discussions: fork PR #1 has no comments or reviews, upstream RAGFlow issue #8642 has no new reply, and MyIP PR #593 was merged with attribution and already acknowledged by the contributor. Direct account notification access is unavailable through the integration. No duplicate comment posted.
- Browser, live OCR/RAG evaluation and stable release remain outstanding.

## 2026-12-11 — remaining date displays, diagnostic regression gate and retrieval runner

- Localized ingestion-log dates and canvas save timestamps in three additional source files. Retained raw timestamps so language switches can reformat without touching API payloads or triggering a save. Corrected the ingestion timestamp type to match IFileLogItem.
- Added a CI type-regression job comparing the pinned upstream and fork compiler logs. It ignores shifted line numbers but preserves path, code, full diagnostic text and duplicate counts, and rejects missing/unparseable compiler outputs. Strict typecheck failures remain visible. Added per-ref/event workflow concurrency to reduce redundant runs. Five Node unit tests passed locally on files with Git blob IDs matching the committed versions.
- Added a live retrieval runner using the documented POST /api/v1/retrieval endpoint and four explicit benchmark document IDs. Records Recall@k, MRR and all-source coverage for 11 answerable questions; two abstention cases are excluded from retrieval scores. Requires a configured dedicated dataset and environment API key; no live service was called. Four Python unit tests passed locally. The existing CI retrieval-fixtures job discovers them automatically.
- No newer workflow execution appeared in Actions when checked on December 11. The latest available completed run remains 48181783816 (85 Jest tests and successful build, 3,677 matched keys; two calendar diagnostics later fixed in source). The current 3,738-key branch has not yet been validated by full CI. Manual workflow_dispatch may be needed; no dispatch action is available through the current integration.
- Browser, actual OCR and generation acceptance, upstream submission and stable release remain pending. The fork draft PR remains open without comments/reviews.

## 2026-12-11 — restored CI and shared accessibility localization

- Run [48735918482](https://github.com/AminAskariX/ragflow/actions/runs/48735918482) on b2c85dd confirmed all 3,738 keys (zero missing), 85/85 main Jest tests, 59/59 repeat tests in Asia/Tehran, eight offline Python retrieval/evaluator tests, audit and batch-tool checks, and production build in 82 seconds. The TypeScript regression gate passed: 64 baseline diagnostics, 60 fork diagnostics, zero added. Strict typecheck remains red due to pre-existing issues.
- Audit artifact 16497070493 lists 278 review candidates (267 text/attribute candidates, eight date-function calls and three DatePicker usages). These are not a count of untranslated strings. Raw date calls decreased from 42 in the earlier report to eight.
- Localized shared navigation, dialog/sheet close controls, command menu, carousel/sidebar labels, loading indicator, transfer search, selection checkbox labels and document-download labels in 12 source files; added 19 locale keys (3,757 total) and two accessibility regression cases. Physical carousel/side-placement contracts are unchanged. Latest changes await CI confirmation.
- Browser/semantic review, real RAG and OCR validation remain pending. No stable release or upstream PR claimed.

## 2026-12-11 — browser acceptance harness and scoped search

- Run [48737682892](https://github.com/AminAskariX/ragflow/actions/runs/48737682892) confirmed 3,757/3,757 keys, 87/87 main Jest tests, 59/59 Tehran repeat tests, successful production build (136 seconds), and 60 inherited TypeScript diagnostics versus 64 upstream with zero additions. Strict typecheck remains red. The latest audit artifact 16497796178 contains 247 text/attribute candidates, eight date-function calls and three picker usages; remaining date calls include native InputSelect editing, CSV export and format helper functions. Audit counts are heuristic, not untranslated-string counts.
- Added scoped Persian matching to avoid joining purely Latin words, extended it to transfer lists, improved their RTL arrows/corners, accessible move controls and disabled-item handling. Localized the 404 page. Added four locale keys and three search tests. Original selection IDs and callback direction enum values are preserved.
- Added a dev-only real Chromium component fixture, six light/dark viewport screenshots, a JSON report, and CI job. Uses existing Vite dependencies and the runner's installed browser; no new application dependencies. This is not a full authenticated browser E2E suite. Current run [48889431510](https://github.com/AminAskariX/ragflow/actions/runs/48889431510) has confirmed 3,761/3,761 dictionary keys and offline retrieval tests; browser, build and type-regression results are pending.
- Live retrieval/OCR, full page acceptance, semantic review, stable release and upstream submission remain outstanding.

## Browser harness correction and InputSelect integration

- Run [48889431510](https://github.com/AminAskariX/ragflow/actions/runs/48889431510) confirmed 3,761/3,761 locale keys, 90/90 main Jest cases, 62/62 Tehran repeat cases, successful production build (128 seconds), and no new TypeScript diagnostics (60 inherited vs 64 baseline). Browser smoke failed waiting for the fixture. The downloaded failure screenshot showed the main application's 404 page, rather than the test fixture.
- Added a dedicated MPA Vite configuration with existing aliases and Less setup, removed main-app HTML injection from the test server, checked the expected HTML title before navigation and added CDP runtime exception/browser log collection. The new browser result remains unverified.
- Integrated the previously offline InputSelect patch: Persian-aware filtering while keeping exact ID matching, valid number/date suggestions only, localized tag placeholder and removal labels, logical spacing, and reserved DatePicker icon padding. Native date editing and API formats remain Gregorian. One new locale key (3,762 expected) awaits validation.
- Recheck [48891722876](https://github.com/AminAskariX/ragflow/actions/runs/48891722876) for the new CI results. Full application visual acceptance, live OCR/RAG, upstream submission and stable release are still pending.

## 2026-12-12 — confirmed browser acceptance and normalized option selection

- Run [48891722876](https://github.com/AminAskariX/ragflow/actions/runs/48891722876) confirmed 3,762/3,762 locale keys, 90/90 main Jest cases, 62/62 Tehran repeat cases, a successful production build, offline retrieval tests, and a passing TypeScript regression gate. Strict type checking remains non-green. The real Chromium component fixture passed its direction, font, typed date, language persistence and six viewport/theme screenshot checks. This is not full authenticated application E2E acceptance.
- Fixed InputSelect committing a new raw tag instead of the existing option ID when a uniquely equivalent Persian label uses Arabic letter variants or alternate spacing/digits. Ambiguous normalized labels require explicit selection; invalid dates and non-finite numeric values are rejected. Added a real-browser regression case for Arabic-script input selecting the original ID. New commits 9aadbcf, 4697233 and 292dbab require CI confirmation.
- Remaining: full-page visual and semantic review, live OCR/retrieval evaluation, upstream submission and stable release.

## 2026-12-12 — confirmed option regression and orthography benchmark

- Run [48952975372](https://github.com/AminAskariX/ragflow/actions/runs/48952975372) confirmed 90/90 main Jest cases, 62/62 Tehran repeat cases, production build in 94 seconds, locale and offline retrieval jobs, Chromium option-ID regression, and zero newly introduced TypeScript diagnostics. Strict type checking remains non-green.
- Prevented automatic selection of duplicate labels with different IDs; normalized matches are deduplicated by actual ID. Cancelled pending blur commits when choosing options or refocusing, ignored IME composition keys and made Escape discard uncommitted text. Added two Chromium assertions for duplicate labels and cancellation; new CI results are pending.
- Added optional retrieval query variants for Arabic yeh/kaf/numerals and spacing instead of ZWNJ. Reports identify the mode and changed cases; technical identifiers and source expectations are unchanged. Added an offline unit test and bilingual instructions. Four assertions on the reproduced variant function passed locally; full committed-suite CI and live retrieval remain unverified.
- Fork PR #1 has no issue comments; upstream issue #8642 has no newer reply than 2025-12-27. No new public message posted. Full-page visual/semantic review, actual OCR/retrieval, upstream submission and stable release remain pending.

## 2026-12-12 — confirmed CI and paired retrieval reporting

- Run [48953653636](https://github.com/AminAskariX/ragflow/actions/runs/48953653636) verified all 3,762 locale keys, 90/90 main Jest cases, 62/62 Tehran repeat cases, nine offline Python tests, real Chromium component checks, production build in 131 seconds and the TypeScript regression gate. Strict type checking remains non-green on both the pinned upstream and fork.
- Added a paired retrieval report comparator, five unit tests and bilingual usage guidance. It validates case IDs, source scope, query-change flags and recorded retrieval settings, recomputes metrics, separates changed queries from unchanged controls, and excludes unanswerable cases. No live retrieval was performed. Latest CI [48994866179](https://github.com/AminAskariX/ragflow/actions/runs/48994866179) is in progress at the time of this update.
- Fork draft PR #1 remains open and mergeable, with no comments or reviews. Upstream issue #8642 is open; attempted a concise update and proposed splitting the contribution for review, but GitHub returned HTTP 403 (integration permissions). No upstream comment was published.
- Full application visual/semantic acceptance, live RAG/OCR evaluation and stable release remain outstanding.

## 2026-12-12 — skill UI verification and Jalali range selection

- Run [48995453672](https://github.com/AminAskariX/ragflow/actions/runs/48995453672) verified 3,766/3,766 locale keys, 96 main Jest tests, 68 Tehran repeat cases, 14 offline Python tests, five UI audit tests, successful Chromium component smoke and a production build in 92 seconds. TypeScript regression gate passed with no new diagnostics; strict type checking remains non-green on the pinned upstream and fork.
- Enabled automatic Persian calendar date-range selection in the shared range picker, including Agent logs. Both endpoints display Jalali dates; callbacks preserve Gregorian Date values. Explicit Gregorian and custom locale options retain existing calendar behavior. Added one paired locale key (3,767 expected), three regression cases and responsive popover bounds. The new calendar popup itself still needs real-browser verification.
- Improved shared table logical padding and header alignment, Agent log responsive filters and identifier isolation, and MCP action layout and checkbox accessibility.
- Confirmed the contributor's update is now published on [upstream issue #8642](https://github.com/infiniflow/ragflow/issues/8642#issuecomment-7655963627). No maintainer response yet; do not post a duplicate. Fork PR #1 remains draft.
- New CI [49001718729](https://github.com/AminAskariX/ragflow/actions/runs/49001718729) was queued when checked. Full authenticated application review, live RAG/OCR testing and upstream acceptance remain outstanding.
