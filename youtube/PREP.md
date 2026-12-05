# YouTube Video Preparation (PREP.md)

This document contains packaging metadata and a walkthrough script to assist in producing a video for the **Active Plugin Info** plugin (`v0.0.11`) in Amplenote ([Watch on YouTube](https://youtu.be/BlS7WZVJNrI)).

---

## 1. Packaging Metadata

### Title Options
* **Option A (Clear & Direct):** How to Use the Active Plugin Info Plugin in Amplenote
* **Option B (Benefit-driven):** Never Forget How to Trigger an Amplenote Plugin Again! (Active Plugin Info)

### Thumbnail Plan
- **Background:** Use Amplenote's dark mode color (#1E1E1E) as the solid background color.
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** must be uppercase, using a vibrant Amplenote blue (#007AFF) or bold accent color, aligned to the center.
  - **ACTIVE PLUGIN INFO** should be placed immediately below it in stark white, extra-large, bold typography.
- **Visual/Icon:** Place the official Amplenote logo/icon in the bottom right corner of the thumbnail.

### Description

🔍 COMPLETE GUIDE TO THE ACTIVE PLUGIN INFO PLUGIN FOR AMPLENOTE

A straightforward, fact-based walkthrough of the Active Plugin Info plugin for Amplenote. If you have multiple plugins installed and ever forget whether a tool lives in Quick Open, the note actions menu, a `{` expression, a task `!` command, or runs automatically in the background, this plugin gives you a clear guide to every single active plugin in your account.

In this video, we cover opening the interactive Peek Viewer and Full Screen dashboard, jumping directly from any plugin note, searching and filtering plugins and hooks, switching across 8 built-in themes, and generating persistent numbered inventory and timestamped Markdown audit reports.

🔗 ESSENTIAL LINKS & RESOURCES
* Install Plugin (1-Click): https://www.amplenote.com/plugins/ChSUvMyexTteXALUfHjhobeq
* GitHub Repo: https://github.com/krishnakanthb13/anp-18-active-plugin-info
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

🕒 VIDEO TIMESTAMPS

0:00 - Introduction & Overview
0:40 - Plugin Settings
1:07 - Launching Peek Viewer, Full Screen & Note Actions
1:55 - Background Scanning, Navigation & 8 Built-in Themes
2:46 - Searching, Filtering & Reading Entry Point Walkthroughs
4:15 - Generating List & Timestamped Audit Report Notes
5:37 - Wrap-Up & Resources

📋 FEATURE BREAKDOWN

QUICK OPEN & NOTE ACTIONS LAUNCHERS
* Inspect Plugins (Peek Viewer): Opens the interactive plugin inspector in Amplenote's right sidebar (automatically falls back to Full Screen if the sidebar isn't available).
* Inspect Plugins (Full Screen): Launches the expanded full-screen view while keeping quick sidebar navigation back to the plugin.
* Inspect Plugin Entry Points: Appears inside the Note Actions (`⋯`) menu when viewing any plugin note and jumps straight to that plugin.
* Create Active Plugin Info Reports: Scans all active plugins, updates your persistent list note, creates a new timestamped detailed report note, and opens it automatically.

INTERACTIVE VIEWER & CUSTOMIZATION
* Cooperative Background Scanning: Opens immediately with a live progress bar while scanning your plugins in the background, prioritizing whichever plugin you select.
* 8 Cyclic Themes: Cycle through 4 dark themes (Midnight Slate, Obsidian Carbon, Nordic Dusk, Forest Terminal) and 4 light themes (Crisp Paper, Warm Solarized, Soft Indigo, Mint Studio), saved automatically in your browser.
* Search & Filter: Toggle the search bar on demand to filter plugins by name, description, Amplenote entry point key, or custom command label, and press `Escape` to clear and close.
* Quick Navigation: Jump directly to any selected plugin note with the Open Note button, or switch from Peek Viewer to Full Screen in one click.

ENTRY POINT WALKTHROUGHS (ALL 18 AMPLENOTE HOOKS)
* Visual Summary Card: Displays the plugin title, total entry point count, interactive vs. background/UI breakdown pills, description, and configured setting keys.
* Expandable Cards: Expand or collapse individual entry point cards—or use Collapse All / Expand All—to view Where to Find It, Step-by-Step Walkthrough, exact menu commands or `{keywords}`, conditional check indicators, and technical signatures.

REPORT NOTES & RETENTION
* Persistent Inventory (`Active_Plugin_Info`): Maintains an automatically numbered (`1.`, `2.`, …) clickable list of all installed plugins and their entry points.
* Timestamped Detailed Reports (`Active_Plugin_Info_YYMMDD_HHMMSS`): Generates collapsible detailed reports in UTC naming under tag `-reports/-active-plugin-info`, keeping the 10 most recent reports automatically.

SETTINGS
* `Active Plugins List Note UUID [Do not Edit!]`: Automatically remembers your persistent `Active_Plugin_Info` list note so updates stay cleanly synced to one note.

#Amplenote #PKM #ProductivityTools #Plugins #NoteTaking #WorkflowAutomation #KnowledgeManagement

---

## 2. Gemini 3.8 Flash TTS Director Prompt

Use this complete prompt block directly in **Google AI Studio** (Speech / Audio generation workspace) or via the **Gemini API** using `gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts`:

```text
AUDIO PROFILE:
Voice: Professional, friendly software developer and educator; warm, articulate, and approachable.
Accent: Clear, neutral American accent.
Pacing: Steady, calm, conversational instructional tempo with natural breathing room.

SCENE:
Setting: Quiet recording studio booth, close-mic screencast narration with clean room tone and zero echo.

DIRECTOR'S NOTES:
Keep delivery conversational, clear, and strictly factual with zero hype.
Respect <long pause> tags accurately between topic shifts.
Spell technical acronyms cleanly as letters when written hyphenated (U-U-I-D, U-T-C, U-I).
Do not read markdown symbols or speaker cue labels inside square brackets aloud.

TRANSCRIPT:
[warmly] Hello everyone! Welcome back. Today we're doing a complete walkthrough of the Active Plugin Info plugin for Amplenote. Once you install several plugins from the Amplenote Plugin Marketplace, it gets surprisingly easy to forget how to trigger each one. Does a plugin live in Quick Open, the three-dots note menu, a curly-brace command, or does it run quietly in the background? Active Plugin Info answers that question for every active plugin in your account, locally inside Amplenote, without ever sending data externally or running other plugins' code. Let's jump right in!

<long pause>

First, let's check the plugin settings. Inside your Active Plugin Info plugin note, you'll see a single setting labeled Active Plugins List Note U-U-I-D, with a note saying Do not Edit! You don't need to fill this in yourself. Whenever you generate reports, the plugin automatically creates or finds your master Active Plugin Info list note and saves its U-U-I-D here so future updates go to the exact same note.

<long pause>

Now let's look at how to launch the inspector. You can open it in two ways from Quick Open using Control-O on Windows or Command-O on Mac. First is Inspect Plugins, Peek Viewer, which opens the dashboard right in your right-hand Peek Viewer sidebar—and automatically switches to full screen on mobile or smaller screens if the sidebar isn't available. Second is Inspect Plugins, Full Screen, which opens the full-width workspace directly.

<long pause>

Even better, if you're already reading a specific plugin note, open the three-dots Note Actions menu in the top right corner and choose Inspect Plugin Entry Points. That command only appears when you're viewing an actual plugin note, and clicking it jumps straight to that plugin's breakdown in the Peek Viewer.

<long pause>

Once the viewer opens, you'll notice it loads immediately without freezing Amplenote. While your plugins are inspected in the background, a progress panel appears at the top with a progress bar, and whichever plugin you select gets scanned first. If you install a new plugin or edit one later, click Refresh All in the toolbar to re-fetch and rescan everything. In Peek Viewer mode, there's also a Full Screen button in the toolbar to expand the panel at any time.

<long pause>

Right next to it is the Theme button. Clicking it cycles cleanly through eight built-in themes—four dark themes named Midnight Slate, Obsidian Carbon, Nordic Dusk, and Forest Terminal, plus four light themes named Crisp Paper, Warm Solarized, Soft Indigo, and Mint Studio—and saves your favorite theme locally for next time.

<long pause>

Now let's explore inspecting an individual plugin. [clear enunciate] Use the Installed Plugins dropdown to switch between plugins—each entry shows how many Amplenote entry points were found—or click Open Note right beside it to jump directly to that plugin's note. Want to locate a plugin by capability instead? Click the magnifying glass button to open the search bar, and type a plugin name, description keyword, entry point name, or even a specific command label. Press the clear button or hit Escape to clear and close the search bar.

<long pause>

Below the selector, the summary card gives you a quick snapshot: the plugin's title, green or muted pills showing total entry points alongside interactive versus background or U-I counts, the plugin description, and any settings it defines. Beneath that, every detected Amplenote entry point—covering all eighteen official hooks—appears as a collapsible card. You can open cards one by one or use the Collapse All and Expand All icon buttons. Inside any card, you'll see Where to Find It, a Step-by-Step Walkthrough, exact command names or curly-brace keywords found in the plugin's code with a conditional badge if it uses dynamic visibility rules, and the function signature at the bottom. If a plugin note is just a helper library with no standard entry points, the viewer lets you know clearly instead of showing empty noise.

<long pause>

Finally, let's look at generating permanent Markdown reports. You can trigger this either by clicking Create Reports in the viewer toolbar, or by running Create Active Plugin Info Reports directly from Quick Open. When you run it, the plugin scans all installed plugins and updates two notes tagged under reports slash active plugin info. First is a persistent master list note named Active Plugin Info, containing a clean numbered list with clickable links to every installed plugin and its entry point summary. Second is a brand-new timestamped detailed report named Active Plugin Info followed by the U-T-C date and time. Inside that report, you'll find a usage summary across entry point types plus collapsible sections for every plugin's description, instructions, settings, walkthroughs, and commands. To keep your workspace tidy, the plugin automatically keeps the ten most recent timestamped reports and removes older ones. When triggered from the viewer, a banner appears with an Open Note button to jump straight to the new report; when triggered from Quick Open, it navigates you there automatically. And if anything goes wrong—such as a missing permission or invalid note—clear alert dialogs or in-viewer status banners explain exactly what happened.

<long pause>

[warmly] To recap, Active Plugin Info gives you instant Peek Viewer and Full Screen walkthroughs, eight themes, live search, note-menu deep links, and automated list plus ten-report history tracking—all locally inside Amplenote. You can grab it from the Amplenote Plugin Marketplace or explore the repository, changelog, and documentation using the links in the description below. Thanks for watching, and I'll see you in the next one!
```

---

## 3. Walkthrough Script (Fact-Based & User-Focused)

### 1. Introduction & Overview
* **Opening Hook:** Once you install more than a handful of Amplenote plugins, it is easy to lose track of where each plugin appears—whether it lives inside Quick Open (`Ctrl+O` / `Cmd+O`), a note's `⋯` menu, a `{keyword}` trigger, a task command, or an automatic background hook.
* **What Active Plugin Info Does:** Scans every active plugin note in your account locally inside Amplenote (without external network calls or executing third-party plugin code) and gives you both an interactive walkthrough dashboard and permanent Markdown report notes covering all 18 Amplenote entry points.
* **Availability:** Installable from the Amplenote Plugin Marketplace.

### 2. Settings & Configuration Overview
* **`Active Plugins List Note UUID [Do not Edit!]`**
  * **Purpose:** Automatically populated and maintained by the plugin to point to your canonical `Active_Plugin_Info` master list note.
  * **User Guidance:** Leave this field blank/untouched—the plugin updates it for you whenever reports are generated.
* **Section TL;DR:** Zero manual configuration required; the single setting automatically links your master list note.

### 3. Launching the Inspector (`Quick Open` & `Note Actions`)
* **`Inspect Plugins (Peek Viewer)`** *(Quick Open)*
  * Opens the interactive dashboard in Amplenote's Peek Viewer sidebar and remembers your last selected plugin during your session.
  * Automatically opens Full Screen if the sidebar isn't supported on your device.
* **`Inspect Plugins (Full Screen)`** *(Quick Open)*
  * Launches the expanded Full Screen dashboard while keeping one-click sidebar return access.
* **`Inspect Plugin Entry Points`** *(`⋯` Note Actions menu)*
  * Smart visibility: only appears when viewing an installed plugin note.
  * Jumps straight into the Peek Viewer with that exact plugin pre-selected.
* **Section TL;DR:** Launch globally from Quick Open (`Peek Viewer` or `Full Screen`), or inspect a single plugin directly from its `⋯` Note Actions menu.

### 4. Background Scanning, Toolbar Controls & 8 Themes
* **Non-Blocking Background Loading:** The viewer opens immediately, shows a live progress panel (`Scanning plugins in the background (X / Y)...`), keeps Amplenote responsive, and prioritizes the currently selected plugin first.
* **Refresh All:** Re-fetches the plugin note list and rescans all installed plugins, displaying an updated timestamp badge and confirmation banner.
* **Full Screen Toggle:** Visible in Peek Viewer mode to expand into Full Screen while preserving your selected plugin.
* **8 Cyclic Themes (Persisted Locally):** Click the **Theme** button to cycle through:
  * **4 Dark Themes:** Midnight Slate, Obsidian Carbon, Nordic Dusk, Forest Terminal.
  * **4 Light Themes:** Crisp Paper, Warm Solarized, Soft Indigo, Mint Studio.
  * Automatically starts in a light or dark theme matching your Amplenote preference on first open.
* **Section TL;DR:** No UI freeze on launch, live background progress with `Refresh All`, one-click `Full Screen` expansion, and 8 saved light/dark themes.

### 5. Searching, Selecting & Reading Entry Point Walkthroughs
* **Installed Plugins Dropdown & Open Note:** Select any plugin (labeled with its detected entry point count) and click **Open Note** to open that plugin's source note directly.
* **On-Demand Search / Filter:** Click the search icon button to filter by plugin name, description, entry point hook key, or detected command label; press `Escape` or click Clear (`×`) to reset.
* **Plugin Summary Card:** Shows the plugin title, total entry point count, `interactive` vs. `background/UI` badges, description, and configured plugin settings.
* **Collapsible Entry Point Cards:** Use individual cards or **Collapse All / Expand All** to view:
  * **Where to Find It** & **Step-by-Step Walkthrough** in plain English.
  * **Commands / Labels Found in Code** or **How It Appears** (lists exact menu item names, `{keywords}`, and `conditional check()` badges).
  * **Technical Signature & Check Note** in the card footer.
  * Helpful empty-state message if a plugin note is a helper library without standard entry points.
* **Section TL;DR:** Filter across plugins or commands, jump to source notes, and read plain-English walkthrough cards for every detected hook and sub-command.

### 6. Generating Persistent & Timestamped Markdown Reports
* **How to Trigger:**
  * Click **Create Reports** inside the interactive viewer (shows a status banner with an **Open Note** shortcut button when done), OR
  * Run **`Create Active Plugin Info Reports`** from Quick Open (navigates you straight to the new report note upon completion).
* **Two Notes Updated/Created (Tagged `-reports/-active-plugin-info`):**
  1. **`Active_Plugin_Info`:** Persistent master inventory with numbered entries (`1.`, `2.`, …), clickable links to every plugin note, and entry-point summaries.
  2. **`Active_Plugin_Info_YYMMDD_HHMMSS`:** Timestamped UTC report featuring an entry-point usage summary and collapsible sections for each plugin's description, instructions, settings, walkthroughs, and commands.
* **Automatic Retention:** Keeps the 10 most recent timestamped reports automatically so older snapshots don't clutter your workspace.
* **Friendly Error Feedback:** Clear pop-up alerts or in-viewer status messages appear if an unexpected error occurs.
* **Section TL;DR:** One click updates your permanent `Active_Plugin_Info` master list and generates a collapsible timestamped audit report with automatic 10-report retention.

### 7. Conclusion & Wrap-Up
* **Summary:** Active Plugin Info eliminates guesswork across every installed plugin with interactive Peek Viewer / Full Screen guides and automated Markdown reports.
* **Call to Action:** Check the Amplenote Plugin Marketplace, explore the GitHub repository and docs linked in the description, and leave questions or feedback on GitHub.
