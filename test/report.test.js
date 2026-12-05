import {
  buildActivePluginsListNote,
  buildDetailedPluginReport,
  buildReportFilename,
  formatDetailedPluginSection,
  formatNoteLink,
  sortNotesByName
} from "../lib/report.js";

describe("report.js", () => {
  const samplePlugins = [
    {
      uuid: "uuid-1",
      name: "Alpha Plugin",
      metadata: { description: "Does alpha things", settings: ["API Key"] },
      entryPoints: [
        {
          key: "appOption",
          label: "App Option (Global Command)",
          where: "Quick Open",
          walkthrough: "Press Ctrl+O",
          hasCheck: false,
          customLabel: "",
          subOptions: [{ label: "Run Alpha", hasCheck: true, customLabel: "" }]
        }
      ]
    },
    {
      uuid: "uuid-2",
      name: "Beta Plugin",
      metadata: { description: "", settings: [] },
      entryPoints: []
    }
  ];

  describe("Happy Path", () => {
    it("sorts note handles alphabetically without mutating input", () => {
      const input = [{ name: "Zebra" }, { name: "Alpha" }, {}];
      const sorted = sortNotesByName(input);
      expect(sorted.map((n) => n.name || "Untitled Note")).toEqual([
        "Alpha",
        "Untitled Note",
        "Zebra"
      ]);
      expect(input[0].name).toBe("Zebra");
    });

    it("formats note links and timestamped filenames", () => {
      expect(formatNoteLink("My Note", "abc-123")).toBe(
        "[My Note](https://www.amplenote.com/notes/abc-123)"
      );
      const fixedDate = new Date("2026-12-05T08:30:45.000Z");
      expect(buildReportFilename(fixedDate)).toMatch(/^Active_Plugin_Info_261205_\d{6}$/);
    });

    it("builds Active_Plugin_Info with numerical bullets", () => {
      const md = buildActivePluginsListNote(samplePlugins, new Date("2026-12-05T08:00:00Z"));
      expect(md).toContain("Total Installed Plugins: **2**");
      expect(md).toContain(
        "1. [Alpha Plugin](https://www.amplenote.com/notes/uuid-1) — **1** entry point (`appOption`)"
      );
      expect(md).toContain(
        "2. [Beta Plugin](https://www.amplenote.com/notes/uuid-2) — **0** entry points (_no entry points detected_)"
      );
    });

    it("builds detailed collapsible plugin sections and summary report", () => {
      const report = buildDetailedPluginReport(samplePlugins, new Date("2026-12-05T08:00:00Z"));
      expect(report).toContain("## Active Plugins and Their Entry Points");
      expect(report).toContain("### Entry Point Usage Summary");
      expect(report).toContain("- `appOption`: **1** plugin");
      expect(report).toContain('### Alpha Plugin<!-- {"collapsed":true} -->');
      expect(report).toContain("- **Description:** Does alpha things");
      expect(report).toContain("- **Settings:** `API Key`");
      expect(report).toContain('`"Run Alpha"` _(conditional `check()`)_');
      expect(report).toContain("- **Entry Points:** _None detected in code block_");
    });
  });

  describe("Edge Cases", () => {
    it("handles null, undefined, and partial plugin objects safely", () => {
      expect(sortNotesByName(null)).toEqual([]);
      expect(buildActivePluginsListNote(null)).toContain("Total Installed Plugins: **0**");
      expect(buildDetailedPluginReport(undefined)).toContain("Total Installed Plugins: **0**");
      expect(formatDetailedPluginSection({})).toContain('### Untitled Note<!-- {"collapsed":true} -->');
    });
  });
});
