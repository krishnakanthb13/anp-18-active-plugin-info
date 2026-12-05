# Test Report — active-plugin-info (anp-18-active-plugin-info)

| Metric | Result |
|---|---|
| Total test suites | 7 ✅ |
| Total tests | 43 |
| Passed | 43 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Confidence Score | 10/10 |
| Regression Coverage | Yes |

## Suite Breakdown

| Suite | Passed | Coverage Focus |
|---|---|---|
| [constants.test.js](./constants.test.js) | 3/3 ✅ | Configuration constants, unescaped `APL_SETTING_KEY`, clean `REPORT_HEADER`/`REPORT_FOOTER` |
| [entryPoints.test.js](./entryPoints.test.js) | 3/3 ✅ | All 18 Amplenote entry points, walkthrough metadata, precomputed `ENTRY_POINT_ORDER_MAP` |
| [pluginParser.test.js](./pluginParser.test.js) | 11/11 ✅ | Line-anchored code block extraction, metadata bracket unescaping, raw & `esbuild` IIFE parsing, fallback detection |
| [report.test.js](./report.test.js) | 5/5 ✅ | Alphabetical sorting, note links, numerical `Active_Plugin_Info` list, collapsible report sections, null guards |
| [api.test.js](./api.test.js) | 10/10 ✅ | `filterNotes`, cooperative batch scanning, deleted-list-note recovery, Peek/Full Screen fallbacks, input validation |
| [embedHtml.test.js](./embedHtml.test.js) | 6/6 ✅ | `jsdom` execution, collapsed cards + `^`/`V`, 8 cyclic themes, on-demand search + `Escape`, progressive background scan, zero `innerHTML` |
| [active-plugin-info.test.js](./active-plugin-info.test.js) | 5/5 ✅ | `appOption` handlers, `noteOption.check`/`run`, non-blocking `renderEmbed`, `onEmbedCall` actions & errors |

## Regression Verification
- `APL_SETTING_KEY` contains no backslash escapes and `parsePluginMetadata` unescapes `\[` / `\]` in markdown tables.
- Code blocks containing `/```/` regexes do not truncate early during extraction.
- Inline `<script>` executes in `jsdom` with 0 `innerHTML` assignments, 0 syntax errors, themed scrollbars, `autocomplete="off"`, and `Create Reports` button text.
- Deleted `Active_Plugin_Info` list note UUIDs recover cleanly by creating a new list note and updating settings.

Raw Jest log: [active-plugin-info.test.log](./active-plugin-info.test.log)
