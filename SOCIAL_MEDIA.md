# Social Media Release Drafts

## Title
Released: Active Plugin Info v0.0.11

## LinkedIn
Just released Active Plugin Info v0.0.11 for Amplenote! 🚀

If you install more than a few Amplenote plugins, it is surprisingly easy to forget how to trigger each one. Does it live in Quick Open (Ctrl+O / Cmd+O), a note's three-dots menu, a {expression} autocomplete, a task command, or an automatic background hook?

Active Plugin Info solves that right inside Amplenote:
- Interactive Peek Viewer & Full Screen Inspector: Browse all installed plugins with cooperative non-blocking background scanning so Amplenote stays snappy.
- All 18 Official Entry Points Explained: Every detected hook shows plain-English "Where to Find It" guidance, step-by-step usage, and exact sub-command labels or {keywords} extracted from your plugin code.
- Safe by Design: Uses a fast linear-time static lexical scanner and safe DOM rendering—zero eval(), zero innerHTML, and zero external network calls.
- Dual Markdown Reports: Updates a persistent numbered Active_Plugin_Info master list note and creates collapsible timestamped reports (automatically retaining the 10 newest).
- Polished UI: 8 built-in dark and light themes, live filter search, Note Actions (Inspect Plugin Entry Points) deep-link, and 72 passing unit and UI tests.

Install with 1 click from Amplenote:
https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq

Watch the video walkthrough:
https://youtu.be/BlS7WZVJNrI

Explore the open-source repository (GPL v3) on GitHub:
https://github.com/krishnakanthb13/anp-18-active-plugin-info

#OpenSource #Amplenote #JavaScript #PKM #ProductivityTools #Dev #Update

---

## Twitter/X
Active Plugin Info v0.0.11 for @amplenote is out! 🔍 Inspect all 18 entry points in a themed Peek Viewer & export Markdown reports offline.

Install: https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq
Video: https://youtu.be/BlS7WZVJNrI

---

## Bluesky
Active Plugin Info v0.0.11 for Amplenote! 🔍 Inspect installed plugins, entry points & commands offline.

Install: https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq
Video: https://youtu.be/BlS7WZVJNrI
Code: https://github.com/krishnakanthb13/anp-18-active-plugin-info

---

## Mastodon
Just launched Active Plugin Info v0.0.11 for Amplenote (GPL v3)! 🚀 Inspect every installed plugin's 18 entry points, command labels & {keywords} offline with zero eval() and zero innerHTML.

Install: https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq
Video: https://youtu.be/BlS7WZVJNrI
Repo: https://github.com/krishnakanthb13/anp-18-active-plugin-info

#Amplenote #OpenSource #PKM #JavaScript #NoteTaking

---

## Reddit
**Suggested Subreddits:** `r/Amplenote`, `r/PKM`, `r/NoteTaking`, `r/Productivity`, `r/javascript`, `r/SideProject`
**Post Title:** [Release] Active Plugin Info v0.0.11 — Inspect every installed Amplenote plugin's entry points, commands & walkthroughs without eval()

Hey everyone!

I just open-sourced **Active Plugin Info v0.0.11** for Amplenote, and wanted to share both what it does and a fun technical problem it solved.

### The Problem
Amplenote plugins can register **18 different entry points**—global Quick Open commands (`appOption`), note menus (`noteOption`), `{expression}` autocomplete (`insertText`), task `!` menus (`taskOption`), calendar hooks (`eventOption`), embeds (`renderEmbed`), and silent background listeners (`onNoteCreated`, `onNavigate`). Once you have 15–20 plugins installed, remembering the exact menu or `{keyword}` to trigger each one gets frustrating fast.

### What Active Plugin Info Does
- **Interactive Peek Viewer & Full Screen UI**: Launch via Quick Open (`Inspect Plugins (Peek Viewer)` / `Inspect Plugins (Full Screen)`) or jump straight from any plugin note's `⋯` menu (`Inspect Plugin Entry Points`).
- **Plain-English Walkthroughs**: Detects all 18 Amplenote hooks, extracts sub-commands and `{keywords}`, flags conditional `check()` hooks, and explains exactly where to click or what to type.
- **8 Built-in Light/Dark Themes + Live Search**: Switch themes cleanly and filter across plugin names, descriptions, hooks, or sub-command labels.
- **Automated Markdown Reports**: Keeps a persistent numbered `Active_Plugin_Info` inventory note updated and generates collapsible `Active_Plugin_Info_YYMMDD_HHMMSS` audit notes (retaining the 10 newest UTC reports automatically).

### Interesting Technical Bits
1. **Static Inspection Instead of `eval()`**: Evaluating other users' or third-party plugin code blocks dynamically is unsafe and brittle under CSP sandboxes. Instead, the plugin runs an `O(N)` character-level lexical scanner that tracks strings, nested template literals, comments, and regex literals so it extracts object properties from raw code, `export default`, and `esbuild` IIFE bundles without executing a single line.
2. **Non-Blocking Cooperative Scanning**: Accounts with large compiled bundles can stall the UI if parsed synchronously inside `renderEmbed`. The embed opens immediately with a progress bar and scans in small cooperative batches, prioritizing whichever plugin you select in the dropdown.
3. **Zero-`innerHTML` DOM UI**: Everything in the dashboard is constructed with `document.createElement`, `textContent`, and SVG `createElementNS`, paired with 72 unit and `jsdom` UI tests.

Feedback, bug reports, and contributions are very welcome!

- **1-Click Install (Amplenote Plugin Directory):** https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq
- **Video Walkthrough (YouTube):** https://youtu.be/BlS7WZVJNrI
- **GitHub (GPL v3):** https://github.com/krishnakanthb13/anp-18-active-plugin-info
