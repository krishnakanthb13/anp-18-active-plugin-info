export const PLUGIN_GROUP = "plugin";

export const REPORT_HEADER = "## Active Plugins and Their Entry Points";
export const REPORT_FOOTER = "---";
export const REPORT_FILENAME_PREFIX = "Active_Plugin_Info";

export const APL_NOTE_NAME = "Active_Plugin_Info";
export const APL_TAGS = ["-reports/-active-plugin-info"];
export const APL_SETTING_KEY = "Active Plugins List Note UUID [Do not Edit!]";
export const AMPLENOTE_NOTES_URL = "https://www.amplenote.com/notes/";

/**
 * Canonical Amplenote entry-point categories. Shared by the catalog, the report
 * builders, and the embed viewer so the string literals cannot drift apart.
 */
export const ENTRY_POINT_CATEGORIES = {
  USER_INVOKED_MENU: "User-Invoked Menu",
  TEXT_INSERTION: "Text Insertion & Editing",
  EMBEDS: "Embeds & Interactive UI",
  TASKS: "Tasks & Scheduling",
  BACKGROUND: "Automatic / Background Hooks",
  PLUGIN_COMMUNICATION: "Plugin Communication",
  SETTINGS: "Settings"
};

/** Maximum number of timestamped reports to retain; older ones are pruned. */
export const REPORT_RETENTION_LIMIT = 10;

export const EMBED_CONFIG = {
  id: "active-plugin-info",
  aspectRatio: 1,
  pluginUrlPrefix: "https://www.amplenote.com/notes/plugins/"
};
