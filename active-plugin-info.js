/**
 * @file Active Plugin Info — Amplenote Plugin Entry Point
 * @description Inspects installed Amplenote plugins via non-evaluating static parsing,
 *   renders an interactive Peek Viewer / Full Screen dashboard, and generates markdown
 *   inventory and timestamped audit report notes.
 */

import {
  createReportNotes,
  fetchSortedPluginHandles,
  isPluginNote,
  navigateToNote,
  openFullScreenViewer,
  openPeekViewer,
  scanAllPlugins,
  scanPluginBatch,
  setPluginStatus,
  showAlert
} from "./lib/api.js";
import { renderViewerHtml } from "./lib/embedHtml.js";

let cachedPlugins = null;
let lastRefreshedAt = "";
let selectedPluginUUID = "";

/** How long an empty scan result is trusted before a re-scan is forced (ms). */
const EMPTY_CACHE_TTL_MS = 60 * 1000;
let lastEmptyScanAt = 0;

/**
 * Build a placeholder plugin record. Shared by the scan lifecycle so the
 * `uuid/name/metadata/entryPoints/scanned` shape stays consistent everywhere.
 * @param {{ uuid?: string, name?: string }} handle
 * @param {Partial<import("./lib/report.js").PluginRecord>} [overrides]
 * @returns {import("./lib/report.js").PluginRecord}
 */
function createPluginRecord(handle = {}, overrides = {}) {
  return {
    uuid: typeof handle.uuid === "string" ? handle.uuid : "",
    name: handle.name || "Untitled Note",
    metadata: { name: "", icon: "", description: "", instructions: "", settings: [] },
    entryPoints: [],
    scanned: false,
    ...overrides
  };
}

/**
 * True when every plugin in the list has been scanned. An empty list only counts
 * as "scanned" for a short window, so a plugin installed after an empty scan is
 * picked up on the next viewer open without a manual refresh.
 * @param {Array<object>|null} list
 * @returns {boolean}
 */
function allPluginsScanned(list) {
  if (!Array.isArray(list)) return false;
  if (list.length === 0) {
    return Date.now() - lastEmptyScanAt < EMPTY_CACHE_TTL_MS;
  }
  return list.every((item) => item.scanned !== false);
}

/**
 * Execute an asynchronous plugin action and surface any thrown error via an Amplenote alert.
 * @param {object} app - Amplenote plugin app API object.
 * @param {string} failurePrefix - Prefix prepended to the error message shown to the user.
 * @param {Function} actionFn - Async callback executing the action.
 * @returns {Promise<*>} Result of `actionFn`, or `null` if an error occurred.
 */
async function runWithAlert(app, failurePrefix, actionFn) {
  try {
    return await actionFn();
  } catch (err) {
    console.error(`[ActivePluginInfo] ${failurePrefix}:`, err);
    await showAlert(app, `${failurePrefix}: ${err?.message || err}`);
    return null;
  }
}

export default {
  appOption: {
    "Inspect Plugins (Peek Viewer)": (app) =>
      runWithAlert(app, "Failed to open Peek Viewer", () =>
        openPeekViewer(app, { selectedUuid: selectedPluginUUID })
      ),

    "Inspect Plugins (Full Screen)": (app) =>
      runWithAlert(app, "Failed to open Full Screen viewer", () =>
        openFullScreenViewer(app, { selectedUuid: selectedPluginUUID })
      ),

    "Create Active Plugin Info Reports": (app) =>
      runWithAlert(app, "Failed to create report notes", async () => {
        setPluginStatus(app, "Scanning installed plugins (this may take a couple of moments)...");
        try {
          cachedPlugins = await scanAllPlugins(app, { refresh: true });
          lastEmptyScanAt = cachedPlugins.length === 0 ? Date.now() : 0;
          lastRefreshedAt = new Date().toISOString();
          const { reportNoteUUID } = await createReportNotes(app, cachedPlugins);
          await navigateToNote(app, reportNoteUUID);
        } finally {
          setPluginStatus(app, "");
        }
      })
  },

  noteOption: {
    "Inspect Plugin Entry Points": {
      async check(app, noteUUID) {
        try {
          return await isPluginNote(app, noteUUID);
        } catch (err) {
          console.warn("[ActivePluginInfo] noteOption.check failed:", err);
          return false;
        }
      },
      run(app, noteUUID) {
        selectedPluginUUID = noteUUID;
        return runWithAlert(app, "Failed to open Peek Viewer", () =>
          openPeekViewer(app, { selectedUuid: noteUUID })
        );
      }
    }
  },

  /**
   * Render the interactive HTML dashboard inside Peek Viewer or Full Screen mode.
   * @param {object} app - Amplenote plugin app API object.
   * @param {...object} args - Optional launch context arguments (`selectedUuid`, `view`).
   * @returns {Promise<string>} Standalone HTML document for the embed iframe.
   */
  async renderEmbed(app, ...args) {
    const requestedUuid = args?.[0]?.selectedUuid;
    if (requestedUuid) {
      selectedPluginUUID = requestedUuid;
    }

    const fallbackTarget = args?.[0]?.view === "fullscreen" ? "section" : "peekViewer";
    const renderTarget = app?.context?.renderEmbedTarget || fallbackTarget;
    const defaultMode = app?.context?.lightDarkMode || "";
    const needsInitialScan = !allPluginsScanned(cachedPlugins);

    return renderViewerHtml({
      defaultMode,
      renderTarget,
      plugins: Array.isArray(cachedPlugins) ? cachedPlugins : [],
      selectedUuid: selectedPluginUUID,
      refreshedAt: lastRefreshedAt,
      needsInitialScan
    });
  },

  /**
   * Handle RPC bridge actions dispatched from the embedded HTML viewer UI.
   * @param {object} app - Amplenote plugin app API object.
   * @param {string} action - Bridge action name (`selectPlugin`, `beginScan`, `scanBatch`, `finishScan`, `createReports`, `navigateToNote`, `openFullScreen`).
   * @param {*} payload - Action-specific arguments from the embed client.
   * @returns {Promise<object>} JSON-serializable response payload for the embed client.
   */
  async onEmbedCall(app, action, payload) {
    if (action === "selectPlugin") {
      selectedPluginUUID = typeof payload === "string" ? payload : "";
      return { ok: true };
    }

    if (action === "beginScan") {
      const refresh = Boolean(payload?.refresh);
      if (typeof payload?.selectedUuid === "string" && payload.selectedUuid) {
        selectedPluginUUID = payload.selectedUuid;
      }
      const handles = await fetchSortedPluginHandles(app, { refresh });
      cachedPlugins = handles.map((h) => createPluginRecord(h));
      lastEmptyScanAt = cachedPlugins.length === 0 ? Date.now() : 0;
      return { plugins: cachedPlugins, selectedUuid: selectedPluginUUID };
    }

    if (action === "scanBatch") {
      const uuids = Array.isArray(payload) ? payload : [];
      const handleMap = new Map((cachedPlugins || []).map((p) => [p.uuid, p]));
      const targets = uuids.map((uuid) => handleMap.get(uuid) || createPluginRecord({ uuid }));
      setPluginStatus(app, `Scanning ${targets.length} plugin(s) in background...`);
      try {
        const scanned = await scanPluginBatch(app, targets);
        const scannedMap = new Map(scanned.map((item) => [item.uuid, item]));
        if (Array.isArray(cachedPlugins)) {
          cachedPlugins = cachedPlugins.map((item) => scannedMap.get(item.uuid) || item);
        }
        return { plugins: scanned };
      } finally {
        setPluginStatus(app, "");
      }
    }

    if (action === "finishScan") {
      lastRefreshedAt = new Date().toISOString();
      setPluginStatus(app, "");
      return { refreshedAt: lastRefreshedAt };
    }

    if (action === "createReports") {
      setPluginStatus(app, "Scanning plugins and building report notes...");
      try {
        if (!allPluginsScanned(cachedPlugins)) {
          cachedPlugins = await scanAllPlugins(app, { refresh: true });
          lastEmptyScanAt = cachedPlugins.length === 0 ? Date.now() : 0;
        }
        lastRefreshedAt = new Date().toISOString();
        const reportResult = await createReportNotes(app, cachedPlugins);
        return {
          ok: true,
          plugins: cachedPlugins,
          refreshedAt: lastRefreshedAt,
          ...reportResult
        };
      } finally {
        setPluginStatus(app, "");
      }
    }

    if (action === "navigateToNote") {
      if (typeof payload !== "string" || !payload.trim()) {
        throw new TypeError("A valid note UUID is required to navigate.");
      }
      await navigateToNote(app, payload);
      return { ok: true };
    }

    if (action === "openFullScreen") {
      if (typeof payload === "string" && payload) {
        selectedPluginUUID = payload;
      }
      await openFullScreenViewer(app, { selectedUuid: selectedPluginUUID });
      return { ok: true };
    }

    throw new Error(`Unsupported embed action: ${String(action ?? "")}`);
  }
};
