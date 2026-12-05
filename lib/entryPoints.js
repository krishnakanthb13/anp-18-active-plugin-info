/**
 * Complete catalog of all 18 Amplenote Plugin API entry points with human-friendly
 * navigation instructions and walkthroughs.
 */

import { ENTRY_POINT_CATEGORIES } from "./constants.js";

export const ENTRY_POINT_CATALOG = [
  {
    key: "appOption",
    label: "App Option (Global Command)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "appOption(app)",
    where: "Quick Open / Jump to Note (Cmd+O / Ctrl+O on desktop/web, Quick Search on mobile)",
    walkthrough:
      "Press Cmd+O (Mac) or Ctrl+O (Windows/Linux) from anywhere in Amplenote, type the plugin name or command label, and select it to run globally without needing a specific note open.",
    checkNote: "Supports check() to hide the command or return a custom display label."
  },
  {
    key: "noteOption",
    label: "Note Option (Note Actions Menu)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "noteOption(app, noteUUID)",
    where: "Three-dot Note Actions menu (⋯) at the top-right of an open note",
    walkthrough:
      "Open any note, click the three-dot (⋯) menu in the top-right corner of the note editor, and choose this plugin's option to run it on the currently open note.",
    checkNote: "Supports check(app, noteUUID) to only appear on matching notes."
  },
  {
    key: "dailyJotOption",
    label: "Daily Jot Option (Jots Suggestion)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "dailyJotOption(app, noteHandle)",
    where: "Suggestion bar below today's Daily Jot in Jots mode",
    walkthrough:
      "Switch to Jots mode (Cmd/Ctrl+J) and scroll to the bottom of today's Daily Jot. Click the plugin's Run button (or custom label) shown below the note.",
    checkNote: "Supports check(app, noteHandle) to customize the button text or hide it."
  },
  {
    key: "taskOption",
    label: "Task Option (Task Command '!')",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "taskOption(app, task)",
    where: "Task commands menu inside any task (type '!')",
    walkthrough:
      "Click inside any task's text in a note and type '!' to open the Task Commands menu, then select the plugin command to act on that specific task.",
    checkNote: "Supports check(app, task) to hide the option for certain tasks."
  },
  {
    key: "eventOption",
    label: "Event Option (Calendar Popup)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "eventOption(app, taskUUID)",
    where: "Calendar event popup menu in Calendar mode",
    walkthrough:
      "Open Calendar mode, click on a scheduled task or scheduled bullet event to open its popup card, and click the plugin option inside that popup.",
    checkNote: "Supports check(app, taskUUID) to show only for eligible events."
  },
  {
    key: "imageOption",
    label: "Image Option (Image Dropdown)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "imageOption(app, image)",
    where: "Drop-down menu on an image inside a note",
    walkthrough:
      "Hover over or click an image embedded in a note, open the image's drop-down menu, and select the plugin action to inspect or update that image.",
    checkNote: "Supports check(app, image) to filter which images show the option."
  },
  {
    key: "linkOption",
    label: "Link Option (Rich Footnote Popup)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "linkOption(app, link)",
    where: "Rich Footnote / link popup when the cursor is inside a link",
    walkthrough:
      "Click or place your text cursor inside a hyperlink in a note to reveal its Rich Footnote popup, then click the plugin's button inside that popup.",
    checkNote: "Supports check(app, link) to show only for matching links."
  },
  {
    key: "linkTarget",
    label: "Link Target (plugin:// Link)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "linkTarget(app, ...args)",
    where: "Clickable plugin://<plugin-UUID> links inside notes",
    walkthrough:
      "Click or tap a plugin://<UUID> link embedded inside a note. Amplenote routes the click (along with any ?query parameters) directly to this handler.",
    checkNote: "Supports check(app, ...args) to disable invalid plugin links."
  },
  {
    key: "insertText",
    label: "Insert Text ({Expression})",
    category: ENTRY_POINT_CATEGORIES.TEXT_INSERTION,
    signature: "insertText(app)",
    where: "Inside a note body or note title when typing '{'",
    walkthrough:
      "While editing a note body or title, type '{' followed by the plugin name or custom keyword, then pick it from the auto-complete popup to insert text at your cursor.",
    checkNote: "check(app) can return a custom {keyword} string instead of the plugin name."
  },
  {
    key: "replaceText",
    label: "Replace Text (Selection Toolbar)",
    category: ENTRY_POINT_CATEGORIES.TEXT_INSERTION,
    signature: "replaceText(app, text)",
    where: "Text selection toolbar after highlighting text in a note",
    walkthrough:
      "Highlight a span of text inside a note to open the floating selection menu, then click the plugin's option to transform or replace the selected text.",
    checkNote: "check(app, text) can return a custom menu label or hide when selection doesn't match."
  },
  {
    key: "renderEmbed",
    label: "Render Embed (Interactive HTML UI)",
    category: ENTRY_POINT_CATEGORIES.EMBEDS,
    signature: "renderEmbed(app, ...args)",
    where: "Peek Viewer sidebar, Full-Screen plugin view, or embedded note block",
    walkthrough:
      "Renders custom interactive HTML/UI inside an isolated frame—typically launched by another action (via app.openSidebarEmbed or app.openEmbed) or embedded inside a note.",
    checkNote: "Supports check(app, ...args) to hide or block rendering."
  },
  {
    key: "onEmbedCall",
    label: "Embed Callback (UI Bridge)",
    category: ENTRY_POINT_CATEGORIES.EMBEDS,
    signature: "onEmbedCall(app, ...args)",
    where: "Internal bridge from buttons/controls inside renderEmbed UI",
    walkthrough:
      "Not triggered directly from an Amplenote menu; runs behind the scenes whenever buttons or scripts inside this plugin's HTML embed call window.callAmplenotePlugin(...).",
    checkNote: "Does not use check()."
  },
  {
    key: "suggestScheduledTasks",
    label: "Suggest Scheduled Tasks (Calendar Suggest)",
    category: ENTRY_POINT_CATEGORIES.TASKS,
    signature: "suggestScheduledTasks(app, { startAt, endAt, schedulableTasks, scheduledTasks, previousSuggestions, taskDomain })",
    where: "Suggest scheduling button/panel in Calendar mode",
    walkthrough:
      "Open Calendar mode and trigger task scheduling suggestions. Only the first installed plugin implementing this hook supplies suggested time slots for unscheduled tasks.",
    checkNote: "check(app, { previousSuggestions }) controls whether the Suggest button stays enabled."
  },
  {
    key: "suggestTaskTargetNotes",
    label: "Suggest Task Target Notes (Task Routing)",
    category: ENTRY_POINT_CATEGORIES.TASKS,
    signature: "suggestTaskTargetNotes(app, task, suggestedNoteHandles)",
    where: "Target note picker when adding or routing a task",
    walkthrough:
      "Runs automatically when choosing a destination note for a task (such as Quick To-Do capture), reordering or prioritizing suggested target notes.",
    checkNote: "Supports check(app, task, suggestedNoteHandles) to skip suggesting."
  },
  {
    key: "onNavigate",
    label: "On Navigate (Location Listener)",
    category: ENTRY_POINT_CATEGORIES.BACKGROUND,
    signature: "onNavigate(app, url)",
    where: "Runs automatically in the background on navigation",
    walkthrough:
      "Has no manual menu button. Fires automatically whenever you switch notes or views (Notes, Jots, Tasks, Calendar) so the plugin can react to the new URL.",
    checkNote: "Does not use check()."
  },
  {
    key: "onNoteCreated",
    label: "On Note Created (Creation Listener)",
    category: ENTRY_POINT_CATEGORIES.BACKGROUND,
    signature: "onNoteCreated(app, noteHandle)",
    where: "Runs automatically in the background when a note is created",
    walkthrough:
      "Has no manual menu button. Fires automatically whenever you create a new note on the current client (e.g., to auto-tag or initialize new notes).",
    checkNote: "Supports check(app, noteHandle) to filter which created notes trigger it."
  },
  {
    key: "onPluginCall",
    label: "On Plugin Call (Inter-Plugin API)",
    category: ENTRY_POINT_CATEGORIES.PLUGIN_COMMUNICATION,
    signature: "onPluginCall(app, sourcePlugin, ...args)",
    where: "Invoked programmatically by another plugin via app.callPlugin()",
    walkthrough:
      "Has no direct UI menu button. Another installed plugin calls this plugin in the background via app.callPlugin() to request data or run a shared service.",
    checkNote: "Supports check(app, sourcePlugin) to authorize which calling plugins are allowed."
  },
  {
    key: "validateSettings",
    label: "Validate Settings (Settings Guard)",
    category: ENTRY_POINT_CATEGORIES.SETTINGS,
    signature: "validateSettings(app, settings)",
    where: "Account Settings → Plugins → this plugin's settings form",
    walkthrough:
      "Open Settings → Plugins, edit this plugin's settings fields, and save. Amplenote automatically runs this hook to check your values and show validation errors if invalid.",
    checkNote: "Does not use check()."
  }
];

export const ENTRY_POINT_MAP = Object.fromEntries(
  ENTRY_POINT_CATALOG.map((entry) => [entry.key, entry])
);

export const ENTRY_POINT_KEYS = ENTRY_POINT_CATALOG.map((entry) => entry.key);
export const ENTRY_POINT_KEY_SET = new Set(ENTRY_POINT_KEYS);
export const ENTRY_POINT_ORDER_MAP = new Map(
  ENTRY_POINT_CATALOG.map((entry, idx) => [entry.key, idx])
);
