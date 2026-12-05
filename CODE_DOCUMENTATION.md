# Code Documentation — Active Plugin Info (`anp-18-active-plugin-info`)

## Overview

**Active Plugin Info** inspects all installed Amplenote plugins (`group: "plugin"`), extracts their metadata tables and implemented entry points, and presents human-readable walkthroughs in both an interactive Peek Viewer / Full Screen HTML embed and generated Markdown report notes.

---

## Architecture & Module Breakdown

```text
anp-18-active-plugin-info/
├── active-plugin-info.js                 ← Slim entry orchestrator (appOption, noteOption, renderEmbed, onEmbedCall)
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

### 2. Entry Point Catalog ([lib/entryPoints.js](./lib/entryPoints.js))
- Defines `ENTRY_POINT_CATALOG` for all 18 Amplenote hooks with `key`, `label`, `category`, `signature`, `where`, `walkthrough`, and `checkNote`.
- Exports precomputed `ENTRY_POINT_MAP`, `ENTRY_POINT_KEYS`, `ENTRY_POINT_KEY_SET`, and `ENTRY_POINT_ORDER_MAP` for $O(1)$ lookups and consistent ordering.

### 3. Static Plugin Parser ([lib/pluginParser.js](./lib/pluginParser.js))
- **`extractCodeBlocks(markdown)`**: Uses line-anchored fenced-block matching so regexes containing triple backticks inside plugin code do not truncate extraction early.
- **`parsePluginMetadata(markdown)`**: Parses pipe-delimited metadata rows (`name`, `icon`, `description`, `instructions`, `setting`) and unescapes Amplenote markdown bracket escapes (`\[`, `\]`).
- **`findPluginObjectInCode(code)`**:
  - Scans tokens with string, template-literal (`${...}`), comment, and regex-literal awareness.
  - Parses candidate object literals via `parseObjectLiteralProperties` (using `readPropertyKey`) and selects the object matching the most Amplenote entry point keys — handling raw `{ ... }` objects, `export default { ... }`, and `esbuild` IIFE bundles (`(() => { ... var x_default = { ... }; return x_default; })()`).
  - Jumps past each parsed object literal via `endPos`, keeping complexity strictly $O(N)$.
  - Inspects inner objects to extract named sub-commands, `check()` flags, and static `return "..."` label/keyword hints, with a substring fallback for non-standard wrappers.

### 4. Report Builders ([lib/report.js](./lib/report.js))
- **`buildActivePluginsListNote(plugins, now)`**: Formats `Active_Plugin_Info` with numerical bullets (`1.`, `2.`, …), clickable note links, and entry-point summaries.
- **`buildDetailedPluginReport(plugins, now)`**: Generates `Active_Plugin_Info_YYMMDD_HHMMSS` with an entry-point usage summary and per-plugin collapsible sections (`<!-- {"collapsed":true} -->`).
- Guards against `null`/`undefined` plugin arrays and missing `entryPoints` fields.

### 5. Amplenote API Layer ([lib/api.js](./lib/api.js))
- Isolates all `app.*` calls behind `assertApp(app)` and contextual `wrapError()` boundaries.
- **`scanPluginBatch` / `scanAllPlugins`**: Yields to the browser event loop (`setTimeout(..., 0)`) between notes and updates `app.context.setStatus()` in a `try/finally` block.
- **`getOrCreateListNoteUuid`**: Reads `APL_SETTING_KEY` (with legacy escaped-key fallback), verifies the note still exists via `app.findNote`, and recreates + re-saves the setting if the prior list note was deleted.

### 6. Interactive Embed UI ([lib/embedHtml.js](./lib/embedHtml.js))
- Renders self-contained HTML/CSS with 8 cyclic themes (`4` dark, `4` light) on `html[data-theme]`, `color-scheme`, and themed scrollbars, defaulting to `app.context.lightDarkMode` when no saved `localStorage` preference exists.
- Uses pure DOM construction (`el()`, `createSvgIcon()` with `createElementNS`, `.textContent`, `.replaceChildren()`) with zero `innerHTML` calls and delegated click handling on `#contentArea`.

---

## Build & Test

- **Bundle:** `node esbuild.js 18` → [build/active-plugin-info.compiled.js](./build/active-plugin-info.compiled.js)
- **Unit & UI Tests:** `node --experimental-vm-modules node_modules/jest/bin/jest.js "anp-18-active-plugin-info/test" --verbose` (7 suites, 43 passing tests)
- **Lint & Format:** Prettier + ESLint pass with 0 errors/warnings
