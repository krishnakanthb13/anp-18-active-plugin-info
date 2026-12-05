import {
  ENTRY_POINT_CATALOG,
  ENTRY_POINT_KEYS,
  ENTRY_POINT_KEY_SET,
  ENTRY_POINT_MAP,
  ENTRY_POINT_ORDER_MAP
} from "../lib/entryPoints.js";

describe("entryPoints.js", () => {
  describe("Happy Path", () => {
    it("includes all 18 official Amplenote plugin entry points", () => {
      const expectedKeys = [
        "appOption",
        "noteOption",
        "dailyJotOption",
        "taskOption",
        "eventOption",
        "imageOption",
        "linkOption",
        "linkTarget",
        "insertText",
        "replaceText",
        "renderEmbed",
        "onEmbedCall",
        "suggestScheduledTasks",
        "suggestTaskTargetNotes",
        "onNavigate",
        "onNoteCreated",
        "onPluginCall",
        "validateSettings"
      ];
      expect(ENTRY_POINT_CATALOG).toHaveLength(18);
      expect(ENTRY_POINT_KEYS).toEqual(expectedKeys);
      expect(ENTRY_POINT_KEY_SET.size).toBe(18);
    });

    it("provides complete human-friendly metadata for every entry point", () => {
      for (const entry of ENTRY_POINT_CATALOG) {
        expect(entry.key).toBeTruthy();
        expect(entry.label).toBeTruthy();
        expect(entry.category).toBeTruthy();
        expect(entry.signature).toBeTruthy();
        expect(entry.where).toBeTruthy();
        expect(entry.walkthrough).toBeTruthy();
        expect(entry.checkNote).toBeTruthy();
        expect(ENTRY_POINT_MAP[entry.key]).toBe(entry);
      }
    });

    it("precomputes sequential indices in ENTRY_POINT_ORDER_MAP", () => {
      expect(ENTRY_POINT_ORDER_MAP.size).toBe(18);
      expect(ENTRY_POINT_ORDER_MAP.get("appOption")).toBe(0);
      expect(ENTRY_POINT_ORDER_MAP.get("validateSettings")).toBe(17);
    });
  });
});
