# Active Plugin Info (`anp-18-active-plugin-info`)

An Amplenote plugin that inspects every installed, active plugin in your account and gives you a human-friendly walkthrough of **where each entry point lives and how to call it** — in an interactive Peek Viewer / Full Screen UI or as structured Markdown report notes.

---

## Quick Start

1. Create a new note in Amplenote (tagged or grouped as a plugin) and add the plugin metadata table:
   | Key | Value |
   | --- | --- |
   | name | Active Plugin Info |
   | icon | extension |
   | description | Inspect installed plugins and walk through every Amplenote entry point |
   | setting | Active Plugins List Note UUID [Do not Edit!] |
2. Paste the compiled bundle from [build/active-plugin-info.compiled.js](./build/active-plugin-info.compiled.js) into the first code block of that note.
3. Launch from **Quick Open (`Ctrl+O` / `Cmd+O`)**:
   - `Inspect Plugins (Peek Viewer)` — Opens the interactive viewer in Amplenote's Peek Viewer sidebar.
   - `Inspect Plugins (Full Screen)` — Opens the interactive viewer in Full Screen mode.
   - `Create Active Plugin Info Reports` — Updates the `Active_Plugin_Info` list note and generates a new timestamped `Active_Plugin_Info_YYMMDD_HHMMSS` report note.
4. Or open any **Plugin note** and click the **`⋯` Note Actions** menu → `Inspect Plugin Entry Points` to jump directly to that plugin in the viewer.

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

| Setting Name | Purpose |
| --- | --- |
| `Active Plugins List Note UUID [Do not Edit!]` | Automatically populated with the UUID of the persistent `Active_Plugin_Info` list note (tagged `-reports/-active-plugin-info`). If that note is ever deleted — or if a previously stored unsynced (`local-`) UUID changes after sync — the plugin re-resolves and adopts the canonical list note (or creates a replacement) and updates this setting, avoiding duplicate list notes. |

---

## Documentation & Verification

- [Code Documentation](./CODE_DOCUMENTATION.md) — Module breakdown, static parser, and background scanning architecture
- [Design Philosophy](./DESIGN_PHILOSOPHY.md) — Rationale behind static inspection, non-blocking UX, and privacy
- [Security Audit](./SECURITY.md) — Security findings and zero-`innerHTML` verification
- [Test Report](./test/active-plugin-info.test.md) — Jest suite summary (7 suites, 71 tests passing)
