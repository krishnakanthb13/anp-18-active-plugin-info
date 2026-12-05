import {
  AMPLENOTE_NOTES_URL,
  APL_NOTE_NAME,
  APL_SETTING_KEY,
  APL_TAGS,
  EMBED_CONFIG,
  PLUGIN_GROUP,
  REPORT_FILENAME_PREFIX,
  REPORT_FOOTER,
  REPORT_HEADER
} from "../lib/constants.js";

describe("constants.js", () => {
  describe("Happy Path", () => {
    it("exports expected plugin configuration constants", () => {
      expect(PLUGIN_GROUP).toBe("plugin");
      expect(APL_NOTE_NAME).toBe("Active_Plugin_Info");
      expect(APL_TAGS).toEqual(["-reports/-active-plugin-info"]);
      expect(REPORT_FILENAME_PREFIX).toBe("Active_Plugin_Info");
      expect(AMPLENOTE_NOTES_URL).toBe("https://www.amplenote.com/notes/");
      expect(EMBED_CONFIG).toEqual({
        id: "active-plugin-info",
        aspectRatio: 1,
        pluginUrlPrefix: "https://www.amplenote.com/notes/plugins/"
      });
    });
  });

  describe("Regression", () => {
    it("stores APL_SETTING_KEY without escaped bracket backslashes", () => {
      expect(APL_SETTING_KEY).toBe("Active Plugins List Note UUID [Do not Edit!]");
      expect(APL_SETTING_KEY).not.toContain("\\");
    });

    it("keeps REPORT_HEADER and REPORT_FOOTER free of leading/trailing newlines", () => {
      expect(REPORT_HEADER).toBe("## Active Plugins and Their Entry Points");
      expect(REPORT_FOOTER).toBe("---");
    });
  });
});
