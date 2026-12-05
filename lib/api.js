import {
  AMPLENOTE_NOTES_URL,
  APL_NOTE_NAME,
  APL_SETTING_KEY,
  APL_TAGS,
  EMBED_CONFIG,
  PLUGIN_GROUP,
  REPORT_FILENAME_PREFIX,
  REPORT_RETENTION_LIMIT
} from "./constants.js";
import { parsePluginNote } from "./pluginParser.js";
import {
  buildActivePluginsListNote,
  buildDetailedPluginReport,
  buildReportFilename,
  sortNotesByName
} from "./report.js";

/**
 * Validate that an Amplenote `app` bridge object was provided.
 * @param {object} app - Amplenote plugin app API object.
 * @returns {void}
 */
function assertApp(app) {
  if (!app || typeof app !== "object") {
    throw new TypeError("Amplenote app interface is required.");
  }
}

/**
 * Wrap an underlying error with contextual details while preserving `cause`.
 * @param {string} context - Human-readable operation context.
 * @param {*} err - Caught error value.
 * @returns {Error} Contextualized Error instance.
 */
function wrapError(context, err) {
  const wrapped = new Error(`${context}: ${err?.message || String(err)}`);
  wrapped.cause = err;
  return wrapped;
}

/**
 * Yield execution briefly to the host event loop between scan batches.
 * @returns {Promise<void>} Resolves on the next macrotask tick.
 */
function yieldToEventLoop() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Fetch all installed/active plugin note handles.
 * @param {object} app
 * @returns {Promise<Array>}
 */
export async function fetchPluginNotes(app) {
  assertApp(app);
  try {
    const notes = await app.filterNotes({ group: PLUGIN_GROUP });
    return Array.isArray(notes) ? notes : [];
  } catch (err) {
    throw wrapError("Failed to fetch installed plugin notes", err);
  }
}

/**
 * Return true if the given noteUUID belongs to an installed plugin note.
 * @param {object} app
 * @param {string} noteUUID
 * @returns {Promise<boolean>}
 */
export async function isPluginNote(app, noteUUID) {
  assertApp(app);
  if (typeof noteUUID !== "string" || !noteUUID) return false;
  const pluginNotes = await fetchPluginNotes(app);
  return pluginNotes.some((note) => note.uuid === noteUUID);
}

/**
 * Ask Amplenote to refresh the local notes list metadata when supported.
 * @param {object} app
 * @returns {Promise<boolean>}
 */
export async function refreshNotesList(app) {
  assertApp(app);
  if (typeof app.context?.refreshNotesList !== "function") {
    return false;
  }
  try {
    return Boolean(await app.context.refreshNotesList());
  } catch (err) {
    console.warn("[ActivePluginInfo] refreshNotesList failed:", err);
    return false;
  }
}

/**
 * Update Amplenote's running-plugin status indicator when available.
 * @param {object} app
 * @param {string} message
 */
export function setPluginStatus(app, message) {
  if (typeof app?.context?.setStatus !== "function") return;
  try {
    app.context.setStatus(String(message ?? ""));
  } catch (err) {
    console.warn("[ActivePluginInfo] setStatus failed:", err);
  }
}

/**
 * Scan a single installed plugin note handle and parse its metadata and entry points.
 * @param {object} app
 * @param {{ uuid: string, name?: string }} noteHandle
 * @returns {Promise<object>}
 */
export async function scanSinglePlugin(app, noteHandle) {
  assertApp(app);
  const uuid = typeof noteHandle?.uuid === "string" ? noteHandle.uuid : "";
  if (!uuid) {
    return {
      uuid: "",
      name: noteHandle?.name || "Untitled Note",
      metadata: { name: "", icon: "", description: "", instructions: "", settings: [] },
      entryPoints: [],
      scanned: true
    };
  }

  let markdown = "";
  try {
    markdown = (await app.getNoteContent({ uuid })) || "";
  } catch (err) {
    console.warn(`[ActivePluginInfo] Could not read note ${uuid}:`, err);
  }
  const { metadata, entryPoints } = parsePluginNote(markdown);
  const name = noteHandle?.name || metadata.name || "Untitled Note";
  return {
    uuid,
    name,
    metadata,
    entryPoints,
    scanned: true
  };
}

/**
 * Scan a batch of plugin note handles cooperatively, yielding between notes
 * so the Amplenote UI thread stays responsive.
 * @param {object} app
 * @param {Array<{ uuid: string, name?: string }>} noteHandles
 * @returns {Promise<Array<object>>}
 */
export async function scanPluginBatch(app, noteHandles) {
  assertApp(app);
  const safeHandles = Array.isArray(noteHandles) ? noteHandles : [];
  const results = [];
  for (let i = 0; i < safeHandles.length; i++) {
    results.push(await scanSinglePlugin(app, safeHandles[i]));
    if (i + 1 < safeHandles.length) {
      await yieldToEventLoop();
    }
  }
  return results;
}

/**
 * Fetch sorted plugin handles (lightweight, without reading note bodies).
 * @param {object} app
 * @param {object} [options]
 * @param {boolean} [options.refresh=false]
 * @returns {Promise<Array<{ uuid: string, name: string }>>}
 */
export async function fetchSortedPluginHandles(app, { refresh = false } = {}) {
  assertApp(app);
  if (refresh) {
    await refreshNotesList(app);
  }
  const pluginNotes = await fetchPluginNotes(app);
  return sortNotesByName(pluginNotes).map((noteHandle) => ({
    uuid: noteHandle.uuid,
    name: noteHandle.name || "Untitled Note"
  }));
}

/**
 * Scan all installed plugin notes cooperatively and parse their metadata and entry points.
 * @param {object} app
 * @param {object} [options]
 * @param {boolean} [options.refresh=false]
 * @returns {Promise<Array<object>>}
 */
export async function scanAllPlugins(app, { refresh = false } = {}) {
  assertApp(app);
  const sortedNotes = await fetchSortedPluginHandles(app, { refresh });
  const scanned = [];

  try {
    for (let i = 0; i < sortedNotes.length; i++) {
      setPluginStatus(app, `Scanning plugins (${i + 1}/${sortedNotes.length})...`);
      scanned.push(await scanSinglePlugin(app, sortedNotes[i]));
      await yieldToEventLoop();
    }
  } finally {
    setPluginStatus(app, "");
  }

  return scanned;
}

/**
 * Resolve the canonical UUID of the persistent Active_Plugin_Info list note by
 * exact name + tag. This avoids trusting a transient `local-` UUID returned by
 * createNote, which changes once the note is persisted remotely.
 * @param {object} app
 * @returns {Promise<string>}
 */
async function resolveCanonicalListNoteUuid(app) {
  if (typeof app.findNote !== "function") return "";
  try {
    const handle = await app.findNote({ name: APL_NOTE_NAME, tags: APL_TAGS });
    return handle?.uuid || "";
  } catch (err) {
    console.warn("[ActivePluginInfo] Could not resolve list note by name/tag:", err);
    return "";
  }
}

/**
 * Retrieve the Active Plugins List note UUID from settings or create it.
 * Recovers gracefully if the stored note was deleted or if a previously stored
 * `local-` UUID changed after remote persistence, so duplicate list notes are not
 * accumulated.
 * @param {object} app
 * @returns {Promise<string>}
 */
export async function getOrCreateListNoteUuid(app) {
  assertApp(app);
  try {
    const existingUUID = app.settings?.[APL_SETTING_KEY];

    if (existingUUID) {
      if (typeof app.findNote !== "function") {
        // No lookup available to validate it; trust the stored UUID rather than
        // risking a duplicate list note.
        return existingUUID;
      }
      const existingHandle = await app.findNote({ uuid: existingUUID });
      if (existingHandle?.uuid) return existingHandle.uuid;

      // Stored UUID no longer resolves (deleted note, or a `local-` id that
      // changed after sync). Try to adopt the canonical note before recreating.
      const recovered = await resolveCanonicalListNoteUuid(app);
      if (recovered) {
        await app.setSetting(APL_SETTING_KEY, recovered);
        return recovered;
      }
    } else {
      // No setting yet — adopt an existing list note if one is already present.
      const recovered = await resolveCanonicalListNoteUuid(app);
      if (recovered) {
        await app.setSetting(APL_SETTING_KEY, recovered);
        return recovered;
      }
    }

    if (typeof app.createNote !== "function") {
      throw new Error("createNote API is unavailable.");
    }
    const newUUID = await app.createNote(APL_NOTE_NAME, APL_TAGS);
    if (!newUUID) {
      throw new Error("createNote did not return a valid UUID.");
    }
    // Prefer a canonical UUID if the note is already resolvable by name/tag.
    const resolvedUUID = (await resolveCanonicalListNoteUuid(app)) || newUUID;
    await app.setSetting(APL_SETTING_KEY, resolvedUUID);
    return resolvedUUID;
  } catch (err) {
    throw wrapError("Failed to get or create Active_Plugin_Info note", err);
  }
}

/**
 * Delete the oldest timestamped report notes once more than
 * REPORT_RETENTION_LIMIT exist. Best-effort: failures are logged, never thrown.
 * @param {object} app
 * @param {string} keepUUID - the just-created report note to preserve
 */
async function pruneOldReports(app, keepUUID) {
  if (typeof app.filterNotes !== "function" || typeof app.deleteNote !== "function") {
    return;
  }
  try {
    const notes = await app.filterNotes({ tag: APL_TAGS[0] });
    const timestamped = (Array.isArray(notes) ? notes : [])
      .filter(
        (note) =>
          typeof note?.name === "string" &&
          note.name.startsWith(`${REPORT_FILENAME_PREFIX}_`) &&
          note.uuid !== keepUUID
      )
      // Newest first: fixed-width YYMMDD_HHMMSS makes names lexicographically sortable.
      .sort((a, b) => b.name.localeCompare(a.name));

    const keep = Math.max(0, REPORT_RETENTION_LIMIT - 1);
    const excess = timestamped.slice(keep);
    for (const note of excess) {
      try {
        await app.deleteNote({ uuid: note.uuid });
      } catch (err) {
        console.warn(`[ActivePluginInfo] Could not prune old report ${note?.name}:`, err);
      }
    }
  } catch (err) {
    console.warn("[ActivePluginInfo] Report pruning skipped:", err);
  }
}

/**
 * Create/update both Active_Plugin_Info and Active_Plugin_Info_YYMMDD_HHMMSS notes.
 * @param {object} app
 * @param {Array<object>} plugins
 * @returns {Promise<{ listNoteUUID: string, reportNoteUUID: string, reportTitle: string }>}
 */
export async function createReportNotes(app, plugins) {
  assertApp(app);
  if (!Array.isArray(plugins)) {
    throw new TypeError("Scanned plugins array is required to build report notes.");
  }

  try {
    const now = new Date();
    const listContent = buildActivePluginsListNote(plugins, now);
    const reportContent = buildDetailedPluginReport(plugins, now);
    const reportTitle = buildReportFilename(now);

    const listNoteUUID = await getOrCreateListNoteUuid(app);
    await app.replaceNoteContent({ uuid: listNoteUUID }, listContent);

    const reportNoteUUID = await app.createNote(reportTitle, APL_TAGS);
    await app.replaceNoteContent({ uuid: reportNoteUUID }, reportContent);

    await pruneOldReports(app, reportNoteUUID);

    return { listNoteUUID, reportNoteUUID, reportTitle };
  } catch (err) {
    throw wrapError("Failed to create report notes", err);
  }
}

/**
 * Navigate the Amplenote UI to a note by UUID.
 * @param {object} app
 * @param {string} noteUUID
 * @returns {Promise<void>}
 */
export async function navigateToNote(app, noteUUID) {
  assertApp(app);
  if (typeof noteUUID !== "string" || !noteUUID.trim()) {
    throw new TypeError("A valid note UUID is required to navigate.");
  }
  try {
    await app.navigate(`${AMPLENOTE_NOTES_URL}${noteUUID.trim()}`);
  } catch (err) {
    throw wrapError("Failed to navigate to note", err);
  }
}

/**
 * Open the viewer in Full Screen (and add sidebar link).
 * @param {object} app
 * @param {object} [initialArgs={}]
 * @returns {Promise<void>}
 */
export async function openFullScreenViewer(app, initialArgs = {}) {
  assertApp(app);
  if (typeof app.openEmbed !== "function") {
    throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
  }
  try {
    await app.openEmbed({ view: "fullscreen", ...initialArgs });
  } catch (err) {
    throw wrapError("Failed to open Full Screen viewer", err);
  }

  if (app.context?.pluginUUID && typeof app.navigate === "function") {
    try {
      await app.navigate(`${EMBED_CONFIG.pluginUrlPrefix}${app.context.pluginUUID}`);
    } catch (err) {
      console.warn("[ActivePluginInfo] Full-screen navigation failed:", err);
    }
  }
}

/**
 * Open the viewer in the Peek Viewer sidebar, falling back to Full Screen on mobile.
 * @param {object} app
 * @param {object} [initialArgs={}]
 * @returns {Promise<boolean>}
 */
export async function openPeekViewer(app, initialArgs = {}) {
  assertApp(app);
  if (typeof app.openSidebarEmbed === "function") {
    let opened;
    try {
      opened = await app.openSidebarEmbed(
        { id: EMBED_CONFIG.id, aspectRatio: EMBED_CONFIG.aspectRatio },
        { view: "peek", ...initialArgs }
      );
    } catch (err) {
      console.warn("[ActivePluginInfo] Sidebar options signature failed; trying legacy signature:", err);
      opened = await app.openSidebarEmbed(EMBED_CONFIG.aspectRatio, { view: "peek", ...initialArgs });
    }
    if (opened !== false) {
      return true;
    }
  }
  await openFullScreenViewer(app, initialArgs);
  return false;
}

/**
 * Display a user-facing alert safely.
 * @param {object} app
 * @param {string} message
 */
export async function showAlert(app, message) {
  if (typeof app?.alert !== "function") return;
  try {
    await app.alert(String(message ?? ""));
  } catch (err) {
    console.warn("[ActivePluginInfo] Alert failed:", err);
  }
}
