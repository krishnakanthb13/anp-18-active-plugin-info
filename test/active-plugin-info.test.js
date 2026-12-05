import { jest } from "@jest/globals";
import plugin from "../active-plugin-info.js";

function createHostApp(overrides = {}) {
  return {
    settings: { "Active Plugins List Note UUID [Do not Edit!]": "list-uuid" },
    context: {
      pluginUUID: "self-uuid",
      renderEmbedTarget: "peekViewer",
      lightDarkMode: "dark",
      refreshNotesList: jest.fn().mockResolvedValue(true),
      setStatus: jest.fn()
    },
    filterNotes: jest.fn().mockResolvedValue([
      { uuid: "p-1", name: "Plugin One" },
      { uuid: "p-2", name: "Plugin Two" }
    ]),
    getNoteContent: jest.fn().mockResolvedValue("| name | Plugin One |\n```js\n{ appOption(app) {} }\n```"),
    findNote: jest.fn().mockResolvedValue({ uuid: "list-uuid" }),
    createNote: jest.fn().mockResolvedValue("report-uuid"),
    replaceNoteContent: jest.fn().mockResolvedValue(true),
    setSetting: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(true),
    openSidebarEmbed: jest.fn().mockResolvedValue(true),
    openEmbed: jest.fn().mockResolvedValue(undefined),
    alert: jest.fn().mockResolvedValue(undefined),
    ...overrides
  };
}

describe("active-plugin-info.js", () => {
  describe("appOption & noteOption — Happy Path", () => {
    it("opens Peek Viewer and Full Screen from appOption", async () => {
      const app = createHostApp();
      await plugin.appOption["Inspect Plugins (Peek Viewer)"](app);
      expect(app.openSidebarEmbed).toHaveBeenCalled();

      await plugin.appOption["Inspect Plugins (Full Screen)"](app);
      expect(app.openEmbed).toHaveBeenCalled();
    });

    it("creates both reports and navigates on Create Active Plugin Info Reports", async () => {
      const app = createHostApp();
      await plugin.appOption["Create Active Plugin Info Reports"](app);
      expect(app.replaceNoteContent).toHaveBeenCalledTimes(2);
      expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/report-uuid");
    });

    it("shows noteOption only on plugin notes and pre-selects that note", async () => {
      const app = createHostApp();
      expect(await plugin.noteOption["Inspect Plugin Entry Points"].check(app, "p-1")).toBe(true);
      expect(await plugin.noteOption["Inspect Plugin Entry Points"].check(app, "normal-note")).toBe(false);

      await plugin.noteOption["Inspect Plugin Entry Points"].run(app, "p-2");
      expect(app.openSidebarEmbed).toHaveBeenCalledWith(
        expect.objectContaining({ id: "active-plugin-info" }),
        expect.objectContaining({ view: "peek", selectedUuid: "p-2" })
      );
    });
  });

  describe("renderEmbed & onEmbedCall — Background Scan & Error Handling", () => {
    it("renders immediately without blocking and completes beginScan -> scanBatch -> finishScan", async () => {
      const app = createHostApp();
      const html = await plugin.renderEmbed(app, { view: "peek", selectedUuid: "p-1" });
      expect(html).toContain('"defaultMode":"dark"');
      expect(html).toContain('"selectedUuid":"p-1"');

      const beginRes = await plugin.onEmbedCall(app, "beginScan", { refresh: true, selectedUuid: "p-1" });
      expect(beginRes.plugins).toHaveLength(2);
      expect(beginRes.plugins[0].scanned).toBe(false);

      const batchRes = await plugin.onEmbedCall(app, "scanBatch", ["p-1", "p-2"]);
      expect(batchRes.plugins).toHaveLength(2);
      expect(batchRes.plugins[0].scanned).toBe(true);

      const doneRes = await plugin.onEmbedCall(app, "finishScan");
      expect(doneRes.refreshedAt).toBeTruthy();

      const repRes = await plugin.onEmbedCall(app, "createReports");
      expect(repRes.ok).toBe(true);
    });

    it("alerts on appOption error and rejects invalid onEmbedCall actions", async () => {
      const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      const app = createHostApp({
        openEmbed: jest.fn().mockRejectedValue(new Error("embed failed"))
      });
      await plugin.appOption["Inspect Plugins (Full Screen)"](app);
      expect(app.alert).toHaveBeenCalledWith(expect.stringContaining("embed failed"));
      errSpy.mockRestore();

      await expect(plugin.onEmbedCall(app, "navigateToNote", "")).rejects.toThrow(TypeError);
      await expect(plugin.onEmbedCall(app, "unknownAction")).rejects.toThrow(/Unsupported embed action/);
    });

    it("M3: leaves host status cleared after a batch scan completes", async () => {
      const app = createHostApp();
      await plugin.onEmbedCall(app, "beginScan", { refresh: false });
      app.context.setStatus.mockClear();

      const res = await plugin.onEmbedCall(app, "scanBatch", ["p-1"]);
      expect(res.plugins).toHaveLength(1);
      // setStatus("Scanning …") during the batch, then setStatus("") in finally.
      expect(app.context.setStatus).toHaveBeenLastCalledWith("");
    });

    it("L10: clears host status when createReports fails", async () => {
      const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      const app = createHostApp({
        replaceNoteContent: jest.fn().mockRejectedValue(new Error("write fail"))
      });
      await expect(plugin.onEmbedCall(app, "createReports")).rejects.toThrow(/write fail|create report/i);
      expect(app.context.setStatus).toHaveBeenLastCalledWith("");
      errSpy.mockRestore();
    });
  });

  describe("M2 — empty scan cache expiry", () => {
    it("re-requests a scan when the plugin list was empty and the TTL elapsed", async () => {
      const app = createHostApp({ filterNotes: jest.fn().mockResolvedValue([]) });
      await plugin.onEmbedCall(app, "beginScan", { refresh: false });
      // Immediately after an empty scan, the cache is considered fresh.
      const freshHtml = await plugin.renderEmbed(app, { view: "peek" });
      expect(freshHtml).toContain('"needsInitialScan":false');

      // Simulate time passing beyond the TTL.
      jest.spyOn(Date, "now").mockReturnValue(Date.now() + 61 * 1000);
      const staleHtml = await plugin.renderEmbed(app, { view: "peek" });
      expect(staleHtml).toContain('"needsInitialScan":true');
      Date.now.mockRestore();
    });
  });
});
