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

function allPluginsScanned(list) {
  return Array.isArray(list) && list.every((item) => item.scanned !== false);
}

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
      cachedPlugins = handles.map((h) => ({
        uuid: h.uuid,
        name: h.name,
        metadata: {},
        entryPoints: [],
        scanned: false
      }));
      return { plugins: cachedPlugins, selectedUuid: selectedPluginUUID };
    }

    if (action === "scanBatch") {
      const uuids = Array.isArray(payload) ? payload : [];
      const handleMap = new Map((cachedPlugins || []).map((p) => [p.uuid, p]));
      const targets = uuids.map((uuid) => handleMap.get(uuid) || { uuid, name: "Untitled Note" });
      setPluginStatus(app, `Scanning ${targets.length} plugin(s) in background...`);
      const scanned = await scanPluginBatch(app, targets);
      const scannedMap = new Map(scanned.map((item) => [item.uuid, item]));
      if (Array.isArray(cachedPlugins)) {
        cachedPlugins = cachedPlugins.map((item) => scannedMap.get(item.uuid) || item);
      }
      return { plugins: scanned };
    }

    if (action === "finishScan") {
      lastRefreshedAt = new Date().toISOString();
      setPluginStatus(app, "");
      return { refreshedAt: lastRefreshedAt };
    }

    if (action === "createReports") {
      if (!allPluginsScanned(cachedPlugins)) {
        cachedPlugins = await scanAllPlugins(app, { refresh: true });
      }
      lastRefreshedAt = new Date().toISOString();
      const reportResult = await createReportNotes(app, cachedPlugins);
      return {
        ok: true,
        plugins: cachedPlugins,
        refreshedAt: lastRefreshedAt,
        ...reportResult
      };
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
