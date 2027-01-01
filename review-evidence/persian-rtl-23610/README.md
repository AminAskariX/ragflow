# Persian RTL review evidence — PR #23610

Baseline: c38e3eceac75d5203d10896c7f1f7126c40436cc. Fix: fa88804308273c2921fa3f8cdeaf93805ce5d1eb.

These are actual Chromium screenshots of the affected source components in an **isolated component fixture**, not full RAGFlow application screenshots. The welcome heading is rendered by NextBanner with the carousel mocked out; the imperative modal uses the real Modal.show, RadioGroup and Select components with fixture data and simplified utility CSS. No live accounts, backend or user data were used.

| Scenario | Before | After |
|---|---|---|
| Home welcome heading | ![Before](before-banner.png) | ![After](after-banner.png) |
| Imperative portal modal | ![Before](before-portal-modal.png) | ![After](after-portal-modal.png) |

Browser assertions: before heading/radio/select dir=ltr; after all three dir=rtl; switching the already-open modal to English returns dir=ltr. Four focused Jest suites passed (26 tests), including all six imperative modal methods and Persian/English/Arabic/region-tag heading cases. Repository-config Oxfmt passed, Oxlint reported only two existing warnings in modal-manage.tsx (set-state-in-effect and console.log); the staged pre-commit checks passed. Full app build, complete application page screenshots and real backend flows are not verified.

The fixture, CSS, capture script and isolated dependency manifest are included for transparency. To reproduce, install the fixture dependencies in a separate directory, copy the affected web/src modules (or full web/src) from the fixed revision to web/src there, copy the matching baseline modules to before-src, and run node capture.cjs. The capture script uses browser fixtures rather than building the entire application.
