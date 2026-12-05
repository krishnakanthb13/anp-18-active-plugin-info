import {
  AMPLENOTE_NOTES_URL,
  REPORT_FILENAME_PREFIX,
  REPORT_FOOTER,
  REPORT_HEADER
} from "./constants.js";

/**
 * @typedef {Object} SubOption
 * @property {string} label
 * @property {boolean} hasCheck
 * @property {string} customLabel
 */

/**
 * @typedef {Object} EntryPoint
 * @property {string} key
 * @property {string} label
 * @property {string} category
 * @property {string} signature
 * @property {string} where
 * @property {string} walkthrough
 * @property {string} checkNote
 * @property {boolean} hasCheck
 * @property {string} customLabel
 * @property {SubOption[]} subOptions
 */

/**
 * @typedef {Object} PluginRecord
 * @property {string} uuid
 * @property {string} name
 * @property {{ name: string, icon: string, description: string, instructions: string, settings: string[] }} metadata
 * @property {EntryPoint[]} entryPoints
 * @property {boolean} scanned
 */

/**
 * Escape characters that would break a Markdown link label: `[`, `]`, `(`, `)`.
 * @param {string} text
 * @returns {string}
 */
export function escapeLinkLabel(text) {
  return String(text ?? "").replace(/([[\]()])/g, "\\$1");
}

/**
 * Collapse a value to a single safe Markdown line: strip control characters and
 * newlines, and escape characters that would break list/table structure.
 * @param {string} text
 * @returns {string}
 */
export function escapeInlineMarkdown(text) {
  return String(text ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .replace(/([`*_|])/g, "\\$1");
}

/**
 * Return a new array of note handles sorted alphabetically by name.
 * @param {Array<{name?: string}>} notes
 * @returns {Array<{name?: string}>}
 */
export function sortNotesByName(notes) {
  const safeNotes = Array.isArray(notes) ? notes : [];
  return [...safeNotes].sort((a, b) =>
    (a?.name || "Untitled Note").localeCompare(b?.name || "Untitled Note")
  );
}

/**
 * Build a markdown link to an Amplenote note.
 * @param {string} label
 * @param {string} noteUUID
 * @returns {string}
 */
export function formatNoteLink(label, noteUUID) {
  return `[${escapeLinkLabel(label)}](${AMPLENOTE_NOTES_URL}${noteUUID})`;
}

/**
 * Format a Date into `YYMMDD_HHMMSS` using a SINGLE clock so both halves agree.
 * Uses UTC so the filename is stable regardless of the user's timezone.
 * @param {Date} now
 * @returns {string}
 */
function formatFilenameStamp(now) {
  const iso = now.toISOString(); // e.g. 2026-12-05T20:30:00.000Z
  const YYMMDD = iso.slice(2, 10).replace(/-/g, "");
  const HHMMSS = iso.slice(11, 19).replace(/:/g, "");
  return `${YYMMDD}_${HHMMSS}`;
}

/**
 * Generate a timestamped report note title.
 * @param {Date} [now]
 * @returns {string}
 */
export function buildReportFilename(now = new Date()) {
  return `${REPORT_FILENAME_PREFIX}_${formatFilenameStamp(now)}`;
}

/**
 * Format a Date instance into a readable UTC timestamp string.
 * @param {Date} [now=new Date()] - Date to format.
 * @returns {string} UTC timestamp string (`YYYY-MM-DD HH:MM:SS UTC`).
 */
function formatReadableTimestamp(now = new Date()) {
  return now.toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

/**
 * Format an entry point's sub-options or condition metadata into inline Markdown.
 * @param {object} entry - Parsed entry point descriptor object.
 * @returns {string} Formatted Markdown details string.
 */
function formatEntryPointCommands(entry) {
  if (entry?.subOptions?.length > 0) {
    const items = entry.subOptions.map((sub) => {
      const checkTag = sub.hasCheck ? " _(conditional `check()`)_" : "";
      const labelHint = sub.customLabel ? ` -> label: \`"${sub.customLabel}"\`` : "";
      return `\`"${sub.label}"\`${labelHint}${checkTag}`;
    });
    return items.join(", ");
  }
  const parts = [];
  if (entry?.customLabel) parts.push(`Custom keyword/label: \`"${entry.customLabel}"\``);
  if (entry?.hasCheck) parts.push("Uses `check()` condition");
  return parts.join(" · ");
}

/**
 * Format the persistent Active_Plugin_Info note using numerical bullet points.
 * @param {PluginRecord[]} plugins
 * @param {Date} [now]
 * @returns {string}
 */
export function buildActivePluginsListNote(plugins, now = new Date()) {
  const safePlugins = Array.isArray(plugins) ? plugins : [];
  const lines = [
    "## Active Plugins List",
    "",
    `Total Installed Plugins: **${safePlugins.length}** · Last Updated: \`${formatReadableTimestamp(now)}\``,
    ""
  ];

  safePlugins.forEach((plugin, index) => {
    const entryPoints = Array.isArray(plugin?.entryPoints) ? plugin.entryPoints : [];
    const link = formatNoteLink(plugin?.name || "Untitled Note", plugin?.uuid || "");
    const count = entryPoints.length;
    const keysSummary =
      count > 0
        ? entryPoints.map((ep) => `\`${ep.key}\``).join(", ")
        : "_no entry points detected_";
    const plural = count === 1 ? "entry point" : "entry points";
    lines.push(`${index + 1}. ${link} — **${count}** ${plural} (${keysSummary})`);
  });

  return lines.join("\n");
}

/**
 * Format a detailed collapsible section for one plugin in the timestamped report.
 * @param {PluginRecord} plugin
 * @returns {string}
 */
export function formatDetailedPluginSection(plugin) {
  const name = plugin?.name || "Untitled Note";
  const entryPoints = Array.isArray(plugin?.entryPoints) ? plugin.entryPoints : [];
  const lines = [`### ${escapeInlineMarkdown(name)}<!-- {"collapsed":true} -->`];
  lines.push(`- **Plugin Note:** ${formatNoteLink("Open Note", plugin?.uuid || "")}`);

  if (plugin?.metadata?.description) {
    lines.push(`- **Description:** ${escapeInlineMarkdown(plugin.metadata.description)}`);
  }
  if (plugin?.metadata?.instructions) {
    lines.push(`- **Instructions:** ${escapeInlineMarkdown(plugin.metadata.instructions)}`);
  }
  if (plugin?.metadata?.icon) {
    lines.push(`- **Icon:** \`${escapeInlineMarkdown(plugin.metadata.icon)}\``);
  }
  if (plugin?.metadata?.settings?.length > 0) {
    lines.push(
      `- **Settings:** ${plugin.metadata.settings.map((s) => `\`${s}\``).join(", ")}`
    );
  }

  if (entryPoints.length === 0) {
    lines.push("- **Entry Points:** _None detected in code block_");
    lines.push("");
    return lines.join("\n");
  }

  lines.push(`- **Entry Points (${entryPoints.length}):**`);
  entryPoints.forEach((entry, idx) => {
    lines.push(`  ${idx + 1}. **\`${entry.key}\`** — ${escapeInlineMarkdown(entry.label)}`);
    lines.push(`     - **Where:** ${escapeInlineMarkdown(entry.where)}`);
    lines.push(`     - **How to call:** ${escapeInlineMarkdown(entry.walkthrough)}`);
    const commandsSummary = formatEntryPointCommands(entry);
    if (commandsSummary) {
      lines.push(`     - **Commands / Options:** ${commandsSummary}`);
    }
  });

  lines.push("");
  return lines.join("\n");
}

/**
 * Build the full timestamped Active_Plugin_Info_YYMMDD_HHMMSS markdown report.
 * @param {PluginRecord[]} plugins
 * @param {Date} [now]
 * @returns {string}
 */
export function buildDetailedPluginReport(plugins, now = new Date()) {
  const safePlugins = Array.isArray(plugins) ? plugins : [];
  const counts = new Map();
  for (const plugin of safePlugins) {
    const entryPoints = Array.isArray(plugin?.entryPoints) ? plugin.entryPoints : [];
    for (const ep of entryPoints) {
      counts.set(ep.key, (counts.get(ep.key) || 0) + 1);
    }
  }

  const lines = [
    REPORT_HEADER,
    "",
    `Total Installed Plugins: **${safePlugins.length}** · Generated: \`${formatReadableTimestamp(now)}\``,
    ""
  ];

  if (counts.size > 0) {
    lines.push(`### Entry Point Usage Summary<!-- {"collapsed":true} -->`);
    for (const [key, count] of counts.entries()) {
      const plural = count === 1 ? "plugin" : "plugins";
      lines.push(`- \`${key}\`: **${count}** ${plural}`);
    }
    lines.push("", REPORT_FOOTER, "");
  }

  for (const plugin of safePlugins) {
    lines.push(formatDetailedPluginSection(plugin));
  }

  lines.push(REPORT_FOOTER);
  return lines.join("\n");
}
