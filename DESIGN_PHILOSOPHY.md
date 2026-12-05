# Design Philosophy — Active Plugin Info (`anp-18-active-plugin-info`)

## Core Ideology

### 1. Answer the Human Question: "Where Do I Actually Call This?"
Amplenote plugins can register 18 distinct hook types—from global Quick Open commands (`appOption`) and note menus (`noteOption`) to `{expression}` auto-complete (`insertText`), task `!` commands (`taskOption`), calendar popups (`eventOption`), and silent background listeners (`onNoteCreated`, `onNavigate`). Remembering which installed plugin lives behind which UI surface is hard for everyday users.

**Active Plugin Info** bridges the gap between raw JavaScript hook names and practical Amplenote usage:
- Every detected hook is paired with a plain-English **Where to Find It** location and **Step-by-Step Walkthrough**.
- Whenever a plugin defines named sub-commands or custom `{keywords}`, the inspector surfaces those exact labels so the user knows the exact text to look for or type.

### 2. Static Inspection Over Dynamic Execution
Inspecting other plugins means reading arbitrary JavaScript stored across user notes. Executing third-party note code via `eval()` or `new Function()` would create an unnecessary code-injection risk and break under CSP sandboxes.

Instead, [lib/pluginParser.js](./lib/pluginParser.js) treats every plugin code block as untrusted text and analyzes it with a deterministic, $O(N)$ character-level lexical scanner. It understands comments, strings, regex literals, and nested template literals without ever running a single line of the inspected plugin.

### 3. Non-Blocking Responsiveness First
Accounts with dozens of installed plugins—especially compiled bundles containing embedded HTML—can easily stall Amplenote's UI thread if read and parsed synchronously inside `renderEmbed`.

To keep the workspace responsive:
- The viewer renders immediately with a clear loading banner and progress bar rather than blocking `renderEmbed`.
- Scanning runs in small cooperative batches (`beginScan` → `scanBatch` → `finishScan`), yielding to the event loop between notes and prioritizing whichever plugin the user selects in the dropdown.

### 4. Ergonomic Peek Viewer Design
Because Amplenote's Peek Viewer sidebar is narrow, vertical space and visual clarity matter:
- Entry-point cards start **collapsed** to show an instant overview, with one-click **Collapse All** / **Expand All** icons.
- The search/filter bar opens **on demand** and collapses out of the way when not needed, while narrow viewports switch action buttons to crisp icons aligned with the dropdown.
- **8 cyclic themes** (4 dark, 4 light) and theme-matched scrollbars adapt cleanly to user preference and host light/dark mode.

### 5. Local-First Privacy & Zero-`innerHTML` Safety
All inspection, parsing, and report generation happen locally within Amplenote's sandbox with zero external network calls, zero telemetry, and zero third-party runtime packages. The viewer builds its entire DOM via `createElement`, `textContent`, and `replaceChildren()` without `innerHTML`, keeping user notes safe from markup injection.
