# Active Plugin Info (`anp-18-active-plugin-info`)

An Amplenote plugin that inspects every installed, active plugin in your account and gives you a human-friendly walkthrough of **where each entry point lives and how to call it** — in an interactive Peek Viewer / Full Screen UI or as structured Markdown report notes.

> 🚀 **1-Click Install**: [Install Active Plugin Info from the Official Amplenote Plugin Directory](https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq)
>
> 📺 **Video Walkthrough**: [Watch the Complete Walkthrough on YouTube](https://youtu.be/BlS7WZVJNrI)

---

## Quick Start

### Option 1: 1-Click Install (Recommended)
1. Visit the [Active Plugin Info Plugin Page](https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq) in Amplenote's official plugin directory and click **Install**.
2. Open **Account Settings → Plugins** in Amplenote to verify the plugin is enabled.

### Option 2: Manual Installation
1. Create a new note in Amplenote (tagged or grouped as a plugin) and add the plugin metadata table:
   | Key | Value |
   | --- | --- |
   | name | Active Plugin Info |
   | icon | extension |
   | description | Inspect installed plugins and walk through every Amplenote entry point |
   | setting | Active Plugins List Note UUID [Do not Edit!] |
2. Paste the compiled bundle from [build/active-plugin-info.compiled.js](./build/active-plugin-info.compiled.js) into the first code block of that note.
3. Open **Account Settings → Plugins** in Amplenote and ensure the plugin is enabled.

### Using the Plugin
- Launch from **Quick Open (`Ctrl+O` / `Cmd+O`)**:
  - `Inspect Plugins (Peek Viewer)` (`appOption`) — Opens the interactive viewer in Amplenote's Peek Viewer sidebar.
  - `Inspect Plugins (Full Screen)` (`appOption`) — Opens the interactive viewer in Full Screen mode.
  - `Create Active Plugin Info Reports` (`appOption`) — Updates the `Active_Plugin_Info` list note and generates a new timestamped `Active_Plugin_Info_YYMMDD_HHMMSS` report note.
- Or open any **Plugin note** and click the **`⋯` Note Actions** menu → `Inspect Plugin Entry Points` (`noteOption`) to jump directly to that plugin in the viewer.

---

## Features

- **All 18 Amplenote Entry Points Covered**:
  - **User-Invoked Menus:** `appOption`, `noteOption`, `dailyJotOption`, `taskOption`, `eventOption`, `imageOption`, `linkOption`, `linkTarget`
  - **Text Insertion & Editing:** `insertText`, `replaceText`
  - **Embeds & Interactive UI:** `renderEmbed`, `onEmbedCall`
  - **Tasks & Scheduling:** `suggestScheduledTasks`, `suggestTaskTargetNotes`
  - **Lifecycle, Inter-Plugin & Settings:** `onNavigate`, `onNoteCreated`, `onPluginCall`, `validateSettings`
- **Human-Friendly Walkthroughs & Sub-Command Extraction**:
  - Explains **where to find** each hook (e.g., `Cmd/Ctrl+O`, `⋯` note menu, `!` in a task, `{` expression, Rich Footnote popup) and **how to trigger it step by step**.
  - Statically parses plugin code to list named menu commands, `{keyword}` triggers, and conditional `check()` flags.
- **Non-Blocking Background Scanning**:
  - Opens immediately with a progress banner and scans installed plugins in cooperative batches, prioritizing whichever plugin you select in the dropdown.
  - Includes a **Refresh All** button to sync note metadata (`refreshNotesList`) and re-scan every plugin.
- **Compact, Themeable Peek Viewer & Full Screen UI**:
  - Entry-point cards start **collapsed** with **Collapse All** / **Expand All** controls.
  - **Cyclic 8-Theme Switcher** (4 dark themes + 4 light themes) persisted in `localStorage`, with theme-aligned scrollbars.
  - **On-Demand Search** bar (toggles via search button, clears/closes with `Escape`) and one-click **Open Note** navigation.
- **Dual Report Notes**:
  - `Active_Plugin_Info`: Persistent numbered list (`1.`, `2.`, …) linking to every installed plugin with entry-point counts.
  - `Active_Plugin_Info_YYMMDD_HHMMSS`: Timestamped collapsible report with an entry-point usage summary, plugin descriptions, instructions, settings, walkthroughs, and detected commands. Filenames use a single UTC clock, and only the most recent 10 reports are retained (older ones are pruned automatically).

---

## Configuration

| Key | Purpose | Example / Default |
| --- | --- | --- |
| `Active Plugins List Note UUID [Do not Edit!]` | Automatically populated with the UUID of the persistent `Active_Plugin_Info` list note (tagged `-reports/-active-plugin-info`). If that note is ever deleted — or if a previously stored unsynced (`local-`) UUID changes after sync — the plugin re-resolves and adopts the canonical list note (or creates a replacement) and updates this setting, avoiding duplicate list notes. | Managed automatically (e.g., `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`) |

---

## Technical Details

- **Entry Point**: [active-plugin-info.js](./active-plugin-info.js) registers `appOption`, `noteOption`, `renderEmbed`, and `onEmbedCall` hooks.
- **Modular `lib/` Architecture**:
  - [lib/constants.js](./lib/constants.js) — Shared tags, report limits, setting keys, and UI labels.
  - [lib/entryPoints.js](./lib/entryPoints.js) — Catalog of official Amplenote plugin entry points.
  - [lib/pluginParser.js](./lib/pluginParser.js) — Non-evaluating code-block scanner for plugin metadata and hooks.
  - [lib/report.js](./lib/report.js) — Markdown builders for the `Active_Plugin_Info` inventory note and timestamped reports.
  - [lib/api.js](./lib/api.js) — Amplenote App API wrapper, batch scanner, and canonical report-note persistence.
  - [lib/embedHtml.js](./lib/embedHtml.js) — Self-contained HTML/CSS/JS viewer template with safe DOM construction.
- **Bundling Process**: Compiled from ES modules into a single Amplenote-compatible IIFE at [build/active-plugin-info.compiled.js](./build/active-plugin-info.compiled.js) using `esbuild` via `node esbuild.js 18` from the repository root.

---

## Documentation & Verification

- [Code Documentation](./CODE_DOCUMENTATION.md) — Module breakdown, static parser, and background scanning architecture
- [Design Philosophy](./DESIGN_PHILOSOPHY.md) — Rationale behind static inspection, non-blocking UX, and privacy
- [Security Audit](./SECURITY.md) — Security findings and zero-`innerHTML` verification
- [Test Report](./test/active-plugin-info.test.md) — Jest suite summary (7 suites, 72 tests passing)
- [Release Notes](./RELEASE_NOTES.md) — Version history and changelog
- [YouTube Video Prep](./youtube/PREP.md) — Walkthrough script and packaging metadata

---

## Contributing & License

Contributions, bug reports, and pull requests are welcome. Released under the **GNU General Public License v3.0 (GPL-3.0)** — see [LICENSE](./LICENSE) for full terms (`Copyright (C) 2026 Krishna Kanth B`).
