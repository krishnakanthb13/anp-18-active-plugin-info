import { jest } from "@jest/globals";
import {
  createReportNotes,
  fetchPluginNotes,
  fetchSortedPluginHandles,
  getOrCreateListNoteUuid,
  isPluginNote,
  navigateToNote,
  openFullScreenViewer,
  openPeekViewer,
  refreshNotesList,
  scanAllPlugins,
  scanPluginBatch,
  scanSinglePlugin,
  setPluginStatus,
  showAlert
} from "../lib/api.js";
import { APL_SETTING_KEY } from "../lib/constants.js";

function createMockApp(overrides = {}) {
  return {
    settings: {},
    context: {
      pluginUUID: "plugin-self-uuid",
      refreshNotesList: jest.fn().mockResolvedValue(true),
      setStatus: jest.fn()
    },
    filterNotes: jest.fn().mockResolvedValue([]),
    getNoteContent: jest.fn().mockResolvedValue(""),
    findNote: jest.fn().mockResolvedValue(null),
    createNote: jest.fn().mockResolvedValue("created-uuid"),
    replaceNoteContent: jest.fn().mockResolvedValue(true),
    setSetting: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(true),
    openEmbed: jest.fn().mockResolvedValue(undefined),
    openSidebarEmbed: jest.fn().mockResolvedValue(true),
    alert: jest.fn().mockResolvedValue(undefined),
    ...overrides
  };
}

describe("api.js", () => {
  describe("fetchPluginNotes & isPluginNote", () => {
    it("fetches notes in plugin group and matches UUIDs", async () => {
      const app = createMockApp({
        filterNotes: jest.fn().mockResolvedValue([{ uuid: "p1", name: "Plugin 1" }])
      });
      const notes = await fetchPluginNotes(app);
      expect(notes).toHaveLength(1);
      expect(app.filterNotes).toHaveBeenCalledWith({ group: "plugin" });

      expect(await isPluginNote(app, "p1")).toBe(true);
      expect(await isPluginNote(app, "other")).toBe(false);
      expect(await isPluginNote(app, "")).toBe(false);
    });

    it("throws TypeError when app is missing and wraps filterNotes failures", async () => {
      await expect(fetchPluginNotes(null)).rejects.toThrow(TypeError);
      const app = createMockApp({
        filterNotes: jest.fn().mockRejectedValue(new Error("db offline"))
      });
      await expect(fetchPluginNotes(app)).rejects.toThrow(/Failed to fetch installed plugin notes/);
    });
  });

  describe("scanSinglePlugin, scanPluginBatch & scanAllPlugins", () => {
    it("scans plugin markdown and falls back cleanly on missing uuid or read error", async () => {
      const app = createMockApp({
        getNoteContent: jest.fn().mockResolvedValue("| name | Demo |\n```js\n{ appOption(app) {} }\n```")
      });

      const scanned = await scanSinglePlugin(app, { uuid: "u1", name: "Demo Note" });
      expect(scanned.name).toBe("Demo Note");
      expect(scanned.scanned).toBe(true);
      expect(scanned.entryPoints.map((e) => e.key)).toEqual(["appOption"]);

      const empty = await scanSinglePlugin(app, {});
      expect(empty.uuid).toBe("");
      expect(empty.entryPoints).toEqual([]);

      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      app.getNoteContent.mockRejectedValueOnce(new Error("read failed"));
      const errored = await scanSinglePlugin(app, { uuid: "u2", name: "Broken" });
      expect(errored.entryPoints).toEqual([]);
      warnSpy.mockRestore();
    });

    it("scans batches and full lists cooperatively while clearing status", async () => {
      const app = createMockApp({
        filterNotes: jest.fn().mockResolvedValue([
          { uuid: "b", name: "Beta" },
          { uuid: "a", name: "Alpha" }
        ]),
        getNoteContent: jest.fn().mockResolvedValue("```js\n{ noteOption(app) {} }\n```")
      });

      const handles = await fetchSortedPluginHandles(app, { refresh: true });
      expect(app.context.refreshNotesList).toHaveBeenCalledTimes(1);
      expect(handles.map((h) => h.name)).toEqual(["Alpha", "Beta"]);

      const batch = await scanPluginBatch(app, handles);
      expect(batch).toHaveLength(2);

      const all = await scanAllPlugins(app, { refresh: false });
      expect(all).toHaveLength(2);
      expect(app.context.setStatus).toHaveBeenLastCalledWith("");
    });
  });

  describe("getOrCreateListNoteUuid & createReportNotes — Regression & Error Handling", () => {
    it("reuses existing setting UUID when findNote confirms it exists", async () => {
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "existing-uuid" },
        findNote: jest.fn().mockResolvedValue({ uuid: "existing-uuid" })
      });
      expect(await getOrCreateListNoteUuid(app)).toBe("existing-uuid");
      expect(app.createNote).not.toHaveBeenCalled();
    });

    it("recovers by creating a new list note if the stored UUID note was deleted", async () => {
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "deleted-uuid" },
        findNote: jest.fn().mockResolvedValue(null),
        createNote: jest.fn().mockResolvedValue("fresh-uuid")
      });
      const uuid = await getOrCreateListNoteUuid(app);
      expect(uuid).toBe("fresh-uuid");
      expect(app.setSetting).toHaveBeenCalledWith(APL_SETTING_KEY, "fresh-uuid");
    });

    it("creates/updates both report notes and rejects invalid plugin arrays", async () => {
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "list-uuid" },
        findNote: jest.fn().mockResolvedValue({ uuid: "list-uuid" }),
        createNote: jest.fn().mockResolvedValue("report-uuid")
      });
      const res = await createReportNotes(app, []);
      expect(res.listNoteUUID).toBe("list-uuid");
      expect(res.reportNoteUUID).toBe("report-uuid");
      expect(app.replaceNoteContent).toHaveBeenCalledTimes(2);

      await expect(createReportNotes(app, null)).rejects.toThrow(TypeError);
    });

    it("H2: re-adopts the canonical note when a stored `local-` UUID no longer resolves", async () => {
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "local-abc123" },
        findNote: jest.fn(async ({ uuid, name }) => {
          if (uuid === "local-abc123") return null; // transient id after sync
          if (name === "Active_Plugin_Info") return { uuid: "canonical-uuid" };
          return null;
        })
      });
      expect(await getOrCreateListNoteUuid(app)).toBe("canonical-uuid");
      expect(app.setSetting).toHaveBeenCalledWith(APL_SETTING_KEY, "canonical-uuid");
      expect(app.createNote).not.toHaveBeenCalled();
    });

    it("H2: adopts an existing list note when no setting is present yet", async () => {
      const app = createMockApp({
        settings: {},
        findNote: jest.fn(async ({ name }) =>
          name === "Active_Plugin_Info" ? { uuid: "existing" } : null
        )
      });
      expect(await getOrCreateListNoteUuid(app)).toBe("existing");
      expect(app.createNote).not.toHaveBeenCalled();
    });

    it("trusts the stored UUID when findNote is unavailable (avoids duplicate notes)", async () => {
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "stored-uuid" },
        findNote: undefined
      });
      expect(await getOrCreateListNoteUuid(app)).toBe("stored-uuid");
      expect(app.createNote).not.toHaveBeenCalled();
    });

    it("H2: resolves a canonical UUID after creating a new list note", async () => {
      const app = createMockApp({
        settings: {},
        createNote: jest.fn().mockResolvedValue("local-new"),
        findNote: jest.fn(async ({ uuid, name }) => {
          if (name === "Active_Plugin_Info") return { uuid: "remote-new" };
          if (uuid === "local-new") return { uuid: "remote-new" };
          return null;
        })
      });
      expect(await getOrCreateListNoteUuid(app)).toBe("remote-new");
      expect(app.setSetting).toHaveBeenCalledWith(APL_SETTING_KEY, "remote-new");
    });

    it("M6: prunes older timestamped reports beyond the retention limit", async () => {
      const makeReports = (n) =>
        Array.from({ length: n }, (_, i) => ({
          uuid: `r${i}`,
          name: `Active_Plugin_Info_26120${(i % 9) + 1}_0${i}0000`
        }));
      const existing = makeReports(14); // 14 old reports
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "list-uuid" },
        findNote: jest.fn().mockResolvedValue({ uuid: "list-uuid" }),
        createNote: jest.fn().mockResolvedValue("new-report"),
        filterNotes: jest.fn().mockResolvedValue(existing),
        deleteNote: jest.fn().mockResolvedValue(true)
      });
      await createReportNotes(app, []);
      // Should have deleted enough to leave REPORT_RETENTION_LIMIT-1 old ones.
      expect(app.deleteNote).toHaveBeenCalled();
      const deleted = app.deleteNote.mock.calls.length;
      expect(existing.length - deleted).toBeLessThanOrEqual(9);
    });

    it("M6: never prunes the just-created report or the list note", async () => {
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "list-uuid" },
        findNote: jest.fn().mockResolvedValue({ uuid: "list-uuid" }),
        createNote: jest.fn().mockResolvedValue("new-report"),
        filterNotes: jest.fn().mockResolvedValue([
          { uuid: "new-report", name: "Active_Plugin_Info_261205_120000" },
          { uuid: "list-uuid", name: "Active_Plugin_Info" }
        ]),
        deleteNote: jest.fn().mockResolvedValue(true)
      });
      await createReportNotes(app, []);
      expect(app.deleteNote).not.toHaveBeenCalledWith({ uuid: "new-report" });
      expect(app.deleteNote).not.toHaveBeenCalledWith({ uuid: "list-uuid" });
    });

    it("M6: pruning is best-effort and does not fail report creation", async () => {
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      const app = createMockApp({
        settings: { [APL_SETTING_KEY]: "list-uuid" },
        findNote: jest.fn().mockResolvedValue({ uuid: "list-uuid" }),
        createNote: jest.fn().mockResolvedValue("report-uuid"),
        filterNotes: jest.fn().mockRejectedValue(new Error("filter down")),
        deleteNote: jest.fn().mockResolvedValue(true)
      });
      const res = await createReportNotes(app, []);
      expect(res.reportNoteUUID).toBe("report-uuid");
      warnSpy.mockRestore();
    });
  });

  describe("Viewers, Navigation & Helpers", () => {
    it("opens Peek Viewer and falls back to legacy signature or Full Screen", async () => {
      const app = createMockApp();
      expect(await openPeekViewer(app, { selectedUuid: "p1" })).toBe(true);
      expect(app.openSidebarEmbed).toHaveBeenCalledTimes(1);

      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      app.openSidebarEmbed
        .mockRejectedValueOnce(new Error("options unsupported"))
        .mockResolvedValueOnce(false);
      expect(await openPeekViewer(app, { selectedUuid: "p1" })).toBe(false);
      expect(app.openEmbed).toHaveBeenCalledWith({ view: "fullscreen", selectedUuid: "p1" });
      expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/plugins/plugin-self-uuid");
      warnSpy.mockRestore();
    });

    it("throws when openEmbed is unavailable or navigateToNote receives invalid UUID", async () => {
      const app = createMockApp({ openEmbed: undefined });
      await expect(openFullScreenViewer(app)).rejects.toThrow(/unavailable/);
      await expect(navigateToNote(app, "")).rejects.toThrow(TypeError);
    });

    it("handles refreshNotesList, setPluginStatus, and showAlert errors gracefully", async () => {
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      const app = createMockApp({
        context: {
          refreshNotesList: jest.fn().mockRejectedValue(new Error("sync fail")),
          setStatus: jest.fn(() => { throw new Error("status fail"); })
        },
        alert: jest.fn().mockRejectedValue(new Error("alert fail"))
      });
      expect(await refreshNotesList(app)).toBe(false);
      expect(() => setPluginStatus(app, "hi")).not.toThrow();
      await expect(showAlert(app, "msg")).resolves.toBeUndefined();
      warnSpy.mockRestore();
    });
  });
});
