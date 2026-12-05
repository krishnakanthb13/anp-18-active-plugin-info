# Code Documentation — Active Plugin Info (`anp-18-active-plugin-info`)

## Overview

**Active Plugin Info** inspects all installed Amplenote plugins (`group: "plugin"`), extracts their metadata tables and implemented entry points, and presents human-readable walkthroughs in both an interactive Peek Viewer / Full Screen HTML embed and generated Markdown report notes.

---

## Architecture & Module Breakdown

```text
anp-18-active-plugin-info/
├── active-plugin-info.js                 ← Slim entry orchestrator (appOption, noteOption, renderEmbed, onEmbedCall)
├── LICENSE                               ← GNU General Public License v3.0
├── README.md                             ← Quick Start, Configuration, Technical Details, and doc links
├── CODE_DOCUMENTATION.md                 ← Architecture and module breakdown
├── DESIGN_PHILOSOPHY.md                  ← Core ideology and UX/security trade-offs
├── SECURITY.md                           ← Static security audit and zero-innerHTML verification
├── RELEASE_NOTES.md                      ← Version changelog (v0.0.11+)
├── SOCIAL_MEDIA.md                       ← Release announcement drafts
├── youtube/
│   └── PREP.md                           ← YouTube packaging metadata, TTS prompt, and user walkthrough script
├── lib/
│   ├── constants.js                      ← Plugin group, note/tag/setting names, embed config
│   ├── entryPoints.js                    ← Catalog of all 18 Amplenote hooks + walkthroughs + precomputed maps
│   ├── pluginParser.js                   ← O(N) static JS lexical scanner & markdown metadata parser
│   ├── report.js                         ← Pure Markdown builders (numbered list + collapsible detailed report)
│   ├── api.js                            ← Isolated Amplenote app.* wrappers, cooperative scanner, error guards
│   └── embedHtml.js                      ← Self-contained viewer HTML/CSS + zero-innerHTML DOM script
├── build/
│   └── active-plugin-info.compiled.js    ← Production IIFE bundle (zero external runtime dependencies)
└── test/
    ├── constants.test.js                 ← Constants & setting key regression tests
    ├── entryPoints.test.js               ← 18-hook catalog completeness & order map tests
    ├── pluginParser.test.js              ← Metadata, raw/esbuild IIFE parsing, and fallback tests
    ├── report.test.js                    ← Numbered list, detailed report, and null-safety tests
    ├── api.test.js                       ← Mocked Amplenote API, batch scan, and deleted-note recovery tests
    ├── embedHtml.test.js                 ← jsdom interactive UI, 8 themes, search, and zero-innerHTML tests
    └── active-plugin-info.test.js        ← Entry point & embed lifecycle integration tests
```

---

## Core Modules

### 1. Entry Point & Session Cache (`active-plugin-info.js`)
- Exposes `appOption` (`Inspect Plugins (Peek Viewer)`, `Inspect Plugins (Full Screen)`, `Create Active Plugin Info Reports`), `noteOption` (`Inspect Plugin Entry Points` gated by `isPluginNote` in `check()`), `renderEmbed`, and `onEmbedCall`.
- Maintains in-memory session state (`cachedPlugins`, `lastRefreshedAt`, `selectedPluginUUID`) so switching between Peek Viewer and Full Screen preserves the active plugin without re-scanning.
- `renderEmbed` returns immediately with `needsInitialScan: true` whenever the cache is incomplete, delegating work to progressive `onEmbedCall` batches (`beginScan` → `scanBatch` → `finishScan`).
- **Empty-cache expiry (M2):** An empty scan result is trusted only for a short window (`EMPTY_CACHE_TTL_MS`, 60s). After it elapses, `needsInitialScan` flips back to `true`, so a plugin installed *after* an empty scan is picked up on the next viewer open without a manual refresh.
- **Shared record factory:** `createPluginRecord()` builds the `{ uuid, name, metadata, entryPoints, scanned }` shape so the host, API, and viewer cannot drift.
- **Status hygiene (M3/L10):** `scanBatch` and `createReports` clear the host status indicator in a `finally` block, so a thrown error never leaves Amplenote stuck on "Scanning…".

### 2. Entry Point Catalog ([lib/entryPoints.js](./lib/entryPoints.js))
- Defines `ENTRY_POINT_CATALOG` for all 18 Amplenote hooks with `key`, `label`, `category`, `signature`, `where`, `walkthrough`, and `checkNote`.
- Categories reference the shared `ENTRY_POINT_CATEGORIES` map in [lib/constants.js](./lib/constants.js) so the catalog, report builders, and embed viewer use identical strings.
- Exports precomputed `ENTRY_POINT_MAP`, `ENTRY_POINT_KEYS`, `ENTRY_POINT_KEY_SET`, and `ENTRY_POINT_ORDER_MAP` for $O(1)$ lookups and consistent ordering.

### 3. Static Plugin Parser ([lib/pluginParser.js](./lib/pluginParser.js))
- **`extractCodeBlocks(markdown)`**: Uses line-anchored fenced-block matching so regexes containing triple backticks inside plugin code do not truncate extraction early.
- **`parsePluginMetadata(markdown)`**: Parses pipe-delimited metadata rows (`name`, `icon`, `description`, `instructions`, `setting`). Row splitting handles escaped pipes (`\|`) and rows without a trailing pipe; bracket escapes (`\[`, `\]`) are unescaped.
- **`findPluginObjectInCode(code)`**:
  - Scans tokens with string, template-literal (`${...}`), comment, and regex-literal awareness.
  - Parses candidate object literals via `parseObjectLiteralProperties` (using `readPropertyKey`) and selects the object matching the most Amplenote entry point keys — handling raw `{ ... }` objects, `export default { ... }`, and `esbuild` IIFE bundles (`(() => { ... var x_default = { ... }; return x_default; })()`).
  - Jumps past each parsed object literal via `endPos`, keeping complexity strictly $O(N)$.
  - **Sub-command extraction (`collectSubOptions`)** skips `check`/`run`, ignores private helper props (names starting with `_`) and non-callable state, and **recurses** into nested command groups with dotted labels (`"Group.Nested Command"`).
  - **Token-aware fallback (`detectEntryPointKeysInCode`, M1):** For non-standard wrappers, a hook name counts only when it appears in code position (`key:` / `key(` / `key=` or a `.key` member access) — never when it appears only inside a string, comment, template literal, or regex.

### 4. Report Builders ([lib/report.js](./lib/report.js))
- **`buildActivePluginsListNote(plugins, now)`**: Formats `Active_Plugin_Info` with numerical bullets (`1.`, `2.`, …), clickable note links, and entry-point summaries.
- **`buildDetailedPluginReport(plugins, now)`**: Generates `Active_Plugin_Info_YYMMDD_HHMMSS` with an entry-point usage summary, per-plugin collapsible sections (`<!-- {"collapsed":true} -->`), and `description` / `instructions` / `icon` / `settings` metadata.
- **Single-clock filenames (H1):** `buildReportFilename` derives both the `YYMMDD` and `HHMMSS` halves from UTC (`toISOString()`), so names never mix a UTC date with a local time and stay lexicographically sortable.
- **Markdown escaping (M7):** `escapeLinkLabel` escapes `[ ] ( )` in link labels; `escapeInlineMarkdown` collapses newlines and escapes `` ` * _ | `` so plugin-supplied text cannot corrupt list/table structure.
- Guards against `null`/`undefined` plugin arrays and missing `entryPoints` fields.

### 5. Amplenote API Layer ([lib/api.js](./lib/api.js))
- Isolates all `app.*` calls behind `assertApp(app)` and contextual `wrapError()` boundaries.
- **`scanPluginBatch` / `scanAllPlugins`**: Yields to the browser event loop (`setTimeout(..., 0)`) between notes and clears `app.context.setStatus()` in a `try/finally` block.
- **`getOrCreateListNoteUuid` (H2):** Reads `APL_SETTING_KEY`, validates the stored UUID via `app.findNote`, and — if it no longer resolves (deleted note *or* a transient `local-` id that changed after sync) — adopts the canonical `Active_Plugin_Info` note (by name + tag) before recreating. This prevents accumulating duplicate list notes. When `findNote` is unavailable it trusts the stored UUID rather than risking duplication.
- **`pruneOldReports` (M6):** After creating a new timestamped report, keeps the newest `REPORT_RETENTION_LIMIT` reports (default 10) and deletes older ones. Best-effort: the list note and the just-created report are never deleted, and pruning failures are logged, never thrown.

### 6. Interactive Embed UI ([lib/embedHtml.js](./lib/embedHtml.js))
- Renders self-contained HTML/CSS with 8 cyclic themes (`4` dark, `4` light) on `html[data-theme]`, `color-scheme`, and themed scrollbars, defaulting to `app.context.lightDarkMode` when no saved `localStorage` preference exists.
- Uses pure DOM construction (`el()`, `createSvgIcon()` with `createElementNS`, `.textContent`, `.replaceChildren()`) with zero `innerHTML` calls and delegated click handling on `#contentArea`.
- **In-place card toggling (L5):** Expand/collapse updates only the affected card's `collapsed` class and `aria-expanded` (via `setCardExpanded`) instead of re-rendering the whole list, preserving scroll position and focus.
- Category strings come from the injected `CATEGORIES` constant (shared with the catalog), and the in-progress "creating reports" banner is neutral (not success-styled) until completion (L4).
- **Sandboxed Scroll Root:** `.app-shell` sits inside `#appScrollRoot.app-scroll-root` (`width: 100%; height: 100%; overflow-y: auto; overflow-x: hidden;`) while `html, body` fix `height: 100%; overflow: hidden;` so scrolling works reliably inside Amplenote's `scrolling="no"` Peek Viewer and Full Screen iframes.

---

## Build & Test

- **Bundle:** `node esbuild.js 18` → [build/active-plugin-info.compiled.js](./build/active-plugin-info.compiled.js)
- **Unit & UI Tests:** `node --experimental-vm-modules node_modules/jest/bin/jest.js "anp-18-active-plugin-info/test" --verbose` (7 suites, 72 passing tests)
- **Lint & Format:** `npx eslint "anp-18-active-plugin-info/**/*.js"` and `npx prettier --check` both pass with 0 errors/warnings (the shared workspace `eslint.config.js` is unmodified; the jsdom test declares its own `DOMParser`/`Event`/`KeyboardEvent` globals via a file-level comment).
