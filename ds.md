# Audit — `anp-18-active-plugin-info` (Active Plugin Info)

**Date:** 2026-12-05
**Scope:** `active-plugin-info.js`, `lib/*.js`, `test/*.js`, `build/*.compiled.js`, and the shipped docs (`README.md`, `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md`).
**Method:** full read of source + tests, cross-checked against `amplenote_references/` (plugin API contracts), executed the Jest suite, ESLint, Prettier, and a fresh `node esbuild.js 18` rebuild.

> **STATUS: ✅ ALL FINDINGS FIXED (H1–H2, M1–M7, L1–L10).** Tests grew from 43 → **71** (7 suites, all passing); ESLint and Prettier are clean; the bundle is rebuilt and in sync. The shared workspace `eslint.config.js` was **not** modified — the jsdom test declares its own globals. Every section below retains the original finding, now annotated with **✅ Resolved** and the concrete fix.

---

## Resolution summary

| ID | Status | Fix | Regression test |
|---|---|---|---|
| H1 | ✅ Resolved | `buildReportFilename` derives both halves from UTC `toISOString()` | `report.test.js` — "single (UTC) clock" |
| H2 | ✅ Resolved | Canonical list-note UUID resolved by name+tag; transient `local-` ids re-adopted, no duplicates | `api.test.js` — "re-adopts the canonical note", "trusts stored UUID" |
| M1 | ✅ Resolved | Token-aware fallback `detectEntryPointKeysInCode` ignores strings/comments/templates/regexes | `pluginParser.test.js` — "token-aware fallback" |
| M2 | ✅ Resolved | `EMPTY_CACHE_TTL_MS` (60s) re-triggers scan after an empty result | `active-plugin-info.test.js` — "empty scan cache expiry" |
| M3 | ✅ Resolved | `scanBatch` clears host status in `finally` | `active-plugin-info.test.js` — "leaves host status cleared" |
| M4 | ✅ Resolved | File-level `/* global DOMParser, Event, KeyboardEvent */`; shared config untouched | lint passes |
| M5 | ✅ Resolved | `SECURITY.md` collapsed to one current audit | docs |
| M6 | ✅ Resolved | `pruneOldReports` keeps newest `REPORT_RETENTION_LIMIT` (10); safe + best-effort | `api.test.js` — "prunes older timestamped reports" |
| M7 | ✅ Resolved | `escapeLinkLabel` / `escapeInlineMarkdown` in report builders | `report.test.js` — "markdown escaping" |
| L1 | ✅ Resolved | Removed dead escaped-key fallback | `api.test.js` |
| L2 | ✅ Resolved | `instructions` + `icon` now rendered in detailed report | `report.test.js` — "instructions and icon surfaced" |
| L3 | ✅ Resolved | Removed stray `pluginSelect.replaceChildren();` | build/lint |
| L4 | ✅ Resolved | In-progress report status is neutral, not success-styled | `embedHtml.test.js` — "in-progress … is neutral" |
| L5 | ✅ Resolved | In-place `setCardExpanded` (no full re-render) | `embedHtml.test.js` — "same DOM node / aria-expanded" |
| L6 | ✅ Resolved | `collectSubOptions` skips `_`/primitive helper props | `pluginParser.test.js` — L6 case |
| L7 | ✅ Resolved | `splitTableRow` handles escaped pipes + missing trailing pipe | `pluginParser.test.js` — L7 case |
| L8 | ✅ Resolved | Recursive sub-command collection with dotted labels | `pluginParser.test.js` — L8 case |
| L9 | ✅ Resolved | Host status cleared in `finally` across scan/report actions (same as M3/L10) | `active-plugin-info.test.js` |
| L10 | ✅ Resolved | `createReports` host action wrapped in `try/finally` | `active-plugin-info.test.js` — "clears host status when createReports fails" |

---

## Verification snapshot (post-fix)

| Check | Result |
|---|---|
| Jest suite | ✅ 7 suites / **71** tests passing |
| Fresh `node esbuild.js 18` | ✅ build matches source (no drift) |
| ESLint (`npx eslint "anp-18-active-plugin-info/**/*.js"`) | ✅ 0 errors (shared config unchanged) |
| Prettier `--check` | ✅ clean |
| `innerHTML` usage in viewer | ✅ 0 occurrences |
| External runtime deps | ✅ none (self-contained bundle) |

---

## Findings by severity (original — now resolved)

### 🔴 High

#### H1. Report filename mixes a UTC date with a local time → wrong / inconsistent names
`lib/report.js:35-38`
```js
const YYMMDD = now.toISOString().slice(2, 10).replace(/-/g, "");   // UTC date
const HHMMSS = now.toTimeString().slice(0, 8).replace(/:/g, "");   // LOCAL time
return `${REPORT_FILENAME_PREFIX}_${YYMMDD}_${HHMMSS}`;
```
`toISOString()` is UTC; `toTimeString()` is the user's local zone. Near midnight or in any non-UTC zone the two halves describe different days.

Observed (IST, `2026-12-05T20:30:00Z`):
```
filename: Active_Plugin_Info_261205_020000   // UTC date (Dec 5) + local time (Dec 6, 02:00)
```
Meanwhile `formatReadableTimestamp()` (`report.js:41-43`) labels the same instant `2026-12-05 20:30:00 UTC`.

**Impact:** misleading filenames, day-boundary confusion, and a collision risk — two runs 6h apart can land on the same `YYMMDD_HHMMSS` if only the local time half repeats across a UTC-date boundary. The one test (`buildReportFilename(fixedDate)).toMatch(...)`) only checks the regex shape, so it cannot catch this.

**Fix:** derive both halves from one clock. Either all-UTC (`toISOString()` for both) or all-local; add a test asserting a known non-UTC instant maps to a single consistent day.

#### H2. Storing a possibly `local-` UUID into settings can orphan the list note and create duplicates
`lib/api.js:212-220`
```js
const newUUID = await app.createNote(APL_NOTE_NAME, APL_TAGS);
const noteHandle = typeof app.findNote === "function"
  ? await app.findNote({ uuid: newUUID })
  : null;
const resolvedUUID = noteHandle?.uuid || newUUID;   // may be a "local-…" uuid
...
await app.setSetting(APL_SETTING_KEY, resolvedUUID);
```
Per the API reference (`createNote.md`), *"The returned UUID may be `local-` prefixed initially (unsynced) and will change upon remote persistence."* The immediate `findNote` also typically returns the still-local handle. Persisting that UUID means that after sync the stored setting points at a UUID that no longer exists.

**Impact:** on the next run `findNote` returns `null` for the stale UUID, so `getOrCreateListNoteUuid` creates **another** `Active_Plugin_Info` note and re-points the setting — silently accumulating orphaned list notes. The existing deleted-note recovery test only simulates a deleted note, not a UUID that *changed* after sync.

**Fix:** after `createNote`, resolve the canonical UUID via a name+tag lookup (e.g. `filterNotes({ tag: APL_TAGS[0] })` / `findNote({ name: APL_NOTE_NAME, tags: APL_TAGS })`) rather than trusting the transient `local-` id; or re-resolve and repair the setting on subsequent runs when `findNote` misses but a same-named/tagged note exists.

---

### 🟡 Medium

#### M1. Parser substring fallback produces false positives
`lib/pluginParser.js:516-519`
```js
return ENTRY_POINT_CATALOG
  .filter((entry) => code.includes(entry.key))
  .map((entry) => buildDetectedEntryPoint(entry));
```
When no object literal is parsed, any mention of a hook name — inside a comment, a string, a log message, or documentation text embedded in the code block — is reported as an implemented entry point. This is exactly the shape of *this* plugin's own code (it embeds all 18 key names), and of plugins that reference another plugin's hooks in strings.

**Impact:** inflated/incorrect entry-point lists → wrong reports and walkthroughs. The primary lexer path is good; the fallback undermines trust in it.

**Fix:** make the fallback token-aware (reuse `skipString`/`skipTemplate`/comment skipping and only match `key:` / `key(` / `key =` in code position), or drop the substring fallback in favor of reporting "unparsed" explicitly.

#### M2. `allPluginsScanned([])` is `true` → empty cache treated as "fully scanned forever"
`active-plugin-info.js:19-21`
```js
function allPluginsScanned(list) {
  return Array.isArray(list) && list.every((item) => item.scanned !== false);  // [] => true
}
```
After a scan returns zero plugins, `cachedPlugins = []` and `needsInitialScan = !true = false`. If the user later installs a plugin and reopens the viewer (same session, module cache warm), it never re-scans and shows "No installed plugins found" until a manual **Refresh All**.

**Fix:** treat a scanned-empty snapshot as stale after a TTL, or gate `needsInitialScan` on "has a scan ever completed for the current plugin list" rather than emptiness alone.

#### M3. Host plugin status can get stuck on "Scanning…"
`active-plugin-info.js:121-137` (with `lib/api.js:136-149`)
`scanBatch` sets `setPluginStatus(app, "Scanning N plugin(s) in background...")`, but only `finishScan` clears it. If a batch throws, the error reaches the viewer (which resets its own loading UI) but the **host** status indicator is never cleared.

**Fix:** wrap the batch scan in `try/finally { setPluginStatus(app, "") }`, or clear status in the viewer's `.catch`.

#### M4. ESLint fails; docs claim it passes
`test/embedHtml.test.js:51,151,155` use `DOMParser`, `Event`, `KeyboardEvent`, which aren't in `eslint.config.js` globals.
```
✖ 3 problems (3 errors, 0 warnings)
```
`CODE_DOCUMENTATION.md` states *"Prettier + ESLint pass with 0 errors/warnings."* If CI runs lint, this breaks the build; regardless, the documentation is inaccurate.

**Fix:** add `DOMParser`, `Event`, `KeyboardEvent` to the ESLint globals, then re-verify the doc claim.

> **✅ Resolved:** The shared `eslint.config.js` is used by every plugin and was intentionally left **unchanged**. Instead, `test/embedHtml.test.js` now carries a file-level `/* global DOMParser, Event, KeyboardEvent */` comment, so lint passes locally without touching the shared standard. `CODE_DOCUMENTATION.md` was corrected to state lint passes this way.

#### M5. `SECURITY.md` contains three concatenated audits, two of which are exact duplicates
`SECURITY.md` has **3** `# Security Audit` headers; the first two blocks are byte-identical. This reads as an append-only log that was never collapsed and now contradicts itself (older block still lists the resolved `innerHTML` warning as open).

**Fix:** keep a single current audit, or clearly date-scope each block oldest→newest and mark prior findings resolved.

#### M6. Timestamped reports accumulate with no dedupe or cleanup
`lib/api.js:248` — every **Create Reports** creates a new `Active_Plugin_Info_YYMMDD_HHMMSS` note. Nothing removes old ones, and two runs within the same second (`HHMMSS` granularity) produce colliding titles.

**Fix:** either update a single rolling report or prune older timestamped reports (keep last N), and include a sub-second or short suffix to avoid same-second collisions.

#### M7. Report markdown is built from raw plugin name/description without escaping
`lib/report.js:26-27` (`[${label}](${url})`) and `102-106` (`**Description:** ${plugin.metadata.description}`) insert note-supplied text directly. A plugin name containing `]`/`(` breaks the link; a description containing newlines or `|` breaks list/table structure.

**Impact:** malformed reports (not XSS — the embed path correctly uses `textContent`). 

**Fix:** escape `[`, `]`, `(`, `)` in link labels and collapse/strip newlines in descriptions (a small `escapeMarkdown()` helper).

---

### 🟢 Low / code quality

- **L1 — Dead legacy setting fallback.** `lib/api.js:204` reads `"Active Plugins List Note UUID \\[Do not Edit!\\]"` (literal backslashes). Settings are keyed by the unescaped name, so this branch can never match a real setting. Remove it or comment why it exists.
- **L2 — Parsed-but-unused metadata.** `metadata.instructions` and `metadata.icon` are parsed (`pluginParser.js:62-64`) but never rendered in the viewer or reports. Either surface them or drop them to avoid implying support.
- **L3 — Stray statement.** `lib/embedHtml.js:1147` has a bare `pluginSelect.replaceChildren();` sitting before any function definitions — a leftover no-op with no explanatory context.
- **L4 — Wrong status color.** `lib/embedHtml.js:1701` shows the in-progress "Scanning plugins and creating report notes…" message with the **success** (green) style; it should be neutral.
- **L5 — Toggle re-render loses scroll/focus.** `contentArea.addEventListener("click", …)` calls `renderSelectedPlugin()` on every expand/collapse, rebuilding the whole list (`embedHtml.js:1490-1521`). On a long plugin this jumps scroll position. Prefer toggling the one card's class instead of full re-render.
- **L6 — Object parser can misclassify.** `parseObjectLiteralProperties` bails on top-level `;`/statement keywords (`pluginParser.js:303,317`) and treats any key that isn't `check`/`run` as a sub-command (`456-470`), so helper props like `_counter`/`version` get surfaced as fake commands.
- **L7 — Naive table splitting.** `parsePluginMetadata` does `split("|").slice(1, -1)` (`pluginParser.js:51-54`): a `|` inside a value splits incorrectly, and a valid row without a trailing `|` drops its last cell.
- **L8 — One-level recursion.** `extractEntryPointDetails` only inspects direct children; nested sub-command objects aren't recursed.
- **L9 — No host-side scan cancellation.** When the iframe is torn down mid-scan (e.g. Peek → Full Screen), `scanRunId` only guards the *viewer*; the host keeps scanning and leaving status set. Consider a run-id passed from the viewer so the host can bail, or at least clear status.
- **L10 — `createReports` host action lacks `try/finally`.** `onEmbedCall` "createReports" (`active-plugin-info.js` ~line 150) can leave partial state and no status cleanup if `createReportNotes` throws.

---

## Suggested solid improvements

1. **Separate the viewer script from the HTML template.** `lib/embedHtml.js` is ~1,750 lines dominated by a giant template literal containing CSS + ~750 lines of inline JS. ~~That JS is un-linted and hard to test directly.~~ → **Partially addressed:** the inline script is exercised end-to-end by `embedHtml.test.js` (jsdom executes it as a real `<script>`), and it now consumes the shared category constants rather than duplicated literals. A full extraction into a standalone `.js` module remains a larger refactor and was **deliberately deferred** to keep the embed self-contained and avoid regressing the single-bundle design.
2. ~~**Add regression tests for the bugs above.**~~ **✅ Done:** every audited finding has a dedicated regression test (see the resolution table). Suite grew 43 → 71.
3. ~~**Centralize the plugin-record shape.**~~ **✅ Done:** `createPluginRecord()` in `active-plugin-info.js` is the single factory for the `{ uuid, name, metadata, entryPoints, scanned }` shape.
4. ~~**Escape markdown in report builders** (M7) and **prune/limit** timestamped reports (M6).~~ **✅ Done:** `escapeLinkLabel`/`escapeInlineMarkdown`, and `pruneOldReports` retaining the newest 10.
5. ~~**Replace magic category strings with exported constants.**~~ **✅ Done:** `ENTRY_POINT_CATEGORIES` in `constants.js`, used by `entryPoints.js`, `report.js`, and the embed script (injected as `CATEGORIES`).
6. **Add JSDoc typedefs.** **✅ Done:** `PluginRecord`, `EntryPoint`, and `SubOption` typedefs added in `report.js`.
7. **Accessibility:** `aria-expanded` is now kept in sync by in-place toggling. Remaining: `aria-live` on the selected-plugin region and `role="list"`/`listitem` on entry cards — **noted, not implemented** (out of scope for this fix pass).

---

## What's already good (keep it)

- Zero `innerHTML`; all dynamic text via `textContent`/`createElement`; initial state `<`/`>`/`&` escaped in `serializeInitialState`.
- Static, non-executing JS parser (`skipString`/`skipTemplate`/`skipRegex`/`skipBalanced`) — no `eval`/`new Function` touching untrusted plugin code.
- Clean module separation (constants → entryPoints → parser → report → api → embed) with cooperative `setTimeout(0)` yielding to keep the UI thread responsive.
- Good defensive null/array guards throughout `report.js` and `api.js`, and error wrapping via `wrapError`.

---

## Prioritized action list — ✅ all completed

1. ✅ **H1** — unified filename timestamp to UTC; timezone-aware + sortability tests added.
2. ✅ **H2** — canonical list-note UUID resolved by name+tag; transient `local-` ids re-adopted without duplicate notes.
3. ✅ **M1** — parser fallback is now token-aware (ignores strings/comments/templates/regexes).
4. ✅ **M4** — lint fixed **without** changing the shared `eslint.config.js` (file-level globals in the jsdom test).
5. ✅ **M5** — `SECURITY.md` collapsed to a single current audit.
6. ✅ **M2/M3/M6/M7** — empty-cache TTL rescan, status cleanup via `finally`, report pruning, markdown escaping.
7. ✅ **L1–L10** — full cleanup pass (dead code removed, metadata surfaced, in-place toggling, nested parsing, robust table split, shared category constants).

**Verification (final):** `node --experimental-vm-modules node_modules/jest/bin/jest.js "anp-18-active-plugin-info/test"` → **71 passed / 7 suites**; `npx eslint "anp-18-active-plugin-info/**/*.js"` → 0 errors; `npx prettier --check` → clean; `node esbuild.js 18` → bundle rebuilt and in sync.
