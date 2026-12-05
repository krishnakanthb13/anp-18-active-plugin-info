# Release Notes: Active Plugin Info

## v0.0.11 (2026-12-05)

**Initial Open-Source Release & Documentation Milestone**

Active Plugin Info is ready for public release! It inspects every installed plugin in your Amplenote workspace locally—without `eval()`, `Function()`, or external requests—and explains **where each Amplenote entry point lives and how to trigger it** inside an interactive Peek Viewer / Full Screen dashboard and structured Markdown reports.

### 🚀 New Features
- **Interactive Peek Viewer & Full Screen Dashboard**: Inspect every active plugin via Quick Open (`Inspect Plugins (Peek Viewer)`, `Inspect Plugins (Full Screen)`) or jump directly from any plugin note's `⋯` Note Actions menu (`Inspect Plugin Entry Points`).
- **Complete 18-Hook Amplenote Catalog**: Covers all 18 official entry points (`appOption`, `noteOption`, `dailyJotOption`, `taskOption`, `eventOption`, `imageOption`, `linkOption`, `linkTarget`, `insertText`, `replaceText`, `renderEmbed`, `onEmbedCall`, `suggestScheduledTasks`, `suggestTaskTargetNotes`, `onNavigate`, `onNoteCreated`, `onPluginCall`, `validateSettings`) with plain-English "Where to Find It" hints and step-by-step walkthroughs.
- **Static Lexical Code & Metadata Scanner**: Parses plugin Markdown metadata tables and extracts entry points, nested sub-commands, custom `{keywords}`, and conditional `check()` guards safely from raw objects, `export default`, and `esbuild` IIFE bundles.
- **Dual Markdown Report Generation**: Updates the persistent numbered `Active_Plugin_Info` list note and creates timestamped collapsible `Active_Plugin_Info_YYMMDD_HHMMSS` audit reports tagged `-reports/-active-plugin-info`.
- **8 Cyclic Light/Dark Themes & On-Demand Search**: Built-in theme switcher (Midnight Slate, Obsidian Carbon, Nordic Dusk, Forest Terminal, Crisp Paper, Warm Solarized, Soft Indigo, Mint Studio) persisted in `localStorage`, plus live search across plugin names, descriptions, hooks, and command labels.

### ⚡ Improvements
- **Cooperative Non-Blocking Background Scanning**: Opens the UI immediately with a progress bar and yields between notes while prioritizing whichever plugin the user selects.
- **In-Place Card Expand/Collapse**: Preserves scroll position and focus when toggling individual entry-point cards or using Collapse All / Expand All.
- **Automated Report Retention**: Retains the 10 most recent timestamped reports and prunes older snapshots cleanly (never deleting the persistent list note or newest report).

### 🐛 Bug Fixes
- **Canonical List Note Recovery**: Re-resolves and adopts the existing `Active_Plugin_Info` list note by name and tag if a stored UUID is deleted or changes after remote sync (`local-` prefix).
- **Unified UTC Report Naming**: Formats both date and time portions of `Active_Plugin_Info_YYMMDD_HHMMSS` from a single UTC clock so reports stay strictly chronological.
- **Status Indicator & Empty-Cache Hygiene**: Resets `app.context.setStatus()` inside `try/finally` blocks on failure, avoids counting hooks inside comments/strings/regexes, and expires empty scan caches after 60 seconds.
- **Zero-`innerHTML` DOM Rendering & Markdown Escaping**: Escapes untrusted plugin labels/descriptions in generated Markdown and constructs all embed DOM nodes via `createElement` and `textContent`.
- **Sandboxed Iframe Scrolling**: Wrapped `.app-shell` in a dedicated scrollable `#appScrollRoot` container (`height: 100%; overflow-y: auto;`) so scrolling works smoothly inside Amplenote's Peek Viewer and Full Screen frames.

### 📚 Documentation
- **Complete Project Docs**: Finalized [README.md](./README.md) (with 1-click install, manual activation, settings, technical details, and license), [CODE_DOCUMENTATION.md](./CODE_DOCUMENTATION.md), [DESIGN_PHILOSOPHY.md](./DESIGN_PHILOSOPHY.md), [SECURITY.md](./SECURITY.md), and JSDoc headers across [active-plugin-info.js](./active-plugin-info.js) and `lib/`.
- **Video Walkthrough & Official Listing**: Published the full YouTube guide at [https://youtu.be/BlS7WZVJNrI](https://youtu.be/BlS7WZVJNrI) (backed by [youtube/PREP.md](./youtube/PREP.md)) and added the official 1-click Amplenote plugin directory link ([https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq](https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq)).

### 🏗️ Infrastructure & Maintenance
- **Production IIFE Bundle & Licensing**: Built zero-dependency bundle at [build/active-plugin-info.compiled.js](./build/active-plugin-info.compiled.js) (`node esbuild.js 18`), added GPL v3 [LICENSE](./LICENSE), and generated [SOCIAL_MEDIA.md](./SOCIAL_MEDIA.md).
- **Automated Test Suite**: 7 Jest suites / 72 tests passing covering constants, entry-point catalog, static parser edge cases, report generation, mocked Amplenote API recovery, `jsdom` embed interactions, scroll container behavior, and plugin lifecycle.
