# Test Report — active-plugin-info (anp-18-active-plugin-info)

| Metric | Result |
|---|---|
| Total test suites | 7 ✅ |
| Total tests | 71 |
| Passed | 71 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Confidence Score | 10/10 |
| Regression Coverage | Yes (audit H1–H2, M1–M7, L1–L10) |

## Suite Breakdown

| Suite | Passed | Coverage Focus |
|---|---|---|
| [constants.test.js](./constants.test.js) | 5/5 ✅ | Config constants, unescaped `APL_SETTING_KEY`, shared `ENTRY_POINT_CATEGORIES`, `REPORT_RETENTION_LIMIT` |
| [entryPoints.test.js](./entryPoints.test.js) | 3/3 ✅ | All 18 Amplenote entry points, walkthrough metadata, precomputed `ENTRY_POINT_ORDER_MAP` |
| [pluginParser.test.js](./pluginParser.test.js) | 16/16 ✅ | Line-anchored extraction, metadata bracket/escaped-pipe unescaping, raw & IIFE parsing, token-aware fallback (M1), helper-prop filtering (L6), nested groups (L8) |
| [report.test.js](./report.test.js) | 12/12 ✅ | Alphabetical sorting, note links, numerical list, collapsible sections, null guards, UTC single-clock filenames (H1), markdown escaping (M7), instructions/icon (L2) |
| [api.test.js](./api.test.js) | 17/17 ✅ | `filterNotes`, batch scanning, deleted-note recovery, `local-` UUID re-adoption + no-`findNote` trust (H2), report pruning (M6), Peek/Full Screen fallbacks, input validation |
| [embedHtml.test.js](./embedHtml.test.js) | 10/10 ✅ | jsdom execution, in-place card toggling (L5) + `aria-expanded`, 8 cyclic themes, on-demand search, progressive scan (deterministic poll), neutral in-progress status (L4), shared category constants, zero `innerHTML` |
| [active-plugin-info.test.js](./active-plugin-info.test.js) | 8/8 ✅ | `appOption` handlers, `noteOption.check`/`run`, non-blocking `renderEmbed`, `onEmbedCall` actions & errors, status cleanup in `finally` (M3/L10), empty-cache TTL (M2) |

## Audited Issues → Regression Tests

| ID | Issue | Test |
|---|---|---|
| H1 | Report filename mixed UTC date + local time | `report.test.js` — "single (UTC) clock" |
| H2 | Transient `local-` UUID orphaned list note | `api.test.js` — "re-adopts the canonical note" |
| M1 | Parser substring fallback false positives | `pluginParser.test.js` — "token-aware fallback" |
| M2 | Empty scan cache never re-scanned | `active-plugin-info.test.js` — "empty scan cache expiry" |
| M3 | Host status stuck after scan error | `active-plugin-info.test.js` — "leaves host status cleared" |
| M4 | ESLint failed on jsdom test globals | file-level `/* global … */`; lint passes with shared config untouched |
| M5 | Duplicate/colliding `SECURITY.md` audits | doc collapsed to a single current audit |
| M6 | Timestamped reports accumulate unbounded | `api.test.js` — "prunes older timestamped reports" |
| M7 | Unescaped markdown in report builders | `report.test.js` — "markdown escaping" |
| L4 | In-progress status styled as success | `embedHtml.test.js` — "in-progress … is neutral" |
| L5 | Card toggle re-rendered whole list | `embedHtml.test.js` — "same DOM node / aria-expanded" |
| L6/L8 | Helper props leaked / no nested recursion | `pluginParser.test.js` — L6/L8 cases |
| L7 | Naive table splitting | `pluginParser.test.js` — escaped pipes / no trailing pipe |

## Regression Verification
- `buildReportFilename` is all-UTC and lexicographically sortable across the day boundary.
- `getOrCreateListNoteUuid` re-adopts the canonical note when a stored `local-` UUID no longer resolves, and trusts the stored UUID when `findNote` is unavailable.
- The parser fallback ignores hook names that appear only inside strings/comments/templates/regexes.
- Report pruning never deletes the list note or the just-created report, and never fails report creation.
- Inline `<script>` executes in `jsdom` with 0 `innerHTML` assignments, themed scrollbars, `autocomplete="off"`, and `Create Reports` button text.

Raw Jest log: [active-plugin-info.test.log](./active-plugin-info.test.log)
